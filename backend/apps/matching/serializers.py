from rest_framework import serializers
from .models import Swipe, Match, SuperLike, DiscoveryCache
from apps.profiles.serializers import UserProfileDetailSerializer
from apps.profiles.models import UserProfile


class SwipeSerializer(serializers.ModelSerializer):
    """Record a swipe action (like, pass, or super like)"""
    action = serializers.ChoiceField(choices=['like', 'pass', 'super_like'])

    class Meta:
        model = Swipe
        fields = ('id', 'swiped', 'action', 'created_at')
        read_only_fields = ('id', 'created_at')

    def validate(self, data):
        """Ensure swiper isn't swiping themselves"""
        user = self.context['request'].user
        if data['swiped'] == user:
            raise serializers.ValidationError('You cannot swipe on yourself.')
        
        # Check if already swiped
        if Swipe.objects.filter(swiper=user, swiped=data['swiped']).exists():
            raise serializers.ValidationError('You already swiped on this profile.')
        
        return data

    def create(self, validated_data):
        """Create swipe record"""
        user = self.context['request'].user
        swipe = Swipe.objects.create(
            swiper=user,
            swiped=validated_data['swiped'],
            action=validated_data['action']
        )
        
        # Check if super like (limited to 3/day)
        if validated_data['action'] == 'super_like':
            if not SuperLike.can_super_like(user):
                raise serializers.ValidationError('You have reached your daily super like limit (3).')
            SuperLike.objects.create(from_user=user, to_user=validated_data['swiped'])
        
        # Check for mutual like (create match)
        if validated_data['action'] == 'like':
            mutual_swipe = Swipe.objects.filter(
                swiper=validated_data['swiped'],
                swiped=user,
                action='like'
            ).first()
            
            if mutual_swipe:
                # Create match
                match, _ = Match.objects.get_or_create(
                    user1=user,
                    user2=validated_data['swiped']
                )
                match.is_active = True
                match.save()
                
                # Send notification to both users
                from apps.notifications.models import Notification
                Notification.create_match_notification(user, validated_data['swiped'])
                Notification.create_match_notification(validated_data['swiped'], user)
        
        return swipe


class DiscoveryProfileSerializer(serializers.Serializer):
    """
    Profile card for discovery feed.
    Shows anonymous information only.
    """
    id = serializers.UUIDField()
    display_alias = serializers.CharField()
    avatar_config = serializers.JSONField()
    tagline = serializers.CharField()
    faculty = serializers.CharField()
    year_range = serializers.CharField()
    interests = serializers.SerializerMethodField()
    current_mood = serializers.CharField(required=False, allow_blank=True)

    def get_interests(self, obj):
        """Get top 3 interests"""
        interests = obj.profile.interests.all()[:3]
        return [i.interest.name for i in interests]


class DiscoveryBatchSerializer(serializers.Serializer):
    """Discovery feed batch (20 profiles)"""
    profiles = DiscoveryProfileSerializer(many=True)
    has_more = serializers.BooleanField()
    total_count = serializers.IntegerField()


class MatchSerializer(serializers.ModelSerializer):
    """Match/conversation for matches screen"""
    other_user_alias = serializers.SerializerMethodField()
    other_user_avatar = serializers.SerializerMethodField()
    last_message_preview = serializers.SerializerMethodField()
    unread_count = serializers.SerializerMethodField()
    created_at_formatted = serializers.SerializerMethodField()
    user1 = serializers.SerializerMethodField()
    user2 = serializers.SerializerMethodField()

    class Meta:
        model = Match
        fields = (
            'id',
            'user1',
            'user2',
            'other_user_alias',
            'other_user_avatar',
            'last_message_preview',
            'unread_count',
            'created_at',
            'created_at_formatted',
        )
        read_only_fields = ('id', 'created_at')

    def get_user1(self, obj):
        """Get user1 with full profile details"""
        from apps.profiles.serializers import UserProfileSerializer
        return {
            'id': str(obj.user1.id),
            'email': obj.user1.email,
            'profile': UserProfileSerializer(obj.user1.profile, context=self.context).data if hasattr(obj.user1, 'profile') else None,
        }

    def get_user2(self, obj):
        """Get user2 with full profile details"""
        from apps.profiles.serializers import UserProfileSerializer
        return {
            'id': str(obj.user2.id),
            'email': obj.user2.email,
            'profile': UserProfileSerializer(obj.user2.profile, context=self.context).data if hasattr(obj.user2, 'profile') else None,
        }

    def get_other_user_alias(self, obj):
        """Get the other user's alias"""
        user = self.context['request'].user
        other_user = obj.get_other_user(user)
        return other_user.profile.display_alias if hasattr(other_user, 'profile') else 'User'

    def get_other_user_avatar(self, obj):
        """Get the other user's avatar config"""
        user = self.context['request'].user
        other_user = obj.get_other_user(user)
        return other_user.profile.avatar_config if hasattr(other_user, 'profile') else {}

    def get_last_message_preview(self, obj):
        """Get preview of last message"""
        message = obj.messages.first()
        if message:
            preview = message.content[:50] + ('...' if len(message.content) > 50 else '')
            return preview
        return None

    def get_unread_count(self, obj):
        """Get unread message count for current user"""
        user = self.context['request'].user
        if obj.has_unread_messages(user):
            # In production, cache this or count properly
            return obj.messages.filter(status__in=['pending', 'delivered']).count()
        return 0

    def get_created_at_formatted(self, obj):
        """Format creation date"""
        return obj.created_at.isoformat()


class MatchDetailSerializer(MatchSerializer):
    """Detailed match view with other user's profile"""
    other_user_profile = serializers.SerializerMethodField()

    class Meta(MatchSerializer.Meta):
        fields = MatchSerializer.Meta.fields + ('other_user_profile',)

    def get_other_user_profile(self, obj):
        """Get full detail of other user's profile"""
        user = self.context['request'].user
        other_user = obj.get_other_user(user)
        if hasattr(other_user, 'profile'):
            return UserProfileDetailSerializer(
                other_user.profile,
                context=self.context
            ).data
        return None
