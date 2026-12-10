
from django.contrib import admin
from .models import UserProfile, BusinessProfile, PlatformSettings


@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):

    list_display = (
        'user',
        'role',
        'phone',
        'county',
        'town',
        'created_at',
    )

    list_filter = (
        'role',
        'county',
    )

    search_fields = (
        'user__username',
        'user__email',
        'phone',
        'county',
        'town',
    )

    readonly_fields = (
        'created_at',
        'updated_at',
    )


@admin.register(BusinessProfile)
class BusinessProfileAdmin(admin.ModelAdmin):

    list_display = (
        'business_name',
        'user',
        'category',
        'phone',
        'county',
        'town',
        'mobile_service',
        'created_at',
    )

    list_filter = (
        'category',
        'county',
        'mobile_service',
    )

    search_fields = (
        'business_name',
        'user__username',
        'user__email',
        'phone',
        'county',
        'town',
    )

    readonly_fields = (
        'created_at',
        'updated_at',
    )




# KENYACONNECT PLATFORM SETTINGS

@admin.register(PlatformSettings)
class PlatformSettingsAdmin(admin.ModelAdmin):

    list_display = (
        'platform_name',
        'contact_email',
        'support_phone',
        'website',
        'updated_at',
    )

    readonly_fields = (
        'updated_at',
    )

    def has_add_permission(self, request):
        # Only allow one platform settings record
        return not PlatformSettings.objects.exists()

    def has_delete_permission(self, request, obj=None):
        # Prevent accidental deletion
        return False
