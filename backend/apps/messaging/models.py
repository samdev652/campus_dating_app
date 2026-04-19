from django.db import models
from apps.users.models import User
from apps.matching.models import Match
from django.utils import timezone
import uuid


class Message(models.Model):
    """
    Message in a match conversation.
    - Content filtered (profanity, harassment)
    - Read receipts tracked
    - Anti-spam: no external links in first 10 messages
    - Rate limited: 30 messages/min per user
    """
    
    PENDING = 'pending'
    DELIVERED = 'delivered'
    READ = 'read'
    
    STATUS_CHOICES = (
        (PENDING, 'Pending'),
        (DELIVERED, 'Delivered'),
        (READ, 'Read'),
    )

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    match = models.ForeignKey(Match, on_delete=models.CASCADE, related_name='messages')
    sender = models.ForeignKey(User, on_delete=models.CASCADE, related_name='messages_sent')
    
    content = models.TextField(max_length=5000, help_text="Message content (filtered for profanity/harassment)")
    
    # Delivery tracking
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default=PENDING)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    delivered_at = models.DateTimeField(null=True, blank=True)
    read_at = models.DateTimeField(null=True, blank=True)
    
    # Content validation
    is_flagged = models.BooleanField(default=False, help_text="Flagged for moderation")

    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['match', '-created_at']),
            models.Index(fields=['sender', '-created_at']),
            models.Index(fields=['status', '-created_at']),
        ]

    def __str__(self):
        return f"Message({self.match.id}, {self.sender.id})"
    
    def mark_delivered(self):
        """Mark message as delivered"""
        if self.status == self.PENDING:
            self.status = self.DELIVERED
            self.delivered_at = timezone.now()
            self.save(update_fields=['status', 'delivered_at'])
    
    def mark_read(self):
        """Mark message as read"""
        if self.status in [self.PENDING, self.DELIVERED]:
            self.status = self.READ
            self.read_at = timezone.now()
            self.save(update_fields=['status', 'read_at'])
    
    def get_message_count_in_conversation(self):
        """Get message count from sender in this conversation (for link restriction)"""
        return Message.objects.filter(
            match=self.match,
            sender=self.sender
        ).count()


class TypingIndicator(models.Model):
    """
    Temporary model to track who's currently typing in a conversation.
    In production, this would be handled by Redis and WebSocket events.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    match = models.ForeignKey(Match, on_delete=models.CASCADE, related_name='typing_indicators')
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    started_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField(help_text="Typing indicator expires after 5 seconds")

    class Meta:
        unique_together = ('match', 'user')
        indexes = [
            models.Index(fields=['match', 'expires_at']),
        ]

    def __str__(self):
        return f"Typing({self.match.id}, {self.user.id})"
    
    def is_active(self):
        """Check if typing indicator is still active"""
        return timezone.now() < self.expires_at
