
from rest_framework import serializers
from django.utils import timezone

from .models import Booking
from accounts.models import BusinessProfile
from subscriptions.models import ProviderSubscription


class BookingSerializer(serializers.ModelSerializer):

    consumer_username = serializers.CharField(
        source="consumer.username",
        read_only=True
    )

    provider_name = serializers.CharField(
        source="provider.business_name",
        read_only=True
    )

    class Meta:
        model = Booking

        fields = [
            "id",
            "consumer",
            "consumer_username",
            "provider",
            "provider_name",
            "service_name",
            "description",
            "phone_number",
            "county",
            "town",
            "location",
            "booking_date",
            "booking_time",
            "status",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "consumer",
            "consumer_username",
            "provider_name",
            "status",
            "created_at",
            "updated_at",
        ]

    def validate_booking_date(self, value):
        if value < timezone.localdate():
            raise serializers.ValidationError(
                "Booking date cannot be in the past."
            )

        return value

    def validate_provider(self, provider):
        if provider.user.profile.role != "provider":
            raise serializers.ValidationError(
                "The selected account is not a service provider."
            )

        if not provider.user.is_active:
            raise serializers.ValidationError(
                "This provider account is currently inactive."
            )

        if not provider.is_verified:
            raise serializers.ValidationError(
                "This provider has not been verified."
            )

        today = timezone.localdate()

        has_active_subscription = ProviderSubscription.objects.filter(
            provider=provider,
            status="active",
            start_date__lte=today,
            end_date__gte=today
        ).exists()

        if not has_active_subscription:
            raise serializers.ValidationError(
                "This provider does not have an active subscription."
            )

        return provider

    def create(self, validated_data):
        request = self.context.get("request")

        validated_data["consumer"] = request.user

        return super().create(validated_data)
