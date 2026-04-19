from django.db import models
from apps.users.models import User, FACULTY_CHOICES, YEAR_RANGE_CHOICES, MOOD_CHOICES
import uuid
import json

# Curated interest list organized by category
INTEREST_CATEGORIES = (
    ('sports', 'Sports'),
    ('music', 'Music'),
    ('faith', 'Faith'),
    ('tech', 'Technology'),
    ('arts', 'Arts'),
    ('nature', 'Nature'),
    ('film', 'Film & TV'),
    ('books', 'Books'),
    ('food', 'Food'),
    ('fitness', 'Fitness'),
)

# Predefined interests for each category
INTERESTS_BY_CATEGORY = {
    'sports': ['Football', 'Basketball', 'Tennis', 'Volleyball', 'Athletics', 'Cricket', 'Golf', 'Badminton'],
    'music': ['Hip-Hop', 'Pop', 'Rock', 'Jazz', 'Reggae', 'Classical', 'Electronic', 'Gospel'],
    'faith': ['Christian', 'Muslim', 'Hindu', 'Buddhist', 'Jewish', 'Spiritual', 'Other'],
    'tech': ['Programming', 'Web Development', 'AI/ML', 'Cybersecurity', 'Gaming', 'Apps', 'Hardware'],
    'arts': ['Drawing', 'Painting', 'Photography', 'Sculpture', 'Dance', 'Theater', 'Writing'],
    'nature': ['Hiking', 'Camping', 'Gardening', 'Bird Watching', 'Travel', 'Beach', 'Mountains'],
    'film': ['Movies', 'TV Series', 'Anime', 'Documentaries', 'Stand-up Comedy', 'Podcasts'],
    'books': ['Fiction', 'Mystery', 'Science Fiction', 'Biography', 'Self-help', 'Poetry', 'Fantasy'],
    'food': ['Cooking', 'Baking', 'Trying New Cuisines', 'Coffee', 'Vegetarian', 'Foodie'],
    'fitness': ['Gym', 'Yoga', 'Running', 'Cycling', 'Swimming', 'CrossFit', 'Martial Arts'],
}


class UserProfile(models.Model):
    """
    Anonymous profile with NO real identity exposed.
    - Custom alias (unique, 3-20 chars, profanity-filtered)
    - Auto-generated avatar (no real photos ever)
    - Tagline (up to 150 chars)
    - Faculty (general: "Someone from Science")
    - Year (range: "1st or 2nd year" not exact)
    - Interests (from curated list)
    - Optional: fun fact, favorite campus spot, mood tag
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    
    # Anonymous identity - NEVER expose real name
    display_alias = models.CharField(
        max_length=20,
        unique=True,
        help_text="Custom nickname, 3-20 chars, profanity-filtered, unique across platform"
    )
    
    # Avatar system - SVG-based character customizer, not real photos
    avatar_config = models.JSONField(
        default=dict,
        help_text="Avatar customization: skin_tone, hair_style, facial_features, accessories"
    )
    avatar_version = models.IntegerField(default=1, help_text="Version tracking for avatar changes")
    
    # Profile content
    tagline = models.CharField(
        max_length=150,
        blank=True,
        help_text="Short self-description, up to 150 chars"
    )
    fun_fact = models.CharField(
        max_length=200,
        blank=True,
        help_text="Optional fun fact about the user"
    )
    favorite_campus_spot = models.CharField(
        max_length=200,
        blank=True,
        help_text="Optional favorite place on Kabarak campus"
    )
    current_mood = models.CharField(
        max_length=20,
        choices=MOOD_CHOICES,
        blank=True,
        help_text="Optional mood tag"
    )
    
    # Kabarak-specific (vague for anonymity)
    faculty = models.CharField(
        max_length=20,
        choices=FACULTY_CHOICES,
        help_text="Faculty - displayed vaguely as 'Someone from...'"
    )
    year_range = models.CharField(
        max_length=10,
        choices=YEAR_RANGE_CHOICES,
        help_text="Year range for anonymity, not exact year"
    )
    
    # Profile completeness tracking
    profile_completeness = models.IntegerField(
        default=0,
        help_text="Percentage of profile completion (70% required to avoid banner)"
    )
    
    # Activity
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        indexes = [
            models.Index(fields=['display_alias']),
            models.Index(fields=['profile_completeness', '-updated_at']),
        ]

    def __str__(self):
        return f"Profile: {self.display_alias}"
    
    def calculate_completeness(self):
        """
        Calculate profile completeness percentage.
        Required fields for 100%:
        - display_alias (required)
        - tagline (required)
        - avatar_config (required)
        - faculty (required)
        - year_range (required)
        - At least 3 interests (required)
        
        Optional fields (count toward completeness if present):
        - fun_fact
        - favorite_campus_spot
        - current_mood
        """
        required_fields = 5  # alias, tagline, avatar, faculty, year
        completed = 0
        
        if self.display_alias:
            completed += 1
        if self.tagline:
            completed += 1
        if self.avatar_config:
            completed += 1
        if self.faculty:
            completed += 1
        if self.year_range:
            completed += 1
        
        # At least 3 interests required
        interest_count = self.interests.count()
        if interest_count >= 3:
            completed += 1
        
        # Optional fields add 5% each
        optional_completed = 0
        if self.fun_fact:
            optional_completed += 1
        if self.favorite_campus_spot:
            optional_completed += 1
        if self.current_mood:
            optional_completed += 1
        
        # Calculate percentage: (required + optional) / (5 required fields + 3 optional fields) * 100
        total_fields = 8  # 5 required + 3 optional
        completeness = ((completed + optional_completed) / total_fields) * 100
        self.profile_completeness = int(completeness)
        return self.profile_completeness
    
    @property
    def needs_completion_banner(self):
        """Show banner if less than 70% complete"""
        return self.profile_completeness < 70
    
    @property
    def is_complete(self):
        """Profile complete if >= 70% and has required fields"""
        return (
            self.profile_completeness >= 70
            and self.display_alias
            and self.tagline
            and self.avatar_config
            and self.faculty
            and self.year_range
            and self.interests.count() >= 3
        )
    
    def save(self, *args, **kwargs):
        """Auto-calculate completeness on save"""
        self.calculate_completeness()
        super().save(*args, **kwargs)


class Interest(models.Model):
    """
    Curated interest from predefined list.
    Users select from these, not create custom ones.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    category = models.CharField(max_length=20, choices=INTEREST_CATEGORIES)
    name = models.CharField(max_length=100)
    slug = models.SlugField(unique=True)
    
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name_plural = 'Interests'
        unique_together = ('category', 'slug')
        indexes = [
            models.Index(fields=['category', 'slug']),
        ]

    def __str__(self):
        return f"{self.name} ({self.category})"


class ProfileInterest(models.Model):
    """
    Junction table linking a user profile to their selected interests.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    profile = models.ForeignKey(UserProfile, on_delete=models.CASCADE, related_name='interests')
    interest = models.ForeignKey(Interest, on_delete=models.CASCADE)
    added_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('profile', 'interest')
        indexes = [
            models.Index(fields=['profile', 'interest']),
        ]

    def __str__(self):
        return f"{self.profile.display_alias} -> {self.interest.name}"


class ProfilePhoto(models.Model):
    """
    User profile photos - limited to 2 per profile.
    Uses CloudStorage/S3 in production, local storage in development.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    profile = models.ForeignKey(UserProfile, on_delete=models.CASCADE, related_name='photos')
    photo = models.ImageField(upload_to='profile_photos/%Y/%m/%d/')
    display_order = models.IntegerField(default=0, help_text="Display order (0 = primary, 1 = secondary)")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['display_order', 'created_at']
        indexes = [
            models.Index(fields=['profile', 'display_order']),
        ]

    def __str__(self):
        return f"Photo for {self.profile.display_alias} (order: {self.display_order})"
