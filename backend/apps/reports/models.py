from django.db import models
from apps.users.models import User
from django.utils import timezone
from django.db.models import Q
import uuid

# Report reasons per specification
REPORT_REASONS = (
    ('inappropriate_content', 'Inappropriate Content'),
    ('harassment', 'Harassment'),
    ('hate_speech', 'Hate Speech'),
    ('spam', 'Spam'),
    ('suspicious_behavior', 'Suspicious Behavior'),
)

# Report resolution status
REPORT_STATUS = (
    ('pending', 'Pending Review'),
    ('under_review', 'Under Review'),
    ('confirmed', 'Confirmed Violation'),
    ('dismissed', 'Dismissed'),
)


class Report(models.Model):
    """
    Report a user or message for violating platform rules.
    After 3 confirmed reports, account is auto-suspended and flagged for manual review.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    reporter = models.ForeignKey(User, on_delete=models.CASCADE, related_name='reports_made')
    reported_user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='reports_received')
    reason = models.CharField(max_length=50, choices=REPORT_REASONS)
    description = models.TextField(blank=True, null=True, max_length=1000)
    status = models.CharField(max_length=20, choices=REPORT_STATUS, default='pending')
    
    # Admin review
    reviewed_by = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='reports_reviewed',
        limit_choices_to={'is_staff': True}
    )
    review_notes = models.TextField(blank=True, null=True)
    
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    reviewed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        unique_together = ('reporter', 'reported_user')
        indexes = [
            models.Index(fields=['reported_user', 'status']),
            models.Index(fields=['-created_at']),
            models.Index(fields=['status', '-created_at']),
        ]

    def __str__(self):
        return f"Report({self.reported_user.id}, {self.reason})"
    
    @classmethod
    def get_confirmed_count(cls, user):
        """Get count of confirmed reports against a user"""
        return cls.objects.filter(
            reported_user=user,
            status='confirmed'
        ).count()
    
    @classmethod
    def check_auto_suspend(cls, user):
        """
        Check if user should be auto-suspended.
        Auto-suspend if 3 confirmed reports exist.
        """
        confirmed_count = cls.get_confirmed_count(user)
        if confirmed_count >= 3 and not user.is_suspended:
            user.is_suspended = True
            user.save(update_fields=['is_suspended'])
            return True
        return False
    
    def mark_reviewed(self, reviewer, is_confirmed, notes=''):
        """Mark report as reviewed by staff"""
        self.reviewed_by = reviewer
        self.reviewed_at = timezone.now()
        self.review_notes = notes
        self.status = 'confirmed' if is_confirmed else 'dismissed'
        self.save(update_fields=['reviewed_by', 'reviewed_at', 'review_notes', 'status'])
        
        # Check if user should be suspended
        if is_confirmed:
            self.check_auto_suspend(self.reported_user)


class MessageReport(models.Model):
    """
    Report a specific message for violating platform rules.
    Flagged messages can be reviewed by moderators.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    # Message reference
    from apps.messaging.models import Message
    message = models.ForeignKey(Message, on_delete=models.CASCADE, related_name='reports')
    
    # Report metadata
    reporter = models.ForeignKey(User, on_delete=models.CASCADE, related_name='message_reports_made')
    reason = models.CharField(max_length=50, choices=REPORT_REASONS)
    description = models.TextField(blank=True, null=True, max_length=1000)
    
    status = models.CharField(max_length=20, choices=REPORT_STATUS, default='pending')
    
    # Admin review
    reviewed_by = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='message_reports_reviewed',
        limit_choices_to={'is_staff': True}
    )
    review_notes = models.TextField(blank=True, null=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    reviewed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        unique_together = ('reporter', 'message')
        indexes = [
            models.Index(fields=['message', 'status']),
            models.Index(fields=['-created_at']),
            models.Index(fields=['status', '-created_at']),
        ]

    def __str__(self):
        return f"MessageReport({self.message.id}, {self.reason})"
    
    def mark_reviewed(self, reviewer, is_confirmed, notes=''):
        """Mark message report as reviewed"""
        self.reviewed_by = reviewer
        self.reviewed_at = timezone.now()
        self.review_notes = notes
        self.status = 'confirmed' if is_confirmed else 'dismissed'
        self.message.is_flagged = is_confirmed
        self.message.save(update_fields=['is_flagged'])
        self.save(update_fields=['reviewed_by', 'reviewed_at', 'review_notes', 'status'])
