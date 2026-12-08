
from django.urls import path
from .views import BusinessReviewView, ConsumerReviewsView

urlpatterns = [
    path(
        "business/<int:provider_id>/",
        BusinessReviewView.as_view(),
        name="business-reviews"
    ),

    path(
        "my-reviews/",
        ConsumerReviewsView.as_view(),
        name="consumer-reviews"
    ),
]
