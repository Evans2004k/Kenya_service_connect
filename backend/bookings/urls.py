
from django.urls import path

from .views import (
    ConsumerBookingListCreateView,
    ProviderBookingListView,
    ProviderBookingStatusView,
    ConsumerBookingCancelView,
)

urlpatterns = [
    # Consumer: create and view personal bookings
    path(
        "consumer/",
        ConsumerBookingListCreateView.as_view(),
        name="consumer-bookings"
    ),

    # Provider: view incoming customer requests
    path(
        "provider/",
        ProviderBookingListView.as_view(),
        name="provider-bookings"
    ),

    # Provider: update booking status
    path(
        "provider/<int:booking_id>/status/",
        ProviderBookingStatusView.as_view(),
        name="provider-booking-status"
    ),

    # Consumer: cancel a pending booking
    path(
        "consumer/<int:booking_id>/cancel/",
        ConsumerBookingCancelView.as_view(),
        name="consumer-booking-cancel"
    ),
]
