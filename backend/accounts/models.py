
from django.db import models
from django.contrib.auth.models import User


class UserProfile(models.Model):

    ROLE_CHOICES = [
        ('consumer', 'Consumer'),
        ('provider', 'Service Provider'),
        ('admin', 'Administrator'),
    ]

    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name='profile'
    )

    role = models.CharField(
        max_length=20,
        choices=ROLE_CHOICES,
        default='consumer'
    )

    phone = models.CharField(
        max_length=20,
        blank=True
    )

    county = models.CharField(
        max_length=100,
        blank=True
    )

    town = models.CharField(
        max_length=100,
        blank=True
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    def __str__(self):
        return f"{self.user.username} - {self.role}"


class BusinessProfile(models.Model):

    CATEGORY_CHOICES = [
        ("Plumbing", "Plumbing"),
        ("Electrical", "Electrical"),
        ("Hair & beauty", "Hair & beauty"),
        ("Transport", "Transport"),
        ("Cargo & logistics", "Cargo & logistics"),
        ("Laundry", "Laundry"),
        ("Cleaning", "Cleaning"),
        ("Construction & repair", "Construction & repair"),
        ("Automotive", "Automotive"),
        ("Technology & IT", "Technology & IT"),
        ("Catering & events", "Catering & events"),
        ("Tutors", "Tutors"),
        ("Other Services", "Other Services"),
    ]

    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name="business"
    )

    business_name = models.CharField(
        max_length=150
    )

    category = models.CharField(
        max_length=100,
        choices=CATEGORY_CHOICES
    )

    phone = models.CharField(
        max_length=20
    )

    county = models.CharField(
        max_length=100
    )

    town = models.CharField(
        max_length=100
    )

    location = models.CharField(
        max_length=200,
        blank=True
    )

    description = models.TextField()

    # Business profile image
    business_image = models.ImageField(
        upload_to='business_profiles/',
        blank=True,
        null=True
    )

    mobile_service = models.BooleanField(
        default=False
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    def __str__(self):
        return self.business_name
