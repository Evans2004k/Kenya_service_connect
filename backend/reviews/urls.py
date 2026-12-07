
from django.urls import path
from .views import BusinessReviewView

urlpatterns = [
    path(
        "business/<int:provider_id>/",
        BusinessReviewView.as_view(),
        name="business-reviews"
    ),
]
