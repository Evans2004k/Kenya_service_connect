
from rest_framework import serializers
from django.contrib.auth.models import User
from .models import UserProfile


class RegisterSerializer(serializers.ModelSerializer):

    password = serializers.CharField(
        write_only=True,
        min_length=8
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

        user = User.objects.create_user(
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



#Register serializer

from rest_framework import serializers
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




#user profile serializer
from rest_framework import serializers
from .models import UserProfile


class UserProfileSerializer(serializers.ModelSerializer):

    class Meta:
        model = UserProfile
        fields = [
            'role',
            'phone',
            'county',
            'town',
            'created_at',
            'updated_at'
        ]

        read_only_fields = [
            'role',
            'created_at',
            'updated_at'
        ]