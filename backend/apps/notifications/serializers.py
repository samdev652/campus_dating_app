from rest_framework import serializers
from .models import Notification


class NotificationSerializer(serializers.ModelSerializer):
    related_user_name = serializers.CharField(source='related_user.first_name', read_only=True)

    class Meta:
        model = Notification
        fields = ('id', 'type', 'title', 'message', 'related_user', 'related_user_name', 'is_read', 'created_at')
        read_only_fields = ('id', 'created_at')
