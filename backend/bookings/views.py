
from django.shortcuts import get_object_or_404

from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from .models import Booking
from .serializers import BookingSerializer


class ConsumerBookingListCreateView(APIView):
    """
    Consumers can create bookings and view their own bookings.
    """

    permission_classes = [IsAuthenticated]

    def get(self, request):

        profile = getattr(request.user, "profile", None)

        if not profile or profile.role != "consumer":
            return Response(
                {"error": "Only consumers can view their bookings."},
                status=status.HTTP_403_FORBIDDEN
            )

        bookings = Booking.objects.filter(
            consumer=request.user
        ).select_related(
            "consumer", "provider"
        )

        serializer = BookingSerializer(
            bookings,
            many=True,
            context={"request": request}
        )

        return Response(serializer.data)

    def post(self, request):

        profile = getattr(request.user, "profile", None)

        if not profile or profile.role != "consumer":
            return Response(
                {"error": "Only consumers can create bookings."},
                status=status.HTTP_403_FORBIDDEN
            )

        serializer = BookingSerializer(
            data=request.data,
            context={"request": request}
        )

        if serializer.is_valid():
            booking = serializer.save()

            return Response(
                {
                    "message": "Booking created successfully.",
                    "booking": BookingSerializer(
                        booking,
                        context={"request": request}
                    ).data
                },
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )


class ProviderBookingListView(APIView):
    """
    Providers can view booking requests addressed to their business.
    """

    permission_classes = [IsAuthenticated]

    def get(self, request):

        profile = getattr(request.user, "profile", None)

        if not profile or profile.role != "provider":
            return Response(
                {"error": "Only providers can view customer requests."},
                status=status.HTTP_403_FORBIDDEN
            )

        provider = getattr(request.user, "business", None)

        if provider is None:
            return Response(
                {"error": "Provider business profile not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        bookings = Booking.objects.filter(
            provider=provider
        ).select_related(
            "consumer", "provider"
        )

        serializer = BookingSerializer(
            bookings,
            many=True,
            context={"request": request}
        )

        return Response(serializer.data)


class ProviderBookingStatusView(APIView):
    """
    Providers can accept, reject or complete their own bookings.
    """

    permission_classes = [IsAuthenticated]

    def patch(self, request, booking_id):

        profile = getattr(request.user, "profile", None)

        if not profile or profile.role != "provider":
            return Response(
                {"error": "Only providers can update booking requests."},
                status=status.HTTP_403_FORBIDDEN
            )

        provider = getattr(request.user, "business", None)

        if provider is None:
            return Response(
                {"error": "Provider business profile not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        booking = get_object_or_404(
            Booking,
            id=booking_id,
            provider=provider
        )

        new_status = request.data.get("status")

        allowed_transitions = {
            "pending": ["accepted", "rejected"],
            "accepted": ["completed"],
        }

        if new_status not in allowed_transitions.get(
            booking.status, []
        ):
            return Response(
                {
                    "error": (
                        f"Cannot change booking status from "
                        f"{booking.status} to {new_status}."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        booking.status = new_status
        booking.save(update_fields=["status", "updated_at"])

        return Response(
            {
                "message": "Booking status updated successfully.",
                "booking": BookingSerializer(
                    booking,
                    context={"request": request}
                ).data
            },
            status=status.HTTP_200_OK
        )


class ConsumerBookingCancelView(APIView):
    """
    Consumers can cancel their own pending bookings.
    """

    permission_classes = [IsAuthenticated]

    def patch(self, request, booking_id):

        profile = getattr(request.user, "profile", None)

        if not profile or profile.role != "consumer":
            return Response(
                {"error": "Only consumers can cancel their bookings."},
                status=status.HTTP_403_FORBIDDEN
            )

        booking = get_object_or_404(
            Booking,
            id=booking_id,
            consumer=request.user
        )

        if booking.status != "pending":
            return Response(
                {
                    "error": (
                        "Only pending bookings can be cancelled."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        booking.status = "cancelled"
        booking.save(update_fields=["status", "updated_at"])

        return Response(
            {
                "message": "Booking cancelled successfully.",
                "booking": BookingSerializer(
                    booking,
                    context={"request": request}
                ).data
            },
            status=status.HTTP_200_OK
        )
