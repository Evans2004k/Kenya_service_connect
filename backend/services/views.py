
from rest_framework import generics
from rest_framework.permissions import (
    IsAuthenticated,
    BasePermission,
    AllowAny
)
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser

from .models import Service
from .serializers import ServiceSerializer


class IsServiceProvider(BasePermission):
    """
    Allow access only to authenticated users
    who have a registered service provider business.
    """

    def has_permission(self, request, view):

        user = request.user

        profile = getattr(user, "profile", None)
        business = getattr(user, "business", None)

        return (
            profile is not None
            and profile.role == "provider"
            and business is not None
        )


class ServiceListCreateView(generics.ListCreateAPIView):

    serializer_class = ServiceSerializer

    permission_classes = [
        IsAuthenticated,
        IsServiceProvider
    ]

    parser_classes = [
        MultiPartParser,
        FormParser,
        JSONParser
    ]

    def get_queryset(self):

        return Service.objects.filter(
            business__user=self.request.user
        ).order_by("-created_at")

    def perform_create(self, serializer):

        serializer.save(
            business=self.request.user.business
        )


class ServiceDetailView(generics.RetrieveUpdateDestroyAPIView):

    serializer_class = ServiceSerializer

    permission_classes = [
        IsAuthenticated,
        IsServiceProvider
    ]

    parser_classes = [
        MultiPartParser,
        FormParser,
        JSONParser
    ]

    def get_queryset(self):

        return Service.objects.filter(
            business__user=self.request.user
        )










class PublicBusinessServicesView(generics.ListAPIView):

    serializer_class = ServiceSerializer

    permission_classes = [AllowAny]
    authentication_classes = []

    def get_queryset(self):

        business_id = self.kwargs["business_id"]

        return Service.objects.filter(
            business_id=business_id,
            business__user__profile__role="provider",
            is_active=True
        ).select_related(
            "business",
            "category"
        ).order_by("-created_at")
