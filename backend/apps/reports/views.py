from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.utils import timezone
from .models import Report
from apps.users.models import User
from .serializers import ReportSerializer


class ReportViewSet(viewsets.ModelViewSet):
    """Report management."""
    serializer_class = ReportSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        # Users can only see their own reports
        return Report.objects.filter(reporter=self.request.user)

    @action(detail=False, methods=['post'])
    def report_user(self, request):
        """Report a user."""
        reported_user_id = request.data.get('reported_user_id')
        reason = request.data.get('reason')
        description = request.data.get('description', '')

        try:
            reported_user = User.objects.get(id=reported_user_id)
        except User.DoesNotExist:
            return Response({'error': 'User not found.'}, status=status.HTTP_404_NOT_FOUND)

        # Check if already reported
        existing_report = Report.objects.filter(
            reporter=request.user,
            reported_user=reported_user
        ).first()

        if existing_report:
            return Response(
                {'error': 'You have already reported this user.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        report = Report.objects.create(
            reporter=request.user,
            reported_user=reported_user,
            reason=reason,
            description=description,
            status='pending',
        )

        # Check if reported user now has 3+ reports
        report_count = Report.objects.filter(
            reported_user=reported_user,
            status__in=['under_review', 'resolved']
        ).count()

        if report_count >= 3:
            # Auto-suspend account
            reported_user.is_visible = False
            reported_user.save()
            Report.objects.filter(
                reported_user=reported_user
            ).update(status='under_review')

        serializer = self.get_serializer(report)
        return Response(serializer.data, status=status.HTTP_201_CREATED)
