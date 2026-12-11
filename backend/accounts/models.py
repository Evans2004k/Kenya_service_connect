
from django.db import models
from django.contrib.auth.models import User


# ==========================================
# USER PROFILE
# ==========================================

class UserProfile(models.Model):

    ROLE_CHOICES = [
        ('consumer', 'Consumer'),
        ('provider', 'Service Provider'),
        ('admin', 'Administrator'),
    ]

    APPROVAL_STATUS_CHOICES = [
        ('pending', 'Pending Approval'),
        ('approved', 'Approved'),
        ('rejected', 'Rejected'),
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

    approval_status = models.CharField(
        max_length=20,
        choices=APPROVAL_STATUS_CHOICES,
        default='approved'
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
        return f"{self.user.username} - {self.role} ({self.approval_status})"


# ==========================================
# BUSINESS PROFILE
# ==========================================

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

    business_image = models.ImageField(
        upload_to='business_profiles/',
        blank=True,
        null=True
    )

    mobile_service = models.BooleanField(
        default=False
    )

    is_verified = models.BooleanField(
        default=False
    )

    profile_views = models.PositiveBigIntegerField(
        default=0
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    def __str__(self):
        return self.business_name

    class Meta:
        verbose_name = "Service Provider"
        verbose_name_plural = "Service Providers"


# ==========================================
# KENYACONNECT PLATFORM SETTINGS
# ==========================================

class PlatformSettings(models.Model):

    platform_name = models.CharField(
        max_length=150,
        default="KenyaConnect"
    )

    contact_email = models.EmailField(
        blank=True,
        default=""
    )

    support_phone = models.CharField(
        max_length=20,
        blank=True,
        default=""
    )

    description = models.TextField(
        blank=True,
        default=""
    )

    website = models.URLField(
        blank=True,
        default=""
    )

    # Registration controls
    allow_consumer_registration = models.BooleanField(
        default=True
    )

    allow_provider_registration = models.BooleanField(
        default=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    def save(self, *args, **kwargs):
        # Maintain a single platform settings record
        self.pk = 1
        super().save(*args, **kwargs)

    def __str__(self):
        return self.platform_name

    class Meta:
        verbose_name = "Platform Settings"
        verbose_name_plural = "Platform Settings"


# ==========================================
# PROVIDER NOTIFICATION PREFERENCES
# ==========================================

class ProviderNotificationPreference(models.Model):

    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name="notification_preferences"
    )

    booking_notifications = models.BooleanField(
        default=True
    )

    review_notifications = models.BooleanField(
        default=True
    )

    subscription_notifications = models.BooleanField(
        default=True
    )

    platform_announcements = models.BooleanField(
        default=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    def __str__(self):
        return f"Notification preferences - {self.user.username}"
