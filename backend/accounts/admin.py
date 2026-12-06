
from django.contrib import admin
from .models import UserProfile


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
