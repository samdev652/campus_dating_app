from django.db import models
from django.utils import timezone
from apps.users.models import User
from datetime import datetime, timedelta
import uuid


class Swipe(models.Model):
    """
    Record every swipe action: like, pass, or super like.
    Used for exclusion in discovery feed and matching logic.
    """
    LIKE = 'like'
    PASS = 'pass'
    SUPER_LIKE = 'super_like'
    
    SWIPE_CHOICES = (
        (LIKE, 'Like'),
        (PASS, 'Pass'),
        (SUPER_LIKE, 'Super Like'),
    )

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    swiper = models.ForeignKey(User, on_delete=models.CASCADE, related_name='swipes_made')
    swiped = models.ForeignKey(User, on_delete=models.CASCADE, related_name='swipes_received')
    action = models.CharField(max_length=20, choices=SWIPE_CHOICES)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        unique_together = ('swiper', 'swiped')
        indexes = [
            models.Index(fields=['swiper', '-created_at']),
            models.Index(fields=['swiped', '-created_at']),
            models.Index(fields=['swiper', 'action']),
        ]

    def __str__(self):
        return f"Swipe({self.swiper.id}, {self.action}, {self.swiped.id})"


class SuperLike(models.Model):
    """
    Track super likes for daily limit enforcement (3/day per user).
    When received, recipient's profile shows at top of other person's feed.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    from_user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='super_likes_given')
    to_user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='super_likes_received')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('from_user', 'to_user')
        indexes = [
            models.Index(fields=['from_user', '-created_at']),
            models.Index(fields=['to_user', '-created_at']),
        ]

    def __str__(self):
        return f"SuperLike({self.from_user.id}, {self.to_user.id})"
    
    @classmethod
    def get_today_count(cls, user):
        """Get number of super likes sent today by this user"""
        today = timezone.now().date()
        return cls.objects.filter(
            from_user=user,
            created_at__date=today
        ).count()
    
    @classmethod
    def can_super_like(cls, user):
        """Check if user can send super like (max 3/day)"""
        return cls.get_today_count(user) < 3


class Match(models.Model):
    """
    A mutual match created when user A likes user B and user B has already liked user A.
    Both users immediately get real-time notification.
    Users can unmatch at any time (silent, no notification to other user).
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user1 = models.ForeignKey(User, on_delete=models.CASCADE, related_name='matches_as_user1')
    user2 = models.ForeignKey(User, on_delete=models.CASCADE, related_name='matches_as_user2')
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)
    is_active = models.BooleanField(default=True, db_index=True)
    
    # Track unread messages per user
    last_message_at = models.DateTimeField(null=True, blank=True)
    user1_read_until = models.DateTimeField(null=True, blank=True, default=None)
    user2_read_until = models.DateTimeField(null=True, blank=True, default=None)

    class Meta:
        unique_together = ('user1', 'user2')
        indexes = [
            models.Index(fields=['user1', '-created_at']),
            models.Index(fields=['user2', '-created_at']),
            models.Index(fields=['user1', '-updated_at']),
            models.Index(fields=['user2', '-updated_at']),
            models.Index(fields=['is_active']),
            models.Index(
                fields=['user1', 'is_active'],
                name='match_active_idx_user1'
            ),
            models.Index(
                fields=['user2', 'is_active'],
                name='match_active_idx_user2'
            ),
        ]

    def __str__(self):
        return f"Match({self.user1.id}, {self.user2.id})"
    
    def get_other_user(self, user):
        """Get the other user in this match"""
        if self.user1 == user:
            return self.user2
        elif self.user2 == user:
            return self.user1
        raise ValueError("User not in this match")
    
    def has_unread_messages(self, user):
        """Check if user has unread messages in this match"""
        if not self.last_message_at:
            return False
        
        if user == self.user1:
            read_until = self.user1_read_until
        else:
            read_until = self.user2_read_until
        
        if read_until is None:
            return True
        
        return self.last_message_at > read_until
    
    def mark_read(self, user):
        """Mark all messages as read by this user"""
        if user == self.user1:
            self.user1_read_until = timezone.now()
        elif user == self.user2:
            self.user2_read_until = timezone.now()
        self.save(update_fields=['user1_read_until', 'user2_read_until'])


class DiscoveryCache(models.Model):
    """
    Cache for discovery batches (Redis-backed in production).
    Stores pre-calculated discovery batch per user to avoid recalculation.
    TTL: 10 minutes per specification.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='discovery_cache')
    
    # Batch of top 20 profile IDs scored by algorithm
    batch_profile_ids = models.JSONField(default=list, help_text="List of profile IDs in ranked order")
    current_index = models.IntegerField(default=0, help_text="Current position in batch ")
    
    # Cache validity
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    expires_at = models.DateTimeField(help_text="Cache expiry time (10 min TTL)")

    class Meta:
        indexes = [
            models.Index(fields=['user', 'expires_at']),
        ]

    def __str__(self):
        return f"DiscoveryCache({self.user.id})"
    
    def is_expired(self):
        """Check if cache is still valid"""
        return timezone.now() >= self.expires_at
    
    def has_more_profiles(self):
        """Check if there are more profiles in current batch"""
        return self.current_index < len(self.batch_profile_ids)
