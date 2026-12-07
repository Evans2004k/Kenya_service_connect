
from django.contrib import admin
from .models import Service, ServiceCategory


@admin.register(ServiceCategory)
class ServiceCategoryAdmin(admin.ModelAdmin):

    list_display = (
        'name',
        'is_active',
        'created_at',
    )

    list_filter = (
        'is_active',
    )

    search_fields = (
        'name',
        'description',
    )

    readonly_fields = ('created_at',)


@admin.register(Service)
class ServiceAdmin(admin.ModelAdmin):

    list_display = (
        'name',
        'business',
        'category',
        'price',
        'is_active',
        'created_at',
    )

    list_filter = (
        'is_active',
        'category',
        'created_at',
    )

    search_fields = (
        'name',
        'description',
        'business__business_name',
    )

    readonly_fields = (
        'created_at',
        'updated_at',
    )
