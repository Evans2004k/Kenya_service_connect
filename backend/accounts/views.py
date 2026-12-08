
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

from .models import UserProfile, BusinessProfile
from reviews.models import Review
from .serializers import UserProfileSerializer

from django.contrib.auth.models import User
from .serializers import AdminUserSerializer

from .serializers import RegisterSerializer, AdminUserSerializer


class RegisterView(generics.CreateAPIView):

    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]
    authentication_classes = []

    def create(self, request, *args, **kwargs):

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
