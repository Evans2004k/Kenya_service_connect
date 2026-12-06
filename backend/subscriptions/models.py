
from django.db import models
from django.utils import timezone


class ProviderSubscription(models.Model):

    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('active', 'Active'),
        ('expired', 'Expired'),
        ('cancelled', 'Cancelled'),
    ]

    provider = models.ForeignKey(
        'providers.ProviderProfile',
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

    start_date = models.DateField(
        null=True,
        blank=True
    )

    end_date = models.DateField(
        null=True,
        blank=True
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.provider.name} - {self.status}"

    @property
    def is_currently_active(self):
        today = timezone.localdate()

        return (
            self.status == 'active'
            and self.start_date is not None
            and self.end_date is not None
            and self.start_date <= today <= self.end_date
        )
