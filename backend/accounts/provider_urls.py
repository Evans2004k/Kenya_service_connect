
from django.urls import path

from .provider_views import (
    ProviderRegistrationView,
    ProviderBusinessView,
    PublicProviderListView,
    AdminProviderListView,
    AdminProviderVerificationView,
    PublicProviderProfileView,
)

urlpatterns = [
    path(
        "register/",
        ProviderRegistrationView.as_view(),
        name="provider-register"
    ),

    path(
        "business/",
        ProviderBusinessView.as_view(),
        name="provider-business"
    ),

    path(
        "list/",
        PublicProviderListView.as_view(),
        name="public-provider-list"
    ),

    path(
        "admin/list/",
        AdminProviderListView.as_view(),
        name="admin-provider-list"
    ),

    path(
        "admin/verify/<int:provider_id>/",
        AdminProviderVerificationView.as_view(),
        name="admin-provider-verification"
    ),

    path(
        "profile/<int:provider_id>/view/",
        PublicProviderProfileView.as_view(),
        name="public-provider-profile-view"
    ),
]
