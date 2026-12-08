
from rest_framework import serializers
from django.contrib.auth.models import User
from django.utils.text import slugify
from .models import UserProfile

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

    def create(self, validated_data):

        phone = validated_data.pop('phone', '')
        county = validated_data.pop('county', '')
        town = validated_data.pop('town', '')
        role = validated_data.pop('role', 'consumer')

        password = validated_data.pop('password')

        email = validated_data.get('email', '').strip().lower()

        # Generate a username from the email address
        supplied_username = validated_data.pop('username', '').strip()

        if supplied_username:
            username = supplied_username
        else:
            email_name = email.split('@')[0]
            base_username = slugify(email_name).replace('-', '_')

            if not base_username:
                base_username = 'consumer'

            username = base_username[:150]
            counter = 1

            while User.objects.filter(username=username).exists():
                suffix = f'_{counter}'
                username = base_username[:150 - len(suffix)] + suffix
                counter += 1

        user = User.objects.create_user(
            username=username,
            password=password,
            **validated_data
        )

        UserProfile.objects.create(
            user=user,
            phone=phone,
            county=county,
            town=town,
            role=role
        )

        return user


# LOGIN SERIALIZER

from django.contrib.auth import authenticate


class LoginSerializer(serializers.Serializer):

    username = serializers.CharField()

    password = serializers.CharField(
        write_only=True,
        style={'input_type': 'password'}
    )

    def validate(self, attrs):

        username = attrs.get('username')
        password = attrs.get('password')

        user = authenticate(
            username=username,
            password=password
        )

        if not user:
            raise serializers.ValidationError(
                "Invalid username or password."
            )

        if not user.is_active:
            raise serializers.ValidationError(
                "This account is inactive."
            )

        attrs['user'] = user

        return attrs



# USER PROFILE SERIALIZER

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



# ADMIN USER MANAGEMENT SERIALIZER

class AdminUserSerializer(serializers.ModelSerializer):

    role = serializers.SerializerMethodField()
    phone = serializers.SerializerMethodField()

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
            'is_active',
            'date_joined'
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
