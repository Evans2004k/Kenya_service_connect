
from django.db import models
from django.conf import settings


class ProviderProfile(models.Model):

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

    # Provider account
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="provider_profiles"
    )

    # Business information
    name = models.CharField(max_length=150)
    category = models.CharField(
        max_length=100,
        choices=CATEGORY_CHOICES
    )

    description = models.TextField()

    # Contact information
    phone = models.CharField(max_length=20)
    email = models.EmailField(blank=True, null=True)

    # Location information
    location = models.CharField(max_length=150)
    county = models.CharField(max_length=100)

    # Service information
    price = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0
    )

    mobile_service = models.BooleanField(default=False)
    available = models.BooleanField(default=True)

    # Verification
    verified = models.BooleanField(default=False)

    # Business image
    image = models.ImageField(
        upload_to="provider_images/",
        blank=True,
        null=True
    )

    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Service Provider"
        verbose_name_plural = "Service Providers"
