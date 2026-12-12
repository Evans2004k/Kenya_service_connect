
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    # Django Admin
    path("admin/", admin.site.urls),

    # Accounts API
    path("api/accounts/", include("accounts.urls")),

    # Provider API
    path("api/provider/", include("accounts.provider_urls")),

    # Subscriptions API
    path("api/subscriptions/", include("subscriptions.urls")),

    # Reviews API
    path("api/reviews/", include("reviews.urls")),

    # Bookings API
    path("api/bookings/", include("bookings.urls")),

    # Services API
    path("api/services/", include("services.urls")),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
