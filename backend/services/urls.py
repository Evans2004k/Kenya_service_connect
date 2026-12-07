from django.urls import path
from .views import (
    ServiceListCreateView,
    ServiceDetailView,
    PublicBusinessServicesView
)


urlpatterns = [
    # Provider service management
    path(
        "",
        ServiceListCreateView.as_view(),
        name="service-list-create"
    ),

    # Public services belonging to a business
    path(
        "public/<int:business_id>/",
        PublicBusinessServicesView.as_view(),
        name="public-business-services"
    ),

    # Individual service management
    path(
        "<int:pk>/",
        ServiceDetailView.as_view(),
        name="service-detail"
    ),
]
