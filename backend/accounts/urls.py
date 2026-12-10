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
)

urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', LoginView.as_view(), name='login'),
    path('profile/', UserProfileView.as_view(), name='profile'),

    path(
        'consumer/dashboard-stats/',
        ConsumerDashboardStatsView.as_view(),
        name='consumer-dashboard-stats'
    ),

    path(
    'admin/users/',
    AdminUserListView.as_view(),
    name='admin-users'
   ),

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
]