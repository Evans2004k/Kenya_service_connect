
from django.urls import path

from .provider_views import (
    ProviderRegistrationView,
    ProviderBusinessView,
    PublicProviderListView,
    AdminProviderListView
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
]
