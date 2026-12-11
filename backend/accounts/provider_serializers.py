
from rest_framework import serializers
from django.contrib.auth.models import User
from django.db import transaction
from django.utils.text import slugify
from django.db.models import Avg

from .models import UserProfile, BusinessProfile


# ==========================================
# BUSINESS PROFILE SERIALIZER
# ==========================================

class BusinessProfileSerializer(serializers.ModelSerializer):

    average_rating = serializers.SerializerMethodField()
    total_reviews = serializers.SerializerMethodField()

    class Meta:
        model = BusinessProfile

        fields = [
            "id",
            "business_name",
            "category",
            "phone",
            "county",
            "town",
            "location",
            "description",
            "mobile_service",
            "business_image",
            "average_rating",
            "total_reviews",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "average_rating",
            "total_reviews",
            "created_at",
            "updated_at",
        ]

    def get_average_rating(self, obj):

        result = obj.reviews.aggregate(
            average=Avg("rating")
        )

        average = result["average"]

        if average is None:
            return 0.0

        return round(average, 1)

    def get_total_reviews(self, obj):

        return obj.reviews.count()


# ==========================================
# PROVIDER REGISTRATION SERIALIZER
# ==========================================

class ProviderRegistrationSerializer(serializers.Serializer):

    businessName = serializers.CharField(max_length=150)
    fullName = serializers.CharField(max_length=150)
    email = serializers.EmailField()

    phone = serializers.CharField(max_length=20)

    password = serializers.CharField(
        write_only=True,
        min_length=8
    )

    category = serializers.ChoiceField(
        choices=BusinessProfile.CATEGORY_CHOICES
    )

    county = serializers.CharField(max_length=100)
    town = serializers.CharField(max_length=100)

    location = serializers.CharField(
        max_length=200,
        required=False,
        allow_blank=True
    )

    description = serializers.CharField()

    businessImage = serializers.ImageField(
        required=False,
        allow_null=True
    )

    mobileService = serializers.BooleanField(
        required=False,
        default=False
    )

    def validate_email(self, value):

        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError(
                "An account with this email already exists."
            )

        return value

    @transaction.atomic
    def create(self, validated_data):

        business_name = validated_data["businessName"]
        full_name = validated_data["fullName"]

        email = validated_data["email"]
        password = validated_data["password"]

        # Generate username from business name.
        username = slugify(
            business_name
        ).replace("-", "_")

        if not username:
            raise serializers.ValidationError({
                "businessName": "Enter a valid business name."
            })

        username = username[:150]

        # Ensure username is unique.
        base_username = username
        counter = 1

        while User.objects.filter(username=username).exists():

            suffix = f"_{counter}"

            username = (
                base_username[:150 - len(suffix)]
                + suffix
            )

            counter += 1

        # Split full name.
        name_parts = full_name.strip().split(maxsplit=1)

        first_name = name_parts[0]
        last_name = (
            name_parts[1]
            if len(name_parts) > 1
            else ""
        )

        # Create an inactive account awaiting approval.
        user = User.objects.create_user(
            username=username,
            email=email,
            password=password,
            first_name=first_name,
            last_name=last_name,
            is_active=False
        )

        # Create provider profile with pending approval.
        UserProfile.objects.create(
            user=user,
            role="provider",
            phone=validated_data["phone"],
            county=validated_data["county"],
            town=validated_data["town"],
            approval_status="pending"
        )

        # Create business profile.
        BusinessProfile.objects.create(
            user=user,
            business_name=business_name,
            category=validated_data["category"],
            phone=validated_data["phone"],
            county=validated_data["county"],
            town=validated_data["town"],
            location=validated_data.get("location", ""),
            description=validated_data["description"],
            mobile_service=validated_data.get(
                "mobileService", False
            ),
            business_image=validated_data.get("businessImage")
        )

        return user


# ==========================================
# ADMIN SERVICE PROVIDER SERIALIZER
# ==========================================

class AdminProviderSerializer(serializers.ModelSerializer):

    provider_name = serializers.SerializerMethodField()

    email = serializers.EmailField(
        source="user.email",
        read_only=True
    )

    username = serializers.CharField(
        source="user.username",
        read_only=True
    )

    account_active = serializers.BooleanField(
        source="user.is_active",
        read_only=True
    )

    approval_status = serializers.CharField(
        source="user.profile.approval_status",
        read_only=True
    )

    average_rating = serializers.SerializerMethodField()
    total_reviews = serializers.SerializerMethodField()

    class Meta:
        model = BusinessProfile

        fields = [
            "id",
            "business_name",
            "provider_name",
            "username",
            "email",
            "account_active",
            "approval_status",
            "is_verified",
            "category",
            "phone",
            "county",
            "town",
            "location",
            "description",
            "mobile_service",
            "business_image",
            "average_rating",
            "total_reviews",
            "created_at",
            "updated_at",
        ]

        read_only_fields = fields

    def get_provider_name(self, obj):

        return (
            obj.user.get_full_name()
            or obj.user.username
        )

    def get_average_rating(self, obj):

        result = obj.reviews.aggregate(
            average=Avg("rating")
        )

        average = result["average"]

        return (
            round(average, 1)
            if average is not None
            else 0.0
        )

    def get_total_reviews(self, obj):

        return obj.reviews.count()
