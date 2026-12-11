
from django.db import models
from django.contrib.auth.models import User
from accounts.models import BusinessProfile


class Booking(models.Model):

    STATUS_CHOICES = [
        ("pending", "Pending"),
        ("accepted", "Accepted"),
        ("rejected", "Rejected"),
        ("completed", "Completed"),
        ("cancelled", "Cancelled"),
    ]

    # Consumer who creates the booking
    consumer = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="consumer_bookings"
    )

    # Provider receiving the booking
    provider = models.ForeignKey(
        BusinessProfile,
        on_delete=models.CASCADE,
        related_name="received_bookings"
    )

    # Service information
    service_name = models.CharField(max_length=200)

    description = models.TextField(
        blank=True,
        help_text="Additional information about the requested service."
    )

    # Customer contact and location
    phone_number = models.CharField(max_length=20)

    county = models.CharField(max_length=100)

    town = models.CharField(max_length=100)

    location = models.CharField(max_length=255)

    # Requested appointment date
    booking_date = models.DateField()

    booking_time = models.TimeField()

    # Booking status
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="pending"
    )

    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return (
            f"{self.service_name} - "
            f"{self.consumer.username} - "
            f"{self.provider.business_name}"
        )
