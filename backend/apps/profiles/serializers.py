from rest_framework import serializers
from django.utils.text import slugify
from .models import UserProfile, Interest, ProfileInterest, INTERESTS_BY_CATEGORY


class InterestSerializer(serializers.ModelSerializer):
    """Curated interest from the platform's predefined list"""
    class Meta:
        model = Interest
        fields = ('id', 'name', 'category', 'slug')
        read_only_fields = ('id', 'slug')


class ProfileInterestSerializer(serializers.ModelSerializer):
    """User's selected interests"""
    interest_detail = InterestSerializer(source='interest', read_only=True)

    class Meta:
        model = ProfileInterest
        fields = ('id', 'interest', 'interest_detail', 'added_at')
        read_only_fields = ('id', 'added_at')


class AvatarConfigSerializer(serializers.Serializer):
    """
    Avatar builder configuration.
    Validated JSON config with customization options:
    - skin_tone (5+ options)
    - hair_style (10+ styles)
    - facial_features (8+ options)
    - accessories (12+ options)
    """
    skin_tone = serializers.CharField(required=True)
    hair_style = serializers.CharField(required=True)
    facial_features = serializers.JSONField(required=True)
    accessories = serializers.JSONField(required=False)

    def validate_skin_tone(self, value):
        valid_tones = [
            'light', 'light_medium', 'medium', 'medium_dark', 'dark',
            'very_dark', 'pale', 'warm_light', 'tan', 'deep'
        ]
        if value not in valid_tones:
            raise serializers.ValidationError('Invalid skin tone.')
        return value

    def validate_hair_style(self, value):
        valid_styles = [
            'short', 'medium', 'long', 'curly', 'wavy', 'straight',
            'afro', 'braids', 'bun', 'pixie', 'bob', 'dreadlocks'
        ]
        if value not in valid_styles:
            raise serializers.ValidationError('Invalid hair style.')
        return value

    def validate_facial_features(self, value):
        """Ensure facial features are valid"""
        required_keys = ['face_shape', 'eyes', 'nose', 'mouth']
        if not all(key in value for key in required_keys):
            raise serializers.ValidationError(
                'Facial features must include: face_shape, eyes, nose, mouth'
            )
        return value

    def validate_accessories(self, value):
        """Optional accessories for customization"""
        if value is None:
            return {}
        return value


class UserProfileSerializer(serializers.ModelSerializer):
    """
    Anonymous user profile. NO REAL IDENTITY EXPOSED.
    - Custom display alias (unique)
    - Custom avatar (SVG config, no photos)
    - Tagline, optional fun fact, campus spot, mood
    - Faculty & year range (vague for anonymity)
    - Curated interests
    - Profile completeness tracking
    """
    avatar_config = serializers.JSONField(read_only=True)
    interests = ProfileInterestSerializer(many=True, read_only=True)
    profile_completeness = serializers.IntegerField(read_only=True)
    needs_completion_banner = serializers.BooleanField(read_only=True)

    class Meta:
        model = UserProfile
        fields = (
            'id',
            'display_alias',
            'avatar_config',
            'avatar_version',
            'tagline',
            'fun_fact',
            'favorite_campus_spot',
            'current_mood',
            'faculty',
            'year_range',
            'interests',
            'profile_completeness',
            'needs_completion_banner',
            'created_at',
            'updated_at',
        )
        read_only_fields = (
            'id',
            'avatar_version',
            'profile_completeness',
            'needs_completion_banner',
            'created_at',
            'updated_at',
        )

    def validate_display_alias(self, value):
        """
        Validate alias: 3-20 chars, unique, no profanity.
        In production, integrate with profanity filter library.
        """
        if not value or len(value) < 3 or len(value) > 20:
            raise serializers.ValidationError('Alias must be 3-20 characters.')
        
        # Check uniqueness (excluding current user)
        # For update operations, use self.instance.user; for create, use request.user
        user = None
        if self.instance:
            # Update operation - exclude current user's profile
            user = self.instance.user
        else:
            # Create operation
            request = self.context.get('request')
            if request:
                user = request.user
            else:
                raise serializers.ValidationError('Cannot validate alias without user context.')
        
        # Check if this alias is already taken by someone else
        existing = UserProfile.objects.filter(display_alias=value).exclude(user=user)
        if existing.exists():
            raise serializers.ValidationError('This alias is already taken.')
        
        # Basic profanity check (integrate better-profanity in production)
        profanity_list = ['badword1', 'badword2']  # Placeholder
        if any(word in value.lower() for word in profanity_list):
            raise serializers.ValidationError('Alias contains inappropriate content.')
        
        return value

    def validate_tagline(self, value):
        """Validate tagline for profanity"""
        if not value:  # Allow empty/None for optional field
            return value
        if len(value) > 150:
            raise serializers.ValidationError('Tagline must be 150 characters or less.')
        # Profanity check would go here
        return value

    def validate(self, data):
        """Validate profile completeness"""
        # Avatar config is now read-only and managed separately via ProfileAvatarView
        return data

    def create(self, validated_data):
        """Create new user profile"""
        # Avatar config is not part of this serializer anymore (read-only)
        # It should be set when the profile is created in VerifyOTPView
        user = self.context['request'].user
        
        profile = UserProfile.objects.create(
            user=user,
            avatar_config={},  # Will be set later via ProfileAvatarView
            **validated_data
        )
        profile.calculate_completeness()
        return profile

    def update(self, instance, validated_data):
        """Update profile"""
        avatar_config = validated_data.pop('avatar_config', None)
        
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        
        if avatar_config:
            instance.avatar_config = avatar_config
            instance.avatar_version += 1
        
        instance.calculate_completeness()
        instance.save()
        return instance


class UserProfileDetailSerializer(UserProfileSerializer):
    """
    Detailed profile view for another user's profile in discovery.
    Shows public information only.
    """
    faculty_display = serializers.SerializerMethodField()
    year_range_display = serializers.SerializerMethodField()
    mood_display = serializers.SerializerMethodField()

    class Meta(UserProfileSerializer.Meta):
        fields = UserProfileSerializer.Meta.fields + (
            'faculty_display',
            'year_range_display',
            'mood_display',
        )

    def get_faculty_display(self, obj):
        """Display faculty vaguely: 'Someone from Science'"""
        FACULTY_LABELS = {
            'law': 'Law',
            'business': 'Business',
            'education': 'Education',
            'science_tech': 'Science and Technology',
            'music_arts': 'Music and Performing Arts',
            'humanities': 'Humanities',
            'engineering': 'Engineering',
        }
        return f"Someone from {FACULTY_LABELS.get(obj.faculty, 'Campus')}"

    def get_year_range_display(self, obj):
        """Year range labels"""
        YEAR_LABELS = {
            '1_2': '1st or 2nd year',
            '2_3': '2nd or 3rd year',
            '3_4': '3rd or 4th year',
            '4_5': '4th or 5th year',
        }
        return YEAR_LABELS.get(obj.year_range, 'Kabarak student')

    def get_mood_display(self, obj):
        """Get mood label"""
        if not obj.current_mood:
            return None
        MOOD_LABELS = {
            'chill': '😌 Chill',
            'adventurous': '🎬 Adventurous',
            'intellectual': '🧠 Intellectual',
            'artistic': '🎨 Artistic',
            'sporty': '⚽ Sporty',
            'social': '🎉 Social',
        }
        return MOOD_LABELS.get(obj.current_mood)


class ProfileCompletionBannerSerializer(serializers.Serializer):
    """Show profile completion status and suggestions"""
    completion_percentage = serializers.IntegerField()
    needs_banner = serializers.BooleanField()
    missing_fields = serializers.ListField(child=serializers.CharField())
    
    @staticmethod
    def get_missing_fields(profile):
        """List fields that need to be completed"""
        missing = []
        if not profile.display_alias:
            missing.append('display_alias')
        if not profile.tagline:
            missing.append('tagline')
        if not profile.avatar_config:
            missing.append('avatar_config')
        if not profile.faculty:
            missing.append('faculty')
        if not profile.year_range:
            missing.append('year_range')
        if profile.interests.count() < 3:
            missing.append('interests (minimum 3)')
        return missing
