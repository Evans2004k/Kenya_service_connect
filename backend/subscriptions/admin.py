
from django.contrib import admin
from .models import ProviderSubscription


@admin.register(ProviderSubscription)
class ProviderSubscriptionAdmin(admin.ModelAdmin):

    list_display = (
        'provider',
        'amount',
        'status',
        'start_date',
        'end_date',
        'created_at',
    )

    list_filter = (
        'status',
        'created_at',
    )

    search_fields = (
        'provider__name',
        'provider__owner__username',
    )

    readonly_fields = ('created_at',)
