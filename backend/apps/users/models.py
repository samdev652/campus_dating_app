from django.db import models
from django.contrib.auth.models import AbstractUser
from django.utils import timezone
from datetime import timedelta
import uuid

# Kabarak University faculties as per specification
FACULTY_CHOICES = (
    ('law', 'Law'),
    ('business', 'Business'),
    ('education', 'Education'),
    ('science_tech', 'Science and Technology'),
    ('music_arts', 'Music and Performing Arts'),
    ('humanities', 'Humanities'),
    ('engineering', 'Engineering'),
)

# Year of study ranges (vague for anonymity)
YEAR_RANGE_CHOICES = (
    ('1_2', '1st or 2nd year'),
    ('2_3', '2nd or 3rd year'),
    ('3_4', '3rd or 4th year'),
    ('4_5', '4th or 5th year'),
)

# Three interaction modes as per specification
INTERACTION_MODE_CHOICES = (
    ('campus_vibes', 'Campus Vibes'),
    ('relationship', 'Relationship'),
    ('friendship', 'Friendship'),
)

# Mood tags
MOOD_CHOICES = (
    ('chill', 'Chill'),
    ('adventurous', 'Adventurous'),
    ('intellectual', 'Intellectual'),
    ('artistic', 'Artistic'),
    ('sporty', 'Sporty'),
    ('social', 'Social'),
)


class User(AbstractUser):
    """
    Anonymous user model for UniMatch Kenya.
    Real identity (name, personal details) is NEVER exposed to other users.
    Email is used ONLY for verification and account recovery, never displayed.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    email = models.EmailField(unique=True, db_index=True)
    is_verified = models.BooleanField(default=False)
    is_email_verified = models.BooleanField(default=False)
    
    # Use email as the USERNAME_FIELD for authentication
    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = []  # No additional fields required for superuser creation
    
    # Anonymity: We still use Django's auth but never expose these publicly
    # first_name, last_name, username are inherited from AbstractUser
    # They are only used internally and never exposed via API/Frontend
    
    # Interaction mode selection
    interaction_mode = models.CharField(
        max_length=20,
        choices=INTERACTION_MODE_CHOICES,
        null=True,
        blank=True,
        help_text="Campus Vibes, Relationship, or Friendship"
    )
    last_mode_change = models.DateTimeField(null=True, blank=True, help_text="Last time mode was changed (7-day limit)")
    
    # Activity tracking
    last_active = models.DateTimeField(auto_now=True, db_index=True)
    is_active_user = models.BooleanField(default=True)
    is_suspended = models.BooleanField(default=False, help_text="Account suspended due to 3+ confirmed reports")
    is_banned = models.BooleanField(default=False, help_text="Permanently banned account")
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-last_active']
        indexes = [
            models.Index(fields=['interaction_mode', '-last_active']),
            models.Index(fields=['is_verified', 'is_active_user']),
            models.Index(fields=['-last_active']),
        ]

    def __str__(self):
        # Never return real name in logs - use email hash
        return f"User({self.id})"
    
    def can_change_mode(self):
        """Check if user can change interaction mode (7-day limit)"""
        if self.last_mode_change is None:
            return True
        return timezone.now() >= self.last_mode_change + timedelta(days=7)


class VerificationOTP(models.Model):
    """OTP for email verification - 15 minute expiry"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='verification_otp')
    otp = models.CharField(max_length=6)
    created_at = models.DateTimeField(auto_now_add=True)
    is_used = models.BooleanField(default=False)
    
    # OTP attempt tracking (5 per hour limit)
    attempt_count = models.IntegerField(default=0, help_text="Failed OTP attempts")

    class Meta:
        verbose_name = 'Verification OTP'
        verbose_name_plural = 'Verification OTPs'
        indexes = [
            models.Index(fields=['user', 'is_used']),
        ]

    def __str__(self):
        return f"OTP for {self.user.id}"
    
    @property
    def is_expired(self):
        """OTP expires after 15 minutes"""
        return timezone.now() >= self.created_at + timedelta(minutes=15)
    
    def is_valid(self):
        """Check if OTP is still valid and can be used"""
        return not self.is_expired and not self.is_used and self.attempt_count < 5


class UserBlock(models.Model):
    """Block relationship - blocker never sees blocked_user in discovery"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    blocker = models.ForeignKey(User, on_delete=models.CASCADE, related_name='blocks')
    blocked_user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='blocked_by')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('blocker', 'blocked_user')
        verbose_name = 'User Block'
        verbose_name_plural = 'User Blocks'
        indexes = [
            models.Index(fields=['blocker', 'blocked_user']),
        ]

    def __str__(self):
        return f"Block({self.blocker.id}, {self.blocked_user.id})"
