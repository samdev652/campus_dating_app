from rest_framework import serializers
from .models import Report


class ReportSerializer(serializers.ModelSerializer):
    reporter_name = serializers.CharField(source='reporter.first_name', read_only=True)
    reported_user_name = serializers.CharField(source='reported_user.first_name', read_only=True)

    class Meta:
        model = Report
        fields = ('id', 'reporter', 'reporter_name', 'reported_user', 'reported_user_name', 'reason', 'description', 'status', 'created_at', 'resolved_at')
        read_only_fields = ('id', 'status', 'resolved_at', 'created_at')
