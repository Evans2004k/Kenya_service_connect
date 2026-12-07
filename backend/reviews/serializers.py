
from rest_framework import serializers
from .models import Review


class ReviewSerializer(serializers.ModelSerializer):

    customer_name = serializers.CharField(
        source="customer.username",
        read_only=True
    )

    provider_name = serializers.CharField(
        source="provider.business_name",
        read_only=True
    )

    class Meta:
        model = Review

        fields = [
            "id",
            "customer",
            "customer_name",
            "provider",
            "provider_name",
            "rating",
            "comment",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
    "id",
    "customer",
    "customer_name",
    "provider",
    "provider_name",
    "created_at",
    "updated_at",
]

    def validate_rating(self, value):
        if value < 1 or value > 5:
            raise serializers.ValidationError(
                "Rating must be between 1 and 5."
            )

        return value
