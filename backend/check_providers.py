
from accounts.models import BusinessProfile
from subscriptions.models import ProviderSubscription
from django.utils import timezone

today = timezone.localdate()

print("\n========== PROVIDER VISIBILITY REPORT ==========")
print("Today's date:", today)

for business in BusinessProfile.objects.select_related("user", "user__profile").all().order_by("id"):
    user = business.user
    profile = getattr(user, "profile", None)

    active_subscription = ProviderSubscription.objects.filter(
        provider_id=business.id,
        status="active",
        start_date__lte=today,
        end_date__gte=today
    ).exists()

    visible = bool(
        user.is_active
        and profile is not None
        and profile.role == "provider"
        and business.is_verified
        and active_subscription
    )

    print(
        f"ID={business.id} | Business={business.business_name} | "
        f"User={user.username} | Active={user.is_active} | "
        f"Role={profile.role if profile else None} | "
        f"Approval={profile.approval_status if profile else None} | "
        f"Verified={business.is_verified} | "
        f"Subscription={active_subscription} | "
        f"PUBLICLY_VISIBLE={visible}"
    )

print("\n========== REPORT COMPLETE ==========")
