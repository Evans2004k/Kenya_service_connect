
from django.conf import settings
from django.db import models
from django.utils import timezone




class ProviderSubscription(models.Model):

    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('active', 'Active'),
        ('expired', 'Expired'),
        ('cancelled', 'Cancelled'),
    ]

    TYPE_CHOICES = [
        ('mpesa', 'M-Pesa Payment'),
        ('admin_grant', 'Administrator Grant'),
    ]

    provider = models.ForeignKey(
        'accounts.BusinessProfile',
        on_delete=models.CASCADE,
        related_name='subscriptions'
    )

    amount = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=300.00
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='pending'
    )

    subscription_type = models.CharField(
        max_length=20,
        choices=TYPE_CHOICES,
        default='mpesa'
    )

    start_date = models.DateField(
        null=True,
        blank=True
    )

    end_date = models.DateField(
        null=True,
        blank=True
    )

    # Administrator grant audit information
    granted_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='granted_provider_subscriptions'
    )

    grant_reason = models.TextField(
        blank=True
    )

    # Administrator revocation audit information
    revoked_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='revoked_provider_subscriptions'
    )

    revocation_reason = models.TextField(
        blank=True
    )

    revoked_at = models.DateTimeField(
        null=True,
        blank=True
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    def __str__(self):
        return f"{self.provider.business_name} - {self.status}"

    @property
    def is_currently_active(self):

        today = timezone.localdate()

        return (
            self.status == 'active'
            and self.start_date is not None
            and self.end_date is not None
            and self.start_date <= today <= self.end_date
        )


class MpesaPayment(models.Model):

    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('success', 'Successful'),
        ('failed', 'Failed'),
        ('cancelled', 'Cancelled'),
    ]

    subscription = models.ForeignKey(
        ProviderSubscription,
        on_delete=models.CASCADE,
        related_name='payments'
    )

    phone_number = models.CharField(max_length=15)

    amount = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=300.00
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='pending'
    )

    merchant_request_id = models.CharField(
        max_length=100,
        blank=True,
        null=True
    )

    checkout_request_id = models.CharField(
        max_length=100,
        unique=True,
        blank=True,
        null=True
    )

    mpesa_receipt_number = models.CharField(
        max_length=50,
        unique=True,
        blank=True,
        null=True
    )

    result_code = models.CharField(
        max_length=20,
        blank=True,
        null=True
    )

    result_description = models.TextField(
        blank=True,
        null=True
    )

    transaction_date = models.DateTimeField(
        blank=True,
        null=True
    )

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"M-Pesa {self.amount} - {self.status}"
