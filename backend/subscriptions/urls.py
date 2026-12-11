
from django.urls import path

from .views import (
    InitiateSubscriptionPaymentView,
    MpesaPaymentCallbackView,
    ProviderPaymentStatusView,
    AdminSubscriptionListView,
    AdminGrantSubscriptionView,
    AdminRevokeSubscriptionView
)


urlpatterns = [
    # Provider subscription payment
    path(
        "initiate/",
        InitiateSubscriptionPaymentView.as_view(),
        name="initiate-subscription-payment"
    ),

    # M-Pesa callback
    path(
        "callback/",
        MpesaPaymentCallbackView.as_view(),
        name="mpesa-payment-callback"
    ),
   
    # Provider payment status
    path(
        "payments/<int:payment_id>/status/",
        ProviderPaymentStatusView.as_view(),
        name="provider-payment-status"
    ),

    # Admin: View subscriptions
    path(
        "admin/list/",
        AdminSubscriptionListView.as_view(),
        name="admin-subscription-list"
    ),

    # Admin: Grant subscription
    path(
        "admin/grant/",
        AdminGrantSubscriptionView.as_view(),
        name="admin-grant-subscription"
    ),

    # Admin: Revoke subscription
    path(
        "admin/revoke/<int:subscription_id>/",
        AdminRevokeSubscriptionView.as_view(),
        name="admin-revoke-subscription"
    ),
]
