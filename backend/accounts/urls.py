from django.urls import path
from .views import (
    RegisterView,
    LoginView,
    UserProfileView,
    ConsumerDashboardStatsView,
    AdminUserListView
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
]