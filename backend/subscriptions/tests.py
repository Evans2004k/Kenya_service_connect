
from datetime import timedelta
from zoneinfo import ZoneInfo
from unittest.mock import patch

from django.contrib.auth.models import User
from django.test import TestCase
from django.utils import timezone

from rest_framework.test import APIClient

from accounts.models import UserProfile, BusinessProfile
from .models import ProviderSubscription, MpesaPayment


class MpesaPaymentCallbackTests(TestCase):

    def setUp(self):
        self.client = APIClient()

        # Mock Safaricom's query service.
        self.query_patcher = patch(
            "subscriptions.views.query_stk_push"
        )
        self.mock_query = self.query_patcher.start()
        self.addCleanup(self.query_patcher.stop)

        # Create provider account.
        self.user = User.objects.create_user(
            username="testprovider",
            password="TestPassword123"
        )

        UserProfile.objects.create(
            user=self.user,
            role="provider",
            phone="0712345678"
        )

        self.business = BusinessProfile.objects.create(
            user=self.user,
            business_name="Test Plumbing Services",
            category="Plumbing",
            phone="0712345678",
            county="Nairobi",
            town="Nairobi",
            description="Test business description"
        )

        # Create pending subscription.
        self.subscription = ProviderSubscription.objects.create(
            provider=self.business,
            amount="300.00",
            status="pending"
        )

        # Create pending payment.
        self.payment = MpesaPayment.objects.create(
            subscription=self.subscription,
            phone_number="254712345678",
            amount="300.00",
            status="pending",
            merchant_request_id="TEST-MERCHANT-001",
            checkout_request_id="TEST-CHECKOUT-001"
        )

        self.callback_url = "/api/subscriptions/callback/"

        self.transaction_date = timezone.localtime(
            timezone.now(),
            ZoneInfo("Africa/Nairobi")
        )

    def make_callback(
        self,
        result_code=0,
        amount=300,
        phone=254712345678
    ):

        transaction_timestamp = int(
            self.transaction_date.strftime("%Y%m%d%H%M%S")
        )

        # Simulate Safaricom independently confirming
        # the transaction through STK Query.
        self.mock_query.return_value = {
            "ResponseCode": "0",
            "ResponseDescription": "The service request has been accepted",
            "MerchantRequestID": "TEST-MERCHANT-001",
            "CheckoutRequestID": "TEST-CHECKOUT-001",
            "ResultCode": str(result_code),
            "ResultDesc": "Test transaction result"
        }

        return {
            "Body": {
                "stkCallback": {
                    "MerchantRequestID": "TEST-MERCHANT-001",
                    "CheckoutRequestID": "TEST-CHECKOUT-001",
                    "ResultCode": result_code,
                    "ResultDesc": "Test transaction result",
                    "CallbackMetadata": {
                        "Item": [
                            {
                                "Name": "Amount",
                                "Value": amount
                            },
                            {
                                "Name": "MpesaReceiptNumber",
                                "Value": "TEST123456"
                            },
                            {
                                "Name": "TransactionDate",
                                "Value": transaction_timestamp
                            },
                            {
                                "Name": "PhoneNumber",
                                "Value": phone
                            }
                        ]
                    }
                }
            }
        }

    def test_successful_payment_activates_subscription(self):

        response = self.client.post(
            self.callback_url,
            self.make_callback(),
            format="json"
        )

        self.payment.refresh_from_db()
        self.subscription.refresh_from_db()

        payment_date = self.transaction_date.date()

        self.assertEqual(response.status_code, 200)
        self.assertEqual(self.payment.status, "success")
        self.assertEqual(self.subscription.status, "active")

        self.assertEqual(
            self.subscription.start_date,
            payment_date
        )

        self.assertEqual(
            self.subscription.end_date,
            payment_date + timedelta(days=29)
        )

        self.mock_query.assert_called_once()

    def test_renewal_extends_existing_subscription(self):

        payment_date = self.transaction_date.date()

        existing_subscription = ProviderSubscription.objects.create(
            provider=self.business,
            amount="300.00",
            status="active",
            start_date=payment_date - timedelta(days=10),
            end_date=payment_date + timedelta(days=5)
        )

        response = self.client.post(
            self.callback_url,
            self.make_callback(),
            format="json"
        )

        self.subscription.refresh_from_db()

        self.assertEqual(response.status_code, 200)
        self.assertEqual(self.subscription.status, "active")

        self.assertEqual(
            self.subscription.start_date,
            existing_subscription.end_date + timedelta(days=1)
        )

        self.assertEqual(
            self.subscription.end_date,
            existing_subscription.end_date + timedelta(days=30)
        )

    def test_failed_payment_does_not_activate_subscription(self):

        response = self.client.post(
            self.callback_url,
            self.make_callback(result_code=1032),
            format="json"
        )

        self.payment.refresh_from_db()
        self.subscription.refresh_from_db()

        self.assertEqual(response.status_code, 200)
        self.assertEqual(self.payment.status, "failed")
        self.assertEqual(self.subscription.status, "cancelled")

    def test_invalid_amount_does_not_activate_subscription(self):

        response = self.client.post(
            self.callback_url,
            self.make_callback(amount=250),
            format="json"
        )

        self.payment.refresh_from_db()
        self.subscription.refresh_from_db()

        self.assertEqual(response.status_code, 200)
        self.assertEqual(self.payment.status, "pending")
        self.assertEqual(self.subscription.status, "pending")

    def test_invalid_phone_does_not_activate_subscription(self):

        response = self.client.post(
            self.callback_url,
            self.make_callback(phone=254799999999),
            format="json"
        )

        self.payment.refresh_from_db()
        self.subscription.refresh_from_db()

        self.assertEqual(response.status_code, 200)
        self.assertEqual(self.payment.status, "pending")
        self.assertEqual(self.subscription.status, "pending")

    def test_duplicate_callback_does_not_extend_subscription_twice(self):

        payload = self.make_callback()

        self.client.post(
            self.callback_url,
            payload,
            format="json"
        )

        self.subscription.refresh_from_db()
        original_end_date = self.subscription.end_date

        response = self.client.post(
            self.callback_url,
            payload,
            format="json"
        )

        self.subscription.refresh_from_db()

        self.assertEqual(response.status_code, 200)

        self.assertEqual(
            self.subscription.end_date,
            original_end_date
        )

        # Only the first callback should query Safaricom.
        self.mock_query.assert_called_once()

    def test_query_failure_does_not_activate_subscription(self):

        payload = self.make_callback()

        self.mock_query.side_effect = Exception(
            "Simulated Safaricom connection failure"
        )

        response = self.client.post(
            self.callback_url,
            payload,
            format="json"
        )

        self.payment.refresh_from_db()
        self.subscription.refresh_from_db()

        self.assertEqual(response.status_code, 200)
        self.assertEqual(self.payment.status, "pending")
        self.assertEqual(self.subscription.status, "pending")



    def test_unauthenticated_user_cannot_check_payment_status(self):

        url = f"/api/subscriptions/payments/{self.payment.id}/status/"

        response = self.client.get(url)

        self.assertEqual(response.status_code, 401)

    def test_consumer_cannot_check_provider_payment_status(self):

        consumer = User.objects.create_user(
            username="testconsumer",
            password="TestPassword123"
        )

        UserProfile.objects.create(
            user=consumer,
            role="consumer",
            phone="0722222222"
        )

        self.client.force_authenticate(user=consumer)

        url = f"/api/subscriptions/payments/{self.payment.id}/status/"

        response = self.client.get(url)

        self.assertEqual(response.status_code, 403)

    def test_provider_cannot_access_another_providers_payment(self):

        other_user = User.objects.create_user(
            username="anotherprovider",
            password="TestPassword123"
        )

        UserProfile.objects.create(
            user=other_user,
            role="provider",
            phone="0733333333"
        )

        BusinessProfile.objects.create(
            user=other_user,
            business_name="Other Plumbing Services",
            category="Plumbing",
            phone="0733333333",
            county="Nairobi",
            town="Nairobi",
            description="Another test business"
        )

        self.client.force_authenticate(user=other_user)

        url = f"/api/subscriptions/payments/{self.payment.id}/status/"

        response = self.client.get(url)

        self.assertEqual(response.status_code, 404)

    
    def test_provider_can_check_own_payment_status(self):

        self.client.force_authenticate(user=self.user)

        self.mock_query.return_value = {
            "ResponseCode": "0",
            "ResponseDescription": "The service request has been accepted",
            "CheckoutRequestID": "TEST-CHECKOUT-001",
            "ResultCode": "0",
            "ResultDesc": "Request accepted"
        }

        url = f"/api/subscriptions/payments/{self.payment.id}/status/"

        response = self.client.get(url)

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["payment_status"], "pending")
        self.mock_query.assert_called_once_with(self.payment)
