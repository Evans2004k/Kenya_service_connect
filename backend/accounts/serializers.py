
from rest_framework import serializers
from django.contrib.auth.models import User
from django.utils.text import slugify
from django.contrib.auth import authenticate
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError

from .models import (
    UserProfile,
    PlatformSettings,
    ProviderNotificationPreference
)


# ==========================================
# USER REGISTRATION SERIALIZER
# ==========================================

class RegisterSerializer(serializers.ModelSerializer):

    username = serializers.CharField(
        required=False,
        allow_blank=True
    )

    password = serializers.CharField(
        write_only=True,
        min_length=8
    )

    first_name = serializers.CharField(
        required=False,
        allow_blank=True
    )

    last_name = serializers.CharField(
        required=False,
        allow_blank=True
    )

    phone = serializers.CharField(
        required=False,
        allow_blank=True
    )

    county = serializers.CharField(
        required=False,
        allow_blank=True
    )

    town = serializers.CharField(
        required=False,
        allow_blank=True
    )

    role = serializers.ChoiceField(
        choices=UserProfile.ROLE_CHOICES,
        default='consumer'
    )

    class Meta:
        model = User
        fields = [
            'username',
            'first_name',
            'last_name',
            'email',
            'password',
            'phone',
            'county',
            'town',
            'role'
        ]

    def validate_email(self, value):

        value = value.strip().lower()

        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError(
                "An account with this email address already exists."
            )

        return value

    def create(self, validated_data):

        phone = validated_data.pop('phone', '')
        county = validated_data.pop('county', '')
        town = validated_data.pop('town', '')
        role = validated_data.pop('role', 'consumer')

        password = validated_data.pop('password')

        email = validated_data.get('email', '').strip().lower()

        supplied_username = validated_data.pop(
            'username', ''
        ).strip()

        if supplied_username:

            username = supplied_username

            if User.objects.filter(username=username).exists():
                raise serializers.ValidationError({
                    'username': "This username is already taken."
                })

        else:

            email_name = email.split('@')[0]

            base_username = slugify(
                email_name
            ).replace('-', '_')

            if not base_username:
                base_username = 'consumer'

            username = base_username[:150]
            counter = 1

            while User.objects.filter(username=username).exists():

                suffix = f'_{counter}'

                username = (
                    base_username[:150 - len(suffix)]
                    + suffix
                )

                counter += 1

        # Create inactive account pending administrator approval.
        user = User.objects.create_user(
            username=username,
            password=password,
            is_active=False,
            **validated_data
        )

        # Create user profile with pending approval.
        UserProfile.objects.create(
            user=user,
            phone=phone,
            county=county,
            town=town,
            role=role,
            approval_status='pending'
        )

        return user


# ==========================================
# LOGIN SERIALIZER
# ==========================================

class LoginSerializer(serializers.Serializer):

    username = serializers.CharField()

    password = serializers.CharField(
        write_only=True,
        style={'input_type': 'password'}
    )

    def validate(self, attrs):

        username = attrs.get('username')
        password = attrs.get('password')

        # Check credentials without allowing inactive accounts.
        user = User.objects.filter(
            username=username
        ).first()

        if not user or not user.check_password(password):
            raise serializers.ValidationError(
                "Invalid username or password."
            )

        profile = getattr(user, 'profile', None)

        # Check approval status.
        if profile and profile.approval_status == 'pending':
            raise serializers.ValidationError(
                "Your account is awaiting administrator approval."
            )

        if profile and profile.approval_status == 'rejected':
            raise serializers.ValidationError(
                "Your registration was rejected. Please contact KenyaConnect support."
            )

        # Only approved and active accounts can log in.
        if not user.is_active:
            raise serializers.ValidationError(
                "Your account is inactive. Please contact the administrator."
            )

        # Protect accounts without profiles, except administrators.
        if not profile and not user.is_superuser:
            raise serializers.ValidationError(
                "Your account profile is unavailable. Please contact support."
            )

        if profile and profile.approval_status != 'approved':
            raise serializers.ValidationError(
                "Your account has not been approved."
            )

        attrs['user'] = user

        return attrs


# ==========================================
# USER PROFILE SERIALIZER
# ==========================================

class UserProfileSerializer(serializers.ModelSerializer):

    username = serializers.CharField(
        source='user.username',
        read_only=True
    )

    first_name = serializers.CharField(
        source='user.first_name',
        required=False,
        allow_blank=True
    )

    last_name = serializers.CharField(
        source='user.last_name',
        required=False,
        allow_blank=True
    )

    email = serializers.EmailField(
        source='user.email',
        required=False,
        allow_blank=True
    )

    class Meta:
        model = UserProfile

        fields = [
            'username',
            'first_name',
            'last_name',
            'email',
            'role',
            'phone',
            'county',
            'town',
            'created_at',
            'updated_at'
        ]

        read_only_fields = [
            'username',
            'role',
            'created_at',
            'updated_at'
        ]

    def update(self, instance, validated_data):

        user_data = validated_data.pop('user', {})

        user = instance.user

        for field, value in user_data.items():
            setattr(user, field, value)

        if user_data:
            user.save()

        return super().update(instance, validated_data)



# ==========================================
# ADMIN USER MANAGEMENT SERIALIZER
# ==========================================

class AdminUserSerializer(serializers.ModelSerializer):

    role = serializers.SerializerMethodField()
    phone = serializers.SerializerMethodField()
    approval_status = serializers.SerializerMethodField()
    business_profile_id = serializers.SerializerMethodField()
    business_is_verified = serializers.SerializerMethodField()

    class Meta:
        model = User

        fields = [
            'id',
            'username',
            'first_name',
            'last_name',
            'email',
            'role',
            'phone',
            'approval_status',
            'is_active',
            'date_joined',
            'business_profile_id',
            'business_is_verified'
        ]

    def get_role(self, obj):

        profile = getattr(obj, 'profile', None)

        if profile:
            return profile.role

        if obj.is_superuser:
            return 'admin'

        return 'unassigned'

    def get_phone(self, obj):

        profile = getattr(obj, 'profile', None)

        if profile:
            return profile.phone

        return ''

    def get_approval_status(self, obj):

        profile = getattr(obj, 'profile', None)

        if profile:
            return profile.approval_status

        if obj.is_superuser:
            return 'approved'

        return 'unassigned'

    def get_business_profile(self, obj):

        try:
            return obj.business
        except obj.__class__.DoesNotExist:
            return None
        except AttributeError:
            return None

    def get_business_profile_id(self, obj):

        business = self.get_business_profile(obj)

        return business.id if business else None

    def get_business_is_verified(self, obj):

        business = self.get_business_profile(obj)

        return business.is_verified if business else None


# ==========================================
# ADMIN PASSWORD CHANGE SERIALIZER
# ==========================================

class AdminChangePasswordSerializer(serializers.Serializer):

    current_password = serializers.CharField(
        write_only=True,
        style={'input_type': 'password'}
    )

    new_password = serializers.CharField(
        write_only=True,
        style={'input_type': 'password'}
    )

    confirm_password = serializers.CharField(
        write_only=True,
        style={'input_type': 'password'}
    )

    def validate_current_password(self, value):

        user = self.context['request'].user

        if not user.check_password(value):
            raise serializers.ValidationError(
                "Your current password is incorrect."
            )

        return value

    def validate(self, attrs):

        new_password = attrs['new_password']
        confirm_password = attrs['confirm_password']

        if new_password != confirm_password:
            raise serializers.ValidationError({
                'confirm_password': "The new passwords do not match."
            })

        user = self.context['request'].user

        try:
            validate_password(new_password, user=user)

        except DjangoValidationError as error:
            raise serializers.ValidationError({
                'new_password': error.messages
            })

        if user.check_password(new_password):
            raise serializers.ValidationError({
                'new_password': (
                    "Choose a password different from your current password."
                )
            })

        return attrs

    def save(self, **kwargs):

        user = self.context['request'].user

        user.set_password(
            self.validated_data['new_password']
        )

        user.save()

        return user


# ==========================================
# PLATFORM SETTINGS SERIALIZER
# ==========================================

class PlatformSettingsSerializer(serializers.ModelSerializer):

    class Meta:
        model = PlatformSettings

        fields = [
            'platform_name',
            'contact_email',
            'support_phone',
            'description',
            'website',
            'allow_consumer_registration',
            'allow_provider_registration',
            'updated_at'
        ]

        read_only_fields = ['updated_at']


# ==========================================
# PROVIDER NOTIFICATION PREFERENCES
# ==========================================

class ProviderNotificationPreferenceSerializer(serializers.ModelSerializer):

    class Meta:
        model = ProviderNotificationPreference

        fields = [
            'booking_notifications',
            'review_notifications',
            'subscription_notifications',
            'platform_announcements',
            'updated_at'
        ]

        read_only_fields = ['updated_at']
