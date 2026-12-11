
from django.contrib.auth.models import User
from django.db import transaction

from rest_framework import generics, status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.authtoken.models import Token
from rest_framework.exceptions import PermissionDenied

from .models import (
    UserProfile,
    BusinessProfile,
    PlatformSettings,
    ProviderNotificationPreference
)

from .serializers import (
    RegisterSerializer,
    LoginSerializer,
    UserProfileSerializer,
    AdminUserSerializer,
    AdminChangePasswordSerializer,
    PlatformSettingsSerializer,
    ProviderNotificationPreferenceSerializer
)

from reviews.models import Review
from bookings.models import Booking


# ==========================================
# ADMIN PERMISSION HELPER
# ==========================================

def is_admin_user(user):
    profile = getattr(user, "profile", None)

    return (
        user.is_authenticated
        and (
            user.is_superuser
            or (profile and profile.role == "admin")
        )
    )


# ==========================================
# CONSUMER REGISTRATION
# ==========================================

class RegisterView(generics.CreateAPIView):

    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]
    authentication_classes = []

    def create(self, request, *args, **kwargs):

        role = request.data.get("role", "consumer")

        # Public registration is restricted to consumers.
        if role != "consumer":
            return Response(
                {
                    "error": "Public registration is only available for consumer accounts."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        settings, created = PlatformSettings.objects.get_or_create(
            pk=1,
            defaults={"platform_name": "KenyaConnect"}
        )

        if not settings.allow_consumer_registration:
            return Response(
                {
                    "error": "Consumer registration is currently disabled."
                },
                status=status.HTTP_403_FORBIDDEN
            )

        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        user = serializer.save()

        return Response(
            {
                "message": "Registration successful. Your account is awaiting administrator approval.",
                "user": {
                    "id": user.id,
                    "username": user.username,
                    "email": user.email,
                    "first_name": user.first_name,
                    "last_name": user.last_name,
                    "is_active": user.is_active
                },
                "profile": {
                    "role": user.profile.role,
                    "approval_status": user.profile.approval_status,
                    "phone": user.profile.phone,
                    "county": user.profile.county,
                    "town": user.profile.town
                }
            },
            status=status.HTTP_201_CREATED
        )


# ==========================================
# USER LOGIN
# ==========================================

class LoginView(APIView):

    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):

        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        user = serializer.validated_data["user"]

        token, created = Token.objects.get_or_create(
            user=user
        )

        profile = getattr(user, "profile", None)

        return Response(
            {
                "message": "Login successful.",
                "token": token.key,
                "user": {
                    "id": user.id,
                    "username": user.username,
                    "email": user.email,
                    "first_name": user.first_name,
                    "last_name": user.last_name,
                    "profile": {
                        "role": profile.role,
                        "approval_status": profile.approval_status,
                        "phone": profile.phone,
                        "county": profile.county,
                        "town": profile.town
                    } if profile else None
                }
            },
            status=status.HTTP_200_OK
        )


# ==========================================
# USER PROFILE
# ==========================================

class UserProfileView(generics.RetrieveUpdateAPIView):

    serializer_class = UserProfileSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):

        profile, created = UserProfile.objects.get_or_create(
            user=self.request.user
        )

        return profile


# ==========================================
# ADMIN PROFILE SETTINGS
# ==========================================

class AdminProfileView(generics.RetrieveUpdateAPIView):

    serializer_class = UserProfileSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):

        user = self.request.user
        profile = getattr(user, "profile", None)

        if not is_admin_user(user):
            raise PermissionDenied(
                "Administrator access required."
            )

        if profile is None:
            profile, created = UserProfile.objects.get_or_create(
                user=user,
                defaults={"role": "admin"}
            )

        return profile


# ==========================================
# CONSUMER DASHBOARD STATISTICS
# ==========================================

class ConsumerDashboardStatsView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        profile = getattr(request.user, "profile", None)

        if not profile or profile.role != "consumer":
            return Response(
                {"error": "Consumer access required."},
                status=status.HTTP_403_FORBIDDEN
            )

        available_providers = BusinessProfile.objects.count()

        my_reviews = Review.objects.filter(
            customer=request.user
        ).count()

        return Response(
            {
                "available_providers": available_providers,
                "saved_providers": None,
                "my_reviews": my_reviews
            },
            status=status.HTTP_200_OK
        )


# ==========================================
# ADMIN: MANAGE REGISTERED USERS
# ==========================================

class AdminUsersView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        if not is_admin_user(request.user):
            return Response(
                {"error": "Administrator access required."},
                status=status.HTTP_403_FORBIDDEN
            )

        users = User.objects.all().order_by("-date_joined")

        serializer = AdminUserSerializer(
            users,
            many=True
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )


class AdminUserListView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        if not is_admin_user(request.user):
            return Response(
                {"error": "Administrator access required."},
                status=status.HTTP_403_FORBIDDEN
            )

        users = User.objects.all().order_by("-date_joined")

        serializer = AdminUserSerializer(
            users,
            many=True
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )


# ==========================================
# ADMIN: APPROVE OR REJECT USER ACCOUNTS
# ==========================================

class AdminUserApprovalView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request, user_id):

        # Check administrator permission.
        if not is_admin_user(request.user):
            return Response(
                {"error": "Administrator access required."},
                status=status.HTTP_403_FORBIDDEN
            )

        action = request.data.get("action")

        if action not in ["approve", "reject"]:
            return Response(
                {
                    "error": "Action must be approve or reject."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        # Find the account.
        try:
            target_user = User.objects.select_related(
                "profile"
            ).get(id=user_id)

        except User.DoesNotExist:
            return Response(
                {"error": "User not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        target_profile = getattr(
            target_user,
            "profile",
            None
        )

        # Protect administrator accounts.
        if target_user.is_superuser or (
            target_profile and target_profile.role == "admin"
        ):
            return Response(
                {
                    "error": "Administrator accounts cannot be approved or rejected here."
                },
                status=status.HTTP_403_FORBIDDEN
            )

        if not target_profile or target_profile.role not in [
            "consumer",
            "provider"
        ]:
            return Response(
                {
                    "error": "Only consumer and provider accounts can be approved or rejected."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        # Update approval and activation together.
        with transaction.atomic():

            if action == "approve":

                target_profile.approval_status = "approved"
                target_user.is_active = True

                message = "Account approved and activated successfully."

            else:

                target_profile.approval_status = "rejected"
                target_user.is_active = False

                # Remove any existing login token.
                Token.objects.filter(
                    user=target_user
                ).delete()

                message = "Account rejected successfully."

            target_profile.save(
                update_fields=["approval_status", "updated_at"]
            )

            target_user.save(
                update_fields=["is_active"]
            )

        return Response(
            {
                "message": message,
                "user_id": target_user.id,
                "username": target_user.username,
                "role": target_profile.role,
                "approval_status": target_profile.approval_status,
                "is_active": target_user.is_active
            },
            status=status.HTTP_200_OK
        )


# ==========================================
# ADMIN: ACTIVATE OR DEACTIVATE USER ACCOUNTS
# ==========================================

class AdminUserAccountStatusView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request, user_id):

        if not is_admin_user(request.user):
            return Response(
                {"error": "Administrator access required."},
                status=status.HTTP_403_FORBIDDEN
            )

        action = request.data.get("action")

        if action not in ["activate", "deactivate"]:
            return Response(
                {
                    "error": "Action must be activate or deactivate."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        if request.user.id == user_id and action == "deactivate":
            return Response(
                {
                    "error": "You cannot deactivate your own account."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            target_user = User.objects.select_related(
                "profile"
            ).get(id=user_id)

        except User.DoesNotExist:
            return Response(
                {"error": "User not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        target_profile = getattr(
            target_user,
            "profile",
            None
        )

        if target_user.is_superuser or (
            target_profile and target_profile.role == "admin"
        ):
            return Response(
                {
                    "error": "Administrator accounts cannot be modified here."
                },
                status=status.HTTP_403_FORBIDDEN
            )

        if not target_profile or target_profile.role not in [
            "consumer",
            "provider"
        ]:
            return Response(
                {"error": "This account cannot be managed."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Never activate an account that has not been approved.
        if (
            action == "activate"
            and target_profile.approval_status != "approved"
        ):
            return Response(
                {
                    "error": "This account must be approved before it can be activated."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        target_user.is_active = action == "activate"

        target_user.save(
            update_fields=["is_active"]
        )

        if action == "deactivate":
            Token.objects.filter(
                user=target_user
            ).delete()

        return Response(
            {
                "message": (
                    "Account activated successfully."
                    if target_user.is_active
                    else "Account deactivated successfully."
                ),
                "user_id": target_user.id,
                "username": target_user.username,
                "role": target_profile.role,
                "approval_status": target_profile.approval_status,
                "is_active": target_user.is_active
            },
            status=status.HTTP_200_OK
        )


# ==========================================
# ADMIN: CHANGE PASSWORD
# ==========================================

class AdminChangePasswordView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request):

        if not is_admin_user(request.user):
            return Response(
                {"error": "Administrator access required."},
                status=status.HTTP_403_FORBIDDEN
            )

        serializer = AdminChangePasswordSerializer(
            data=request.data,
            context={"request": request}
        )

        serializer.is_valid(raise_exception=True)
        user = serializer.save()

        Token.objects.filter(user=user).delete()

        new_token = Token.objects.create(
            user=user
        )

        return Response(
            {
                "message": "Password changed successfully.",
                "token": new_token.key
            },
            status=status.HTTP_200_OK
        )


# ==========================================
# ADMIN: PLATFORM INFORMATION SETTINGS
# ==========================================

class AdminPlatformSettingsView(APIView):

    permission_classes = [IsAuthenticated]

    def check_admin_permission(self, request):
        return is_admin_user(request.user)

    def get_settings(self):

        settings, created = PlatformSettings.objects.get_or_create(
            pk=1,
            defaults={
                "platform_name": "KenyaConnect"
            }
        )

        return settings

    def get(self, request):

        if not self.check_admin_permission(request):
            return Response(
                {"error": "Administrator access required."},
                status=status.HTTP_403_FORBIDDEN
            )

        settings = self.get_settings()

        serializer = PlatformSettingsSerializer(settings)

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )

    def patch(self, request):

        if not self.check_admin_permission(request):
            return Response(
                {"error": "Administrator access required."},
                status=status.HTTP_403_FORBIDDEN
            )

        settings = self.get_settings()

        serializer = PlatformSettingsSerializer(
            settings,
            data=request.data,
            partial=True
        )

        serializer.is_valid(raise_exception=True)
        serializer.save()

        return Response(
            {
                "message": "Platform settings updated successfully.",
                "settings": serializer.data
            },
            status=status.HTTP_200_OK
        )


# ==========================================
# ADMIN: DASHBOARD STATISTICS
# ==========================================

class AdminDashboardStatsView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        if not is_admin_user(request.user):
            return Response(
                {"error": "Administrator access required."},
                status=status.HTTP_403_FORBIDDEN
            )

        total_users = User.objects.count()

        service_providers = BusinessProfile.objects.filter(
            user__profile__role="provider"
        ).count()

        consumers = UserProfile.objects.filter(
            role="consumer"
        ).count()

        # Accounts waiting for administrator approval.
        pending_approvals = UserProfile.objects.filter(
            role__in=["consumer", "provider"],
            approval_status="pending"
        ).count()

        return Response(
            {
                "total_users": total_users,
                "service_providers": service_providers,
                "consumers": consumers,
                "pending_approvals": pending_approvals
            },
            status=status.HTTP_200_OK
        )


# ==========================================
# PROVIDER: DASHBOARD STATISTICS
# ==========================================

class ProviderDashboardStatsView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        profile = getattr(request.user, "profile", None)

        if not profile or profile.role != "provider":
            return Response(
                {"error": "Provider access required."},
                status=status.HTTP_403_FORBIDDEN
            )

        bookings = Booking.objects.filter(
            provider__user=request.user
        )

        total_bookings = bookings.count()

        pending_bookings = bookings.filter(
            status="pending"
        ).count()

        accepted_bookings = bookings.filter(
            status="accepted"
        ).count()

        completed_bookings = bookings.filter(
            status="completed"
        ).count()

        return Response(
            {
                "total_bookings": total_bookings,
                "pending_bookings": pending_bookings,
                "accepted_bookings": accepted_bookings,
                "completed_bookings": completed_bookings
            },
            status=status.HTTP_200_OK
        )


# ==========================================
# PROVIDER: NOTIFICATION PREFERENCES
# ==========================================

class ProviderNotificationPreferencesView(APIView):

    permission_classes = [IsAuthenticated]

    def check_provider(self, request):

        profile = getattr(request.user, "profile", None)

        return (
            profile is not None
            and profile.role == "provider"
        )

    def get(self, request):

        if not self.check_provider(request):
            return Response(
                {"error": "Provider access required."},
                status=status.HTTP_403_FORBIDDEN
            )

        preferences, created = ProviderNotificationPreference.objects.get_or_create(
            user=request.user
        )

        serializer = ProviderNotificationPreferenceSerializer(
            preferences
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )

    def put(self, request):

        if not self.check_provider(request):
            return Response(
                {"error": "Provider access required."},
                status=status.HTTP_403_FORBIDDEN
            )

        preferences, created = ProviderNotificationPreference.objects.get_or_create(
            user=request.user
        )

        serializer = ProviderNotificationPreferenceSerializer(
            preferences,
            data=request.data,
            partial=True
        )

        serializer.is_valid(raise_exception=True)
        serializer.save()

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )


# ==========================================
# PROVIDER: CHANGE PASSWORD
# ==========================================

class ProviderChangePasswordView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request):

        profile = getattr(request.user, "profile", None)

        if not profile or profile.role != "provider":
            return Response(
                {"error": "Provider access required."},
                status=status.HTTP_403_FORBIDDEN
            )

        serializer = AdminChangePasswordSerializer(
            data=request.data,
            context={"request": request}
        )

        serializer.is_valid(raise_exception=True)
        serializer.save()

        return Response(
            {
                "message": "Password changed successfully."
            },
            status=status.HTTP_200_OK
        )
