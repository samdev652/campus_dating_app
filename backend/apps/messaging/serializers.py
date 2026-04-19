from rest_framework import serializers
from django.utils import timezone
from .models import Message, TypingIndicator
from apps.users.models import User


class MessageSerializer(serializers.ModelSerializer):
    """Message with anonymity - sender alias only, no real identity"""
    sender_alias = serializers.CharField(source='sender.profile.display_alias', read_only=True)
    sender_avatar = serializers.SerializerMethodField()
    is_own_message = serializers.SerializerMethodField()

    class Meta:
        model = Message
        fields = (
            'id',
            'content',
            'sender',
            'sender_alias',
            'sender_avatar',
            'is_own_message',
            'status',
            'created_at',
            'delivered_at',
            'read_at',
        )
        read_only_fields = (
            'id',
            'sender',
            'sender_alias',
            'sender_avatar',
            'is_own_message',
            'status',
            'created_at',
            'delivered_at',
            'read_at',
        )

    def get_sender_avatar(self, obj):
        """Get sender's avatar config (anonymous)"""
        if hasattr(obj.sender, 'profile'):
            return obj.sender.profile.avatar_config
        return {}
    
    def get_is_own_message(self, obj):
        """Check if message is from current user"""
        request = self.context.get('request')
        if request:
            return obj.sender == request.user
        return False


class MessageCreateSerializer(serializers.ModelSerializer):
    """Create a new message with content filtering"""
    content = serializers.CharField(max_length=5000)

    class Meta:
        model = Message
        fields = ('content',)

    def validate_content(self, value):
        """
        Validate message content:
        1. Not empty
        2. Not spam/links in first 10 messages
        3. Profanity filter
        """
        if not value or not value.strip():
            raise serializers.ValidationError('Message cannot be empty.')

        user = self.context['request'].user
        match = self.context.get('match')
        
        # Check if early message (first 10) and contains links
        if match:
            message_count = Message.objects.filter(
                match=match,
                sender=user
            ).count()
            
            if message_count < 10:
                # Basic link detection
                if 'http://' in value or 'https://' in value or 'www.' in value:
                    raise serializers.ValidationError(
                        'You must send at least 10 messages before sharing external links. '
                        'This helps us keep the platform safe.'
                    )
        
        # Profanity check (integrate better-profanity in production)
        # For now, just a placeholder
        
        return value

    def create(self, validated_data):
        """Create message"""
        user = self.context['request'].user
        match = self.context.get('match')
        
        message = Message.objects.create(
            match=match,
            sender=user,
            content=validated_data['content'],
            status=Message.PENDING
        )
        
        # Update match's last message timestamp
        match.last_message_at = timezone.now()
        match.save(update_fields=['last_message_at'])
        
        # Create notification for other user
        from apps.notifications.models import Notification
        other_user = match.get_other_user(user)
        Notification.create_message_notification(other_user, user)
        
        return message


class MessageListSerializer(serializers.ModelSerializer):
    """List messages in a conversation (paginated)"""
    sender_alias = serializers.CharField(source='sender.profile.display_alias', read_only=True)
    sender_avatar = serializers.SerializerMethodField()

    class Meta:
        model = Message
        fields = (
            'id',
            'sender',
            'sender_alias',
            'sender_avatar',
            'content',
            'status',
            'created_at',
            'read_at',
        )
        read_only_fields = ('id', 'status', 'created_at', 'read_at')

    def get_sender_avatar(self, obj):
        """Get sender's avatar"""
        if hasattr(obj.sender, 'profile'):
            return obj.sender.profile.avatar_config
        return {}


class ConversationSerializer(serializers.Serializer):
    """Conversation/match for messaging view"""
    match_id = serializers.UUIDField()
    other_user_alias = serializers.CharField()
    other_user_avatar = serializers.JSONField()
    last_message_at = serializers.DateTimeField()
    unread_count = serializers.IntegerField()
    last_message_preview = serializers.CharField(required=False, allow_null=True)


class TypingIndicatorSerializer(serializers.ModelSerializer):
    """Typing indicator for real-time notification"""
    user_alias = serializers.CharField(source='user.profile.display_alias', read_only=True)

    class Meta:
        model = TypingIndicator
        fields = ('id', 'user', 'user_alias', 'started_at', 'expires_at')
        read_only_fields = ('id', 'started_at', 'expires_at')
