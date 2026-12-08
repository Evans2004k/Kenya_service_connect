
from django.shortcuts import get_object_or_404

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated

from accounts.models import BusinessProfile
from .models import Review
from .serializers import ReviewSerializer


class BusinessReviewView(APIView):

    def get_permissions(self):
        if self.request.method == "GET":
            return [AllowAny()]

        return [IsAuthenticated()]

    def get(self, request, provider_id):

        business = get_object_or_404(
            BusinessProfile,
            id=provider_id
        )

        reviews = Review.objects.filter(
            provider=business
        ).select_related(
            "customer",
            "provider"
        ).order_by("-created_at")

        serializer = ReviewSerializer(
            reviews,
            many=True
        )

        return Response(serializer.data)

   
    def post(self, request, provider_id):

        # Allow only customers (consumers) to submit reviews
        user_profile = getattr(request.user, "profile", None)

        if not user_profile or user_profile.role != "consumer":
            return Response(
                {
                    "error": "Only consumers can submit reviews."
                },
                status=status.HTTP_403_FORBIDDEN
            )

        business = get_object_or_404(
            BusinessProfile,
            id=provider_id
        )


                # Prevent customers from reviewing the same business twice
        existing_review = Review.objects.filter(
            customer=request.user,
            provider=business
        ).exists()

        if existing_review:
            return Response(
                {
                    "error": "You have already reviewed this business."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        serializer = ReviewSerializer(
            data=request.data
        )

        if serializer.is_valid():

            serializer.save(
                customer=request.user,
                provider=business
            )

            return Response(
                serializer.data,
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )




class ConsumerReviewsView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        # Allow only consumer accounts
        user_profile = getattr(request.user, "profile", None)

        if not user_profile or user_profile.role != "consumer":
            return Response(
                {
                    "error": "Only consumers can view their submitted reviews."
                },
                status=status.HTTP_403_FORBIDDEN
            )

        # Retrieve reviews submitted by the logged-in consumer
        reviews = Review.objects.filter(
            customer=request.user
        ).select_related(
            "customer",
            "provider"
        ).order_by("-created_at")

        serializer = ReviewSerializer(
            reviews,
            many=True
        )

        return Response(serializer.data)
