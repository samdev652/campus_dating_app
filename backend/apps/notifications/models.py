from django.db import models
from apps.users.models import User
from django.utils import timezone
import uuid


NOTIFICATION_TYPES = (
    ('match_created', 'New Match'),
    ('new_message', 'New Message'),
    ('super_like', 'Super Like Received'),
    ('profile_like', 'Profile Like'),
)


class Notification(models.Model):
    """
    Real-time notifications for matches, messages, super likes, etc.
    Delivered via WebSocket when user is online.
    Queued in database when offline, delivered on next session.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='notifications')
    type = models.CharField(max_length=30, choices=NOTIFICATION_TYPES)
    
    # Content displayed to user (uses other_user's alias, never real name)
    title = models.CharField(max_length=200)
    message = models.TextField(help_text="Message text, uses alias not real identity")
    
    # Relationship tracking
    from_user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='notifications_triggered',
        null=True,
        blank=True,
        help_text="User who triggered this notification (anonymous always)"
    )
    
    # Read status
    is_read = models.BooleanField(default=False)
    read_at = models.DateTimeField(null=True, blank=True)
    
    # Push notification (Web Push API)
    was_push_sent = models.BooleanField(default=False, help_text="Track if push notification was sent")
    
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['user', '-created_at']),
            models.Index(fields=['user', 'is_read']),
            models.Index(fields=['is_read', '-created_at']),
        ]

    def __str__(self):
        return f"Notification({self.user.id}, {self.type})"
    
    def mark_read(self):
        """Mark notification as read"""
        if not self.is_read:
            self.is_read = True
            self.read_at = timezone.now()
            self.save(update_fields=['is_read', 'read_at'])
    
    @classmethod
    def create_match_notification(cls, user, other_user):
        """Create a match notification"""
        return cls.objects.create(
            user=user,
            type='match_created',
            title='You have a new match!',
            message=f'{other_user.profile.display_alias} liked you back!',
            from_user=other_user,
        )
    
    @classmethod
    def create_super_like_notification(cls, user, from_user):
        """Create a super like notification"""
        return cls.objects.create(
            user=user,
            type='super_like',
            title='You received a super like!',
            message=f'Someone sent you a super like!',
            from_user=from_user,
        )
    
    @classmethod
    def create_message_notification(cls, user, from_user):
        """Create a message notification"""
        return cls.objects.create(
            user=user,
            type='new_message',
            title=f'New message from {from_user.profile.display_alias}',
            message='You have a new message. Tap to reply.',
            from_user=from_user,
        )


class PushSubscription(models.Model):
    """
    Web Push API subscription for push notifications.
    Allows sending notifications even when app is not open.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='push_subscription')
    
    # Push subscription details
    endpoint = models.URLField(max_length=1000, help_text="Push service endpoint")
    auth = models.CharField(max_length=100, help_text="Authentication key")
    p256dh = models.CharField(max_length=100, help_text="Encryption key")
    
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"PushSubscription({self.user.id})"
