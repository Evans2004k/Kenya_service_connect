
from django.urls import path

from .views import (
    RegisterView,
    LoginView,
    UserProfileView,
    ConsumerDashboardStatsView,
    AdminUserListView,
    AdminProfileView,
    AdminChangePasswordView,
    AdminPlatformSettingsView,
    AdminDashboardStatsView,
    AdminUserAccountStatusView,
    AdminUserApprovalView,
    ProviderDashboardStatsView,
    ProviderNotificationPreferencesView,
    ProviderChangePasswordView,
)


urlpatterns = [
    # Authentication
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', LoginView.as_view(), name='login'),
    path('profile/', UserProfileView.as_view(), name='profile'),

    # Consumer
    path(
        'consumer/dashboard-stats/',
        ConsumerDashboardStatsView.as_view(),
        name='consumer-dashboard-stats'
    ),

    # Admin: User management
    path(
        'admin/users/',
        AdminUserListView.as_view(),
        name='admin-users'
    ),
    path(
        'admin/users/<int:user_id>/approval/',
        AdminUserApprovalView.as_view(),
        name='admin-user-approval'
    ),
    path(
        'admin/users/<int:user_id>/status/',
        AdminUserAccountStatusView.as_view(),
        name='admin-user-account-status'
    ),

    # Admin: Profile and settings
    path(
        'admin/profile/',
        AdminProfileView.as_view(),
        name='admin-profile'
    ),
    path(
        'admin/change-password/',
        AdminChangePasswordView.as_view(),
        name='admin-change-password'
    ),
    path(
        'admin/platform-settings/',
        AdminPlatformSettingsView.as_view(),
        name='admin-platform-settings'
    ),
    path(
        'admin/dashboard-stats/',
        AdminDashboardStatsView.as_view(),
        name='admin-dashboard-stats'
    ),

    # Provider
    path(
        'provider/dashboard-stats/',
        ProviderDashboardStatsView.as_view(),
        name='provider-dashboard-stats'
    ),
    path(
        'provider/notification-preferences/',
        ProviderNotificationPreferencesView.as_view(),
        name='provider-notification-preferences'
    ),
    path(
        'provider/change-password/',
        ProviderChangePasswordView.as_view(),
        name='provider-change-password'
    ),
]
