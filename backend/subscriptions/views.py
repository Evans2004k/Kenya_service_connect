
import logging
from datetime import datetime, timedelta
from decimal import Decimal
from zoneinfo import ZoneInfo

from django.conf import settings
from django.db import transaction
from django.utils import timezone

from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework import status

from accounts.models import BusinessProfile
from .models import ProviderSubscription, MpesaPayment
from .services.mpesa import (
    initiate_stk_push,
    normalize_phone_number,
    query_stk_push
)


logger = logging.getLogger(__name__)


class InitiateSubscriptionPaymentView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request):

        profile = getattr(request.user, "profile", None)

        if not profile or profile.role != "provider":
            return Response(
                {"error": "Only service providers can subscribe."},
                status=status.HTTP_403_FORBIDDEN
            )

        business = getattr(request.user, "business", None)

        if not business:
            return Response(
                {"error": "Your business profile was not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        callback_url = settings.SAFARICOM_CALLBACK_URL

        if not callback_url or not callback_url.startswith("https://"):
            return Response(
                {
                    "error": (
                        "M-Pesa callback URL is not configured. "
                        "Please configure an HTTPS callback URL."
                    )
                },
                status=status.HTTP_503_SERVICE_UNAVAILABLE
            )

        today = timezone.localdate()

        # Check for an existing pending subscription.
        pending_subscription = ProviderSubscription.objects.filter(
            provider=business,
            status="pending"
        ).order_by("-created_at").first()

        if pending_subscription:

            pending_payment = MpesaPayment.objects.filter(
                subscription=pending_subscription
            ).order_by("-created_at").first()

            if pending_payment:

                # Only query Safaricom after the payment has been
                # pending for at least two minutes.
                age = timezone.now() - pending_payment.created_at

                if (
                    pending_payment.status == "pending"
                    and age >= timedelta(minutes=2)
                ):

                    try:
                        query_result = query_stk_push(pending_payment)

                        response_code = query_result.get("ResponseCode")
                        result_code = query_result.get("ResultCode")

                        # A non-zero ResultCode, together with an
                        # accepted query response, confirms failure.
                        # ResultCode 0 is NOT used here to activate
                        # a subscription. The validated callback
                        # remains responsible for activation.
                        if (
                            str(response_code) == "0"
                            and result_code is not None
                            and str(result_code) != "0"
                        ):

                            with transaction.atomic():

                                locked_payment = (
                                    MpesaPayment.objects.select_for_update()
                                    .get(id=pending_payment.id)
                                )

                                if locked_payment.status == "pending":

                                    locked_payment.status = "failed"
                                    locked_payment.result_code = str(
                                        result_code
                                    )
                                    locked_payment.result_description = (
                                        query_result.get(
                                            "ResultDesc",
                                            "Payment failed."
                                        )
                                    )

                                    locked_payment.save(
                                        update_fields=[
                                            "status",
                                            "result_code",
                                            "result_description"
                                        ]
                                    )

                                    locked_subscription = (
                                        ProviderSubscription.objects
                                        .select_for_update()
                                        .get(id=pending_subscription.id)
                                    )

                                    if locked_subscription.status == "pending":

                                        locked_subscription.status = "cancelled"

                                        locked_subscription.save(
                                            update_fields=["status"]
                                        )

                                    logger.info(
                                        "Pending payment %s confirmed failed. "
                                        "Provider may initiate another payment.",
                                        locked_payment.id
                                    )

                    except Exception:
                        logger.exception(
                            "Could not reconcile pending payment %s",
                            pending_payment.id
                        )

                # If the previous payment was already failed or
                # cancelled, ensure its subscription is also cancelled.
                elif pending_payment.status in ["failed", "cancelled"]:

                    pending_subscription.status = "cancelled"
                    pending_subscription.save(
                        update_fields=["status"]
                    )

            # Check whether the previous pending subscription
            # still exists after reconciliation.
            if ProviderSubscription.objects.filter(
                id=pending_subscription.id,
                status="pending"
            ).exists():

                return Response(
                    {
                        "error": (
                            "Your previous payment is still being processed. "
                            "Please wait for Safaricom confirmation "
                            "before retrying."
                        )
                    },
                    status=status.HTTP_409_CONFLICT
                )

        # Prevent another renewal if a future subscription
        # has already been scheduled.
        scheduled_subscription = ProviderSubscription.objects.filter(
            provider=business,
            status="active",
            start_date__gt=today
        ).exists()

        if scheduled_subscription:
            return Response(
                {
                    "error": (
                        "You already have a scheduled subscription."
                    )
                },
                status=status.HTTP_409_CONFLICT
            )

        submitted_phone = request.data.get("phone_number")

        if not submitted_phone:
            return Response(
                {"error": "M-Pesa phone number is required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            phone_number = normalize_phone_number(submitted_phone)

        except ValueError as error:
            return Response(
                {"error": str(error)},
                status=status.HTTP_400_BAD_REQUEST
            )

        subscription = ProviderSubscription.objects.create(
            provider=business,
            amount=Decimal("300.00"),
            status="pending"
        )

        payment = MpesaPayment.objects.create(
            subscription=subscription,
            phone_number=phone_number,
            amount=Decimal("300.00"),
            status="pending"
        )

        try:
            initiate_stk_push(payment, callback_url)

            return Response(
                {
                    "message": (
                        "STK Push sent successfully. "
                        "Enter your M-Pesa PIN to complete payment."
                    ),
                    "subscription_id": subscription.id,
                    "payment_id": payment.id,
                    "checkout_request_id": payment.checkout_request_id,
                    "merchant_request_id": payment.merchant_request_id,
                    "amount": "300.00",
                    "currency": "KES"
                },
                status=status.HTTP_200_OK
            )

        except Exception:
            logger.exception(
                "Could not confirm STK Push initiation for payment %s",
                payment.id
            )

            return Response(
                {
                    "error": (
                        "The payment request could not be confirmed. "
                        "Check its status before retrying."
                    ),
                    "payment_id": payment.id
                },
                status=status.HTTP_502_BAD_GATEWAY
            )


class MpesaPaymentCallbackView(APIView):

    authentication_classes = []
    permission_classes = [AllowAny]

    def post(self, request):

        callback = request.data.get("Body", {}).get("stkCallback", {})

        checkout_request_id = callback.get("CheckoutRequestID")
        merchant_request_id = callback.get("MerchantRequestID")
        result_code = callback.get("ResultCode")
        result_description = callback.get("ResultDesc", "")

        if not checkout_request_id or result_code is None:
            logger.warning("Incomplete M-Pesa callback received.")
            return Response({"Result": "Accepted"}, status=200)

        # Find the payment before contacting Safaricom.
        payment = MpesaPayment.objects.filter(
            checkout_request_id=checkout_request_id
        ).first()

        if not payment:
            logger.warning(
                "Unknown M-Pesa checkout ID: %s",
                checkout_request_id
            )
            return Response({"Result": "Accepted"}, status=200)

        # Ignore callbacks for payments already processed.
        if payment.status in ["success", "failed", "cancelled"]:
            logger.info(
                "Duplicate callback ignored for payment %s",
                payment.id
            )
            return Response({"Result": "Accepted"}, status=200)

        # Process failed callbacks without depending on STK Query.
        if str(result_code) != "0":

            with transaction.atomic():

                payment = MpesaPayment.objects.select_for_update().get(
                    id=payment.id
                )

                if payment.status in ["success", "failed", "cancelled"]:
                    return Response(
                        {"Result": "Accepted"},
                        status=200
                    )

                # Verify the merchant request ID.
                if (
                    payment.merchant_request_id
                    and merchant_request_id != payment.merchant_request_id
                ):
                    logger.error(
                        "Failed callback merchant ID mismatch for payment %s",
                        payment.id
                    )
                    return Response(
                        {"Result": "Accepted"},
                        status=200
                    )

                payment.status = "failed"
                payment.result_code = str(result_code)
                payment.result_description = result_description

                payment.save(
                    update_fields=[
                        "status",
                        "result_code",
                        "result_description"
                    ]
                )

                subscription = payment.subscription
                subscription.status = "cancelled"
                subscription.save(update_fields=["status"])

                logger.info(
                    "Failed M-Pesa payment %s recorded. Result code: %s",
                    payment.id,
                    result_code
                )

            return Response({"Result": "Accepted"}, status=200)

        # Verify the callback transaction independently with Safaricom.
        try:
            query_result = query_stk_push(payment)

        except Exception:
            logger.exception(
                "Safaricom verification failed for payment %s",
                payment.id
            )
            return Response({"Result": "Accepted"}, status=200)

        # Safaricom must confirm that the query was accepted.
        if str(query_result.get("ResponseCode")) != "0":
            logger.warning(
                "STK Query was not accepted for payment %s",
                payment.id
            )
            return Response({"Result": "Accepted"}, status=200)

        # Verify the transaction identifiers.
        if query_result.get("CheckoutRequestID") != checkout_request_id:
            logger.error(
                "STK Query checkout ID mismatch for payment %s",
                payment.id
            )
            return Response({"Result": "Accepted"}, status=200)

        queried_merchant_id = query_result.get("MerchantRequestID")

        if (
            queried_merchant_id
            and queried_merchant_id != merchant_request_id
        ):
            logger.error(
                "STK Query merchant ID mismatch for payment %s",
                payment.id
            )
            return Response({"Result": "Accepted"}, status=200)

        queried_result_code = query_result.get("ResultCode")

        logger.info(
            "Payment %s callback result: %s | STK Query result: %s | "
            "Query response code: %s",
            payment.id,
            result_code,
            queried_result_code,
            query_result.get("ResponseCode")
        )

        # Do not process an incomplete or inconsistent query result.
        if (
            queried_result_code is None
            or str(queried_result_code) != str(result_code)
        ):
            logger.warning(
                "STK Query result does not match callback for payment %s",
                payment.id
            )
            return Response({"Result": "Accepted"}, status=200)

        # Lock the payment before making database changes.
        with transaction.atomic():

            try:
                payment = MpesaPayment.objects.select_for_update().get(
                    id=payment.id
                )

            except MpesaPayment.DoesNotExist:
                return Response({"Result": "Accepted"}, status=200)

            # Prevent duplicate processing, including concurrent callbacks.
            if payment.status in ["success", "failed", "cancelled"]:
                return Response({"Result": "Accepted"}, status=200)

            if (
                payment.merchant_request_id
                and merchant_request_id != payment.merchant_request_id
            ):
                logger.error(
                    "Callback merchant ID mismatch for payment %s",
                    payment.id
                )
                return Response({"Result": "Accepted"}, status=200)

            payment.result_code = str(result_code)
            payment.result_description = result_description

            # Process a Safaricom-confirmed failed transaction.
            if str(result_code) != "0":

                payment.status = "failed"
                payment.save()

                payment.subscription.status = "cancelled"
                payment.subscription.save(update_fields=["status"])

                return Response({"Result": "Accepted"}, status=200)

            # Extract successful callback metadata.
            metadata = (
                callback.get("CallbackMetadata", {}).get("Item", [])
            )

            metadata_values = {
                item.get("Name"): item.get("Value")
                for item in metadata
            }

            amount = metadata_values.get("Amount")
            receipt = metadata_values.get("MpesaReceiptNumber")
            transaction_date = metadata_values.get("TransactionDate")
            callback_phone = metadata_values.get("PhoneNumber")

            try:
                received_amount = Decimal(str(amount))

            except (TypeError, ValueError):
                received_amount = None

            try:
                received_phone = normalize_phone_number(callback_phone)

            except (TypeError, ValueError):
                received_phone = None

            # Validate the payment amount, phone number and receipt.
            if (
                received_amount != payment.amount
                or received_phone != payment.phone_number
                or not receipt
                or not transaction_date
            ):
                logger.error(
                    "Callback metadata validation failed for payment %s",
                    payment.id
                )
                return Response({"Result": "Accepted"}, status=200)

            # Convert the transaction timestamp to Nairobi time.
            try:
                parsed_date = datetime.strptime(
                    str(transaction_date),
                    "%Y%m%d%H%M%S"
                )

                paid_at = timezone.make_aware(
                    parsed_date,
                    ZoneInfo("Africa/Nairobi")
                )

            except (ValueError, TypeError):
                logger.error(
                    "Invalid transaction date for payment %s",
                    payment.id
                )
                return Response({"Result": "Accepted"}, status=200)

            # Mark the payment as successful.
            payment.status = "success"
            payment.mpesa_receipt_number = str(receipt)
            payment.transaction_date = paid_at
            payment.save()

            payment_date = timezone.localtime(
                paid_at,
                ZoneInfo("Africa/Nairobi")
            ).date()

            # Find an existing subscription active on the payment date.
            existing_subscription = (
                ProviderSubscription.objects
                .filter(
                    provider=payment.subscription.provider,
                    status="active",
                    start_date__lte=payment_date,
                    end_date__gte=payment_date
                )
                .exclude(id=payment.subscription_id)
                .order_by("-end_date")
                .first()
            )

            # Apply the 30-day renewal policy.
            if existing_subscription:
                start_date = (
                    existing_subscription.end_date + timedelta(days=1)
                )
            else:
                start_date = payment_date

            end_date = start_date + timedelta(days=29)

            subscription = payment.subscription
            subscription.status = "active"
            subscription.start_date = start_date
            subscription.end_date = end_date

            subscription.save(
                update_fields=[
                    "status",
                    "start_date",
                    "end_date"
                ]
            )

            logger.info(
                "Verified payment %s. Subscription %s runs from %s to %s.",
                payment.id,
                subscription.id,
                start_date,
                end_date
            )

        return Response({"Result": "Accepted"}, status=200)


class ProviderPaymentStatusView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request, payment_id):

        profile = getattr(request.user, "profile", None)

        if not profile or profile.role != "provider":
            return Response(
                {"error": "Only service providers can check payments."},
                status=status.HTTP_403_FORBIDDEN
            )

        business = getattr(request.user, "business", None)

        if not business:
            return Response(
                {"error": "Business profile not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        # Providers can only access payments belonging to their business.
        payment = MpesaPayment.objects.filter(
            id=payment_id,
            subscription__provider=business
        ).first()

        if not payment:
            return Response(
                {"error": "Payment not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        # Do not query transactions already processed locally.
        if payment.status in ["success", "failed", "cancelled"]:
            return Response(
                {
                    "payment_id": payment.id,
                    "payment_status": payment.status,
                    "subscription_status": payment.subscription.status,
                    "receipt_number": payment.mpesa_receipt_number
                },
                status=status.HTTP_200_OK
            )

        try:
            result = query_stk_push(payment)

            return Response(
                {
                    "payment_id": payment.id,
                    "payment_status": payment.status,
                    "safaricom_result": {
                        "response_code": result.get("ResponseCode"),
                        "result_code": result.get("ResultCode"),
                        "result_description": result.get("ResultDesc"),
                        "checkout_request_id": result.get(
                            "CheckoutRequestID"
                        )
                    },
                    "message": (
                        "Safaricom status retrieved. "
                        "Final subscription activation requires "
                        "validated callback payment details."
                    )
                },
                status=status.HTTP_200_OK
            )

        except Exception:
            logger.exception(
                "STK Query failed for payment %s",
                payment.id
            )

            return Response(
                {
                    "error": (
                        "Unable to retrieve payment status from Safaricom. "
                        "Please try again later."
                    )
                },
                status=status.HTTP_502_BAD_GATEWAY
            )




# ==========================================
# ADMIN SUBSCRIPTION MANAGEMENT
# ==========================================

class IsPlatformAdmin:
    """
    Check whether the authenticated user is a platform administrator.
    """

    @staticmethod
    def check(request):

        profile = getattr(request.user, "profile", None)

        return (
            request.user.is_superuser
            or (profile and profile.role == "admin")
        )


class AdminSubscriptionListView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        if not IsPlatformAdmin.check(request):
            return Response(
                {"error": "Administrator access required."},
                status=status.HTTP_403_FORBIDDEN
            )

        today = timezone.localdate()

        subscriptions = ProviderSubscription.objects.select_related(
            "provider",
            "provider__user",
            "granted_by",
            "revoked_by"
        ).order_by("-created_at")

        provider_id = request.query_params.get("provider_id")

        if provider_id:
            subscriptions = subscriptions.filter(
                provider_id=provider_id
            )

        subscription_type = request.query_params.get(
            "subscription_type"
        )

        if subscription_type in ["mpesa", "admin_grant"]:
            subscriptions = subscriptions.filter(
                subscription_type=subscription_type
            )

        requested_status = request.query_params.get("status", "all")

        if requested_status == "active":
            subscriptions = subscriptions.filter(
                status="active",
                start_date__lte=today,
                end_date__gte=today
            )

        elif requested_status == "depleted":
            subscriptions = subscriptions.filter(
                end_date__lt=today
            ) | subscriptions.filter(status="expired")

        elif requested_status == "pending":
            subscriptions = subscriptions.filter(status="pending")

        elif requested_status == "cancelled":
            subscriptions = subscriptions.filter(status="cancelled")

        elif requested_status == "scheduled":
            subscriptions = subscriptions.filter(
                status="active",
                start_date__gt=today
            )

        elif requested_status != "all":
            return Response(
                {"error": "Invalid subscription status filter."},
                status=status.HTTP_400_BAD_REQUEST
            )

        results = []

        for subscription in subscriptions:

            if subscription.status == "cancelled":
                effective_status = "cancelled"

            elif subscription.status == "pending":
                effective_status = "pending"

            elif subscription.status == "expired":
                effective_status = "depleted"

            elif (
                subscription.status == "active"
                and subscription.end_date
                and subscription.end_date < today
            ):
                effective_status = "depleted"

            elif (
                subscription.status == "active"
                and subscription.start_date
                and subscription.start_date > today
            ):
                effective_status = "scheduled"

            elif subscription.is_currently_active:
                effective_status = "active"

            else:
                effective_status = subscription.status

            results.append({
                "id": subscription.id,
                "provider_id": subscription.provider_id,
                "business_name": subscription.provider.business_name,
                "provider_user_id": subscription.provider.user_id,
                "amount": str(subscription.amount),
                "status": effective_status,
                "subscription_type": subscription.subscription_type,
                "start_date": subscription.start_date,
                "end_date": subscription.end_date,
                "is_currently_active": subscription.is_currently_active,
                "granted_by": (
                    subscription.granted_by.username
                    if subscription.granted_by else None
                ),
                "grant_reason": subscription.grant_reason,
                "revoked_by": (
                    subscription.revoked_by.username
                    if subscription.revoked_by else None
                ),
                "revocation_reason": subscription.revocation_reason,
                "revoked_at": subscription.revoked_at,
                "created_at": subscription.created_at
            })

        return Response(
            {
                "count": len(results),
                "subscriptions": results
            },
            status=status.HTTP_200_OK
        )


class AdminGrantSubscriptionView(APIView):

    permission_classes = [IsAuthenticated]

    @transaction.atomic
    def post(self, request):

        if not IsPlatformAdmin.check(request):
            return Response(
                {"error": "Administrator access required."},
                status=status.HTTP_403_FORBIDDEN
            )

        provider_id = request.data.get("provider_id")
        reason = request.data.get("reason", "").strip()

        if not provider_id:
            return Response(
                {"error": "Provider ID is required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if not reason:
            return Response(
                {"error": "A reason for granting the subscription is required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            business = BusinessProfile.objects.select_for_update().get(
                id=provider_id,
                user__profile__role="provider"
            )

        except BusinessProfile.DoesNotExist:
            return Response(
                {"error": "Provider business profile not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        today = timezone.localdate()

        # Do not grant access while an M-Pesa payment is unresolved.
        pending_payment = MpesaPayment.objects.filter(
            subscription__provider=business,
            status="pending"
        ).exists()

        pending_subscription = ProviderSubscription.objects.filter(
            provider=business,
            status="pending"
        ).exists()

        if pending_payment or pending_subscription:
            return Response(
                {
                    "error": (
                        "This provider has a pending subscription payment. "
                        "Wait for its resolution before granting access."
                    )
                },
                status=status.HTTP_409_CONFLICT
            )

        # Preserve any current or future subscription period.
        existing_subscription = ProviderSubscription.objects.filter(
            provider=business,
            status="active",
            end_date__gte=today
        ).order_by("-end_date").first()

        if existing_subscription:
            start_date = existing_subscription.end_date + timedelta(days=1)
        else:
            start_date = today

        end_date = start_date + timedelta(days=29)

        subscription = ProviderSubscription.objects.create(
            provider=business,
            amount=Decimal("0.00"),
            status="active",
            subscription_type="admin_grant",
            start_date=start_date,
            end_date=end_date,
            granted_by=request.user,
            grant_reason=reason
        )

        return Response(
            {
                "message": "Administrator subscription granted successfully.",
                "subscription": {
                    "id": subscription.id,
                    "provider_id": business.id,
                    "business_name": business.business_name,
                    "amount": str(subscription.amount),
                    "subscription_type": subscription.subscription_type,
                    "status": subscription.status,
                    "start_date": subscription.start_date,
                    "end_date": subscription.end_date,
                    "granted_by": request.user.username,
                    "grant_reason": subscription.grant_reason
                }
            },
            status=status.HTTP_201_CREATED
        )


class AdminRevokeSubscriptionView(APIView):

    permission_classes = [IsAuthenticated]

    @transaction.atomic
    def post(self, request, subscription_id):

        if not IsPlatformAdmin.check(request):
            return Response(
                {"error": "Administrator access required."},
                status=status.HTTP_403_FORBIDDEN
            )

        reason = request.data.get("reason", "").strip()

        if not reason:
            return Response(
                {"error": "A reason for revoking the subscription is required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            subscription = ProviderSubscription.objects.select_for_update().get(
                id=subscription_id
            )

        except ProviderSubscription.DoesNotExist:
            return Response(
                {"error": "Subscription not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        if subscription.status != "active":
            return Response(
                {
                    "error": (
                        "Only active or scheduled subscriptions "
                        "can be revoked."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        subscription.status = "cancelled"
        subscription.revoked_by = request.user
        subscription.revocation_reason = reason
        subscription.revoked_at = timezone.now()

        subscription.save(
            update_fields=[
                "status",
                "revoked_by",
                "revocation_reason",
                "revoked_at"
            ]
        )

        return Response(
            {
                "message": "Subscription revoked successfully.",
                "subscription_id": subscription.id,
                "provider_id": subscription.provider_id,
                "status": subscription.status,
                "revoked_by": request.user.username,
                "revocation_reason": subscription.revocation_reason,
                "revoked_at": subscription.revoked_at
            },
            status=status.HTTP_200_OK
        )
