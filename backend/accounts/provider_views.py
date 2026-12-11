
from django.db import transaction
from django.db.models import Q
from django.db.models import F
from django.utils import timezone

from subscriptions.models import ProviderSubscription

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser

from .models import BusinessProfile, PlatformSettings
from .provider_serializers import (
    BusinessProfileSerializer,
    ProviderRegistrationSerializer,
    AdminProviderSerializer
)


# ==========================================
# PROVIDER REGISTRATION VIEW
# ==========================================

class ProviderRegistrationView(APIView):

    permission_classes = [AllowAny]
    authentication_classes = []

    parser_classes = [
        MultiPartParser,
        FormParser,
        JSONParser
    ]

    @transaction.atomic
    def post(self, request):

        # Retrieve platform registration settings.
        settings, created = PlatformSettings.objects.get_or_create(
            pk=1,
            defaults={'platform_name': 'KenyaConnect'}
        )

        # Check whether provider registration is enabled.
        if not settings.allow_provider_registration:
            return Response(
                {
                    "error": "Service provider registration is currently disabled."
                },
                status=status.HTTP_403_FORBIDDEN
            )

        serializer = ProviderRegistrationSerializer(
            data=request.data
        )

        if serializer.is_valid():

            user = serializer.save()

            return Response(
                {
                    "message": "Provider account registered successfully.",
                    "user": {
                        "id": user.id,
                        "username": user.username,
                        "email": user.email,
                        "first_name": user.first_name,
                        "last_name": user.last_name,
                        "role": user.profile.role
                    },
                    "business": {
                        "id": user.business.id,
                        "business_name": user.business.business_name,
                        "category": user.business.category,
                    }
                },
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )


# ==========================================
# PROVIDER BUSINESS PROFILE VIEW
# ==========================================

class ProviderBusinessView(APIView):

    permission_classes = [IsAuthenticated]

    def check_provider(self, request):

        try:
            return request.user.profile.role == "provider"

        except Exception:
            return False

    # GET: Retrieve provider business profile
    def get(self, request):

        if not self.check_provider(request):
            return Response(
                {"error": "Provider access required."},
                status=status.HTTP_403_FORBIDDEN
            )

        try:
            business = BusinessProfile.objects.get(
                user=request.user
            )

            serializer = BusinessProfileSerializer(business)

            return Response(serializer.data)

        except BusinessProfile.DoesNotExist:
            return Response(
                {"message": "Business profile not created yet."},
                status=status.HTTP_404_NOT_FOUND
            )

    # POST: Create business profile
    def post(self, request):

        if not self.check_provider(request):
            return Response(
                {"error": "Provider access required."},
                status=status.HTTP_403_FORBIDDEN
            )

        if BusinessProfile.objects.filter(
            user=request.user
        ).exists():
            return Response(
                {
                    "error": (
                        "Business profile already exists. "
                        "Use PUT to update it."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        serializer = BusinessProfileSerializer(
            data=request.data
        )

        if serializer.is_valid():
            serializer.save(user=request.user)

            return Response(
                serializer.data,
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    # PUT: Update business profile
    def put(self, request):

        if not self.check_provider(request):
            return Response(
                {"error": "Provider access required."},
                status=status.HTTP_403_FORBIDDEN
            )

        try:
            business = BusinessProfile.objects.get(
                user=request.user
            )

        except BusinessProfile.DoesNotExist:
            return Response(
                {"error": "Create your business profile first."},
                status=status.HTTP_404_NOT_FOUND
            )

        serializer = BusinessProfileSerializer(
            business,
            data=request.data
        )

        if serializer.is_valid():
            serializer.save()

            return Response(serializer.data)

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )


# ==========================================
# PUBLIC PROVIDER LIST VIEW
# ==========================================

class PublicProviderListView(APIView):

    permission_classes = [AllowAny]
    authentication_classes = []

    def get(self, request):

        today = timezone.localdate()

        # Identify providers with currently valid subscriptions.
        active_provider_ids = ProviderSubscription.objects.filter(
            status="active",
            start_date__lte=today,
            end_date__gte=today
        ).values_list(
            "provider_id",
            flat=True
        )

        # Only verified providers with valid subscriptions
        # can appear in the public directory.
        businesses = BusinessProfile.objects.filter(
          user__profile__role="provider",
          user__is_active=True,
          is_verified=True,
          id__in=active_provider_ids
        ).select_related(
            "user",
            "user__profile"
        ).order_by("-created_at")

        # Search by business name, category or location.
        search = request.query_params.get("search", "").strip()

        if search:
            businesses = businesses.filter(
                Q(business_name__icontains=search) |
                Q(category__icontains=search) |
                Q(description__icontains=search) |
                Q(county__icontains=search) |
                Q(town__icontains=search) |
                Q(location__icontains=search)
            )

        # Filter by category.
        category = request.query_params.get("category")

        if category:
            businesses = businesses.filter(
                category__iexact=category
            )

        # Filter by county.
        county = request.query_params.get("county")

        if county:
            businesses = businesses.filter(
                county__iexact=county
            )

        # Filter by town.
        town = request.query_params.get("town")

        if town:
            businesses = businesses.filter(
                town__icontains=town
            )

        # Filter mobile service providers.
        mobile = request.query_params.get("mobile_service")

        if mobile is not None:
            if mobile.lower() == "true":
                businesses = businesses.filter(
                    mobile_service=True
                )
            elif mobile.lower() == "false":
                businesses = businesses.filter(
                    mobile_service=False
                )

        serializer = BusinessProfileSerializer(
            businesses,
            many=True,
            context={"request": request}
        )

        return Response(serializer.data)


# ==========================================
# ADMIN SERVICE PROVIDER MANAGEMENT VIEW
# ==========================================

class AdminProviderListView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        # Check administrator permissions.
        profile = getattr(request.user, "profile", None)

        if not (
            request.user.is_superuser
            or (profile and profile.role == "admin")
        ):
            return Response(
                {"error": "Administrator access required."},
                status=status.HTTP_403_FORBIDDEN
            )

        businesses = BusinessProfile.objects.filter(
            user__profile__role="provider"
        ).select_related(
            "user",
            "user__profile"
        ).order_by("-created_at")

        serializer = AdminProviderSerializer(
            businesses,
            many=True,
            context={"request": request}
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )


# ==========================================
# ADMIN: APPROVE OR REJECT PROVIDERS
# ==========================================

class AdminProviderVerificationView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request, provider_id):

        profile = getattr(request.user, "profile", None)

        if not (
            request.user.is_superuser
            or (profile and profile.role == "admin")
        ):
            return Response(
                {"error": "Administrator access required."},
                status=status.HTTP_403_FORBIDDEN
            )

        action = request.data.get("action")

        if action not in ["approve", "reject"]:
            return Response(
                {
                    "error": "Action must be either approve or reject."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            business = BusinessProfile.objects.select_related(
                "user"
            ).get(
                id=provider_id,
                user__profile__role="provider"
            )

        except BusinessProfile.DoesNotExist:
            return Response(
                {"error": "Provider not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        if action == "approve":

            business.is_verified = True
            business.save(update_fields=["is_verified", "updated_at"])

            message = "Provider approved successfully."

        else:

            business.is_verified = False
            business.save(update_fields=["is_verified", "updated_at"])

            message = "Provider verification revoked successfully."

        return Response(
            {
                "message": message,
                "provider_id": business.id,
                "business_name": business.business_name,
                "is_verified": business.is_verified
            },
            status=status.HTTP_200_OK
        )



# ==========================================
# PUBLIC PROVIDER PROFILE VIEW TRACKING
# ==========================================

class PublicProviderProfileView(APIView):

    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request, provider_id):

        today = timezone.localdate()

        active_provider_ids = ProviderSubscription.objects.filter(
            status="active",
            start_date__lte=today,
            end_date__gte=today
        ).values_list(
            "provider_id",
            flat=True
        )

        try:
            business = BusinessProfile.objects.get(
                id=provider_id,
                user__profile__role="provider",
                user__is_active=True,
                is_verified=True,
                id__in=active_provider_ids
            )

        except BusinessProfile.DoesNotExist:
            return Response(
                {"error": "Provider not found or unavailable."},
                status=status.HTTP_404_NOT_FOUND
            )

        BusinessProfile.objects.filter(
            id=business.id
        ).update(
            profile_views=F("profile_views") + 1
        )

        business.refresh_from_db(
            fields=["profile_views"]
        )

        return Response(
            {
                "message": "Profile view recorded successfully.",
                "provider_id": business.id,
                "profile_views": business.profile_views
            },
            status=status.HTTP_200_OK
        )