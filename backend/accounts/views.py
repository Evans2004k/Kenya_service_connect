
from rest_framework import generics, status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.authentication import BasicAuthentication

from rest_framework.views import APIView
from rest_framework.authtoken.models import Token
from rest_framework.response import Response
from rest_framework import status
from .serializers import LoginSerializer

#user profile view headers
from rest_framework.permissions import IsAuthenticated
from rest_framework import generics

from .models import UserProfile, BusinessProfile, PlatformSettings
from reviews.models import Review
from .serializers import UserProfileSerializer

from django.contrib.auth.models import User
from .serializers import AdminUserSerializer

from .serializers import (
    RegisterSerializer,
    AdminUserSerializer,
    AdminChangePasswordSerializer,
    PlatformSettingsSerializer
)


class RegisterView(generics.CreateAPIView):

    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]
    authentication_classes = []

    def create(self, request, *args, **kwargs):

        # Public registration is restricted to consumers.
        role = request.data.get('role', 'consumer')

        if role != 'consumer':
            return Response(
                {
                    "error": "Public registration is only available for consumer accounts."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        # Retrieve platform registration settings.
        settings, created = PlatformSettings.objects.get_or_create(
            pk=1,
            defaults={'platform_name': 'KenyaConnect'}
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
                "message": "Account registered successfully.",
                "user": {
                    "id": user.id,
                    "username": user.username,
                    "email": user.email,
                    "first_name": user.first_name,
                    "last_name": user.last_name,
                },
                "profile": {
                    "role": user.profile.role,
                    "phone": user.profile.phone,
                    "county": user.profile.county,
                    "town": user.profile.town,
                }
            },
            status=status.HTTP_201_CREATED
        )



#login view

class LoginView(APIView):

    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):

        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        user = serializer.validated_data['user']

        token, created = Token.objects.get_or_create(
            user=user
        )

        profile = getattr(user, 'profile', None)

        return Response({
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
                    "phone": profile.phone,
                    "county": profile.county,
                    "town": profile.town
                } if profile else None
            }
        }, status=status.HTTP_200_OK)



#User profile view
class UserProfileView(generics.RetrieveUpdateAPIView):

    serializer_class = UserProfileSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        profile, created = UserProfile.objects.get_or_create(
            user=self.request.user
        )

        return profile



# ADMIN PROFILE SETTINGS

from rest_framework.exceptions import PermissionDenied


class AdminProfileView(generics.RetrieveUpdateAPIView):

    serializer_class = UserProfileSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):

        user = self.request.user
        profile = getattr(user, 'profile', None)

        # Verify administrator access
        if not (
            user.is_superuser
            or (profile and profile.role == 'admin')
        ):
            raise PermissionDenied(
                "Administrator access required."
            )

        # Create an admin profile if a superuser has none
        if profile is None:
            profile, created = UserProfile.objects.get_or_create(
                user=user,
                defaults={'role': 'admin'}
            )

        return profile





# Consumer Dashboard Statistics

class ConsumerDashboardStatsView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        # Confirm that the logged-in user is a consumer
        profile = getattr(request.user, 'profile', None)

        if not profile or profile.role != 'consumer':
            return Response(
                {"error": "Consumer access required."},
                status=status.HTTP_403_FORBIDDEN
            )

        # Count registered business profiles
        available_providers = BusinessProfile.objects.count()

        # Count reviews submitted by this consumer
        my_reviews = Review.objects.filter(
            customer=request.user
        ).count()

        return Response({
            "available_providers": available_providers,
            "saved_providers": None,
            "my_reviews": my_reviews
        }, status=status.HTTP_200_OK)





# ADMIN: MANAGE REGISTERED USERS

class AdminUsersView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        profile = getattr(request.user, 'profile', None)

        # Allow only administrators and Django superusers
        if not (
            request.user.is_superuser
            or (profile and profile.role == 'admin')
        ):
            return Response(
                {"error": "Administrator access required."},
                status=status.HTTP_403_FORBIDDEN
            )

        users = User.objects.all().order_by('-date_joined')

        serializer = AdminUserSerializer(
            users,
            many=True
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )




# ADMIN USER MANAGEMENT API

class AdminUserListView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        # Only administrators can access this endpoint
        profile = getattr(request.user, 'profile', None)

        if not (
            request.user.is_superuser
            or (profile and profile.role == 'admin')
        ):
            return Response(
                {"error": "Administrator access required."},
                status=status.HTTP_403_FORBIDDEN
            )

        users = User.objects.all().order_by('-date_joined')

        serializer = AdminUserSerializer(
            users,
            many=True
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )





# ADMIN: CHANGE PASSWORD

class AdminChangePasswordView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request):

        profile = getattr(request.user, 'profile', None)

        # Verify administrator access
        if not (
            request.user.is_superuser
            or (profile and profile.role == 'admin')
        ):
            return Response(
                {"error": "Administrator access required."},
                status=status.HTTP_403_FORBIDDEN
            )

        serializer = AdminChangePasswordSerializer(
            data=request.data,
            context={'request': request}
        )

        serializer.is_valid(raise_exception=True)
        user = serializer.save()

        # Replace the existing authentication token
        Token.objects.filter(user=user).delete()
        new_token = Token.objects.create(user=user)

        return Response(
            {
                "message": "Password changed successfully.",
                "token": new_token.key
            },
            status=status.HTTP_200_OK
        )




# ADMIN: PLATFORM INFORMATION SETTINGS

class AdminPlatformSettingsView(APIView):

    permission_classes = [IsAuthenticated]

    def check_admin_permission(self, request):

        profile = getattr(request.user, 'profile', None)

        return (
            request.user.is_superuser
            or (profile and profile.role == 'admin')
        )

    def get_settings(self):

        settings, created = PlatformSettings.objects.get_or_create(
            pk=1,
            defaults={
                'platform_name': 'KenyaConnect'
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


# ADMIN: DASHBOARD STATISTICS

class AdminDashboardStatsView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        profile = getattr(request.user, 'profile', None)

        # Verify administrator access
        if not (
            request.user.is_superuser
            or (profile and profile.role == 'admin')
        ):
            return Response(
                {"error": "Administrator access required."},
                status=status.HTTP_403_FORBIDDEN
            )

        # Count all registered user accounts
        total_users = User.objects.count()

        # Count registered service provider businesses
        service_providers = BusinessProfile.objects.filter(
            user__profile__role='provider'
        ).count()

        # Count registered consumers
        consumers = UserProfile.objects.filter(
            role='consumer'
        ).count()

        # Count providers awaiting verification
        pending_approvals = BusinessProfile.objects.filter(
            user__profile__role='provider',
            is_verified=False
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
