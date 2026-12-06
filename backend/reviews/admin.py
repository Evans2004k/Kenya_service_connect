
from django.contrib import admin
from .models import Review


@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):

    list_display = (
        'provider',
        'customer',
        'rating',
        'created_at',
    )

    list_filter = (
        'rating',
        'created_at',
    )

    search_fields = (
        'provider__name',
        'customer__username',
        'comment',
    )

    readonly_fields = (
        'created_at',
        'updated_at',
    )
