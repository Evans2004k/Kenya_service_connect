
from django.contrib import admin
from .models import ProviderProfile


@admin.register(ProviderProfile)
class ProviderProfileAdmin(admin.ModelAdmin):

    list_display = (
        "name",
        "category",
        "phone",
        "county",
        "verified",
        "available",
    )

    list_filter = (
        "category",
        "county",
        "verified",
        "available",
    )

    search_fields = (
        "name",
        "phone",
        "location",
        "county",
    )
