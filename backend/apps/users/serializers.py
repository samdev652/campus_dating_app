from rest_framework import serializers
from django.contrib.auth.hashers import make_password
from django.utils import timezone
from rest_framework_simplejwt.tokens import RefreshToken
import random
import string
import logging
from .models import User, VerificationOTP, UserBlock

logger = logging.getLogger(__name__)


class UserRegistrationSerializer(serializers.ModelSerializer):
    """
    Register new user with institutional email (@kabarak.ac.ke).
    Email is used ONLY for verification, never exposed in API responses.
    """
    password = serializers.CharField(write_only=True, required=True, min_length=8)
    password_confirm = serializers.CharField(write_only=True, required=True)
    email = serializers.EmailField()

    class Meta:
        model = User
        fields = ('email', 'password', 'password_confirm')

    def validate_email(self, value):
        """Validate email is @kabarak.ac.ke"""
        if not value.lower().endswith('@kabarak.ac.ke'):
            raise serializers.ValidationError(
                'Only Kabarak University institutional emails (@kabarak.ac.ke) are allowed.'
            )
        if User.objects.filter(email=value.lower()).exists():
            raise serializers.ValidationError('This email is already registered.')
        return value.lower()

    def validate(self, data):
        if data['password'] != data.pop('password_confirm'):
            raise serializers.ValidationError({'password': 'Passwords do not match.'})
        if len(data['password']) < 8:
            raise serializers.ValidationError({'password': 'Password must be at least 8 characters.'})
        return data

    def create(self, validated_data):
        """
        Create user with auto-verified email.
        Real identity (name) is never required or stored.
        """
        try:
            # Create user with email auto-verified
            logger.info(f"Creating user with email: {validated_data['email']}")
            user = User.objects.create_user(
                email=validated_data['email'],
                username=validated_data['email'],
                password=validated_data['password'],
                is_verified=False,
                is_email_verified=True,  # Auto-verify email on registration
            )
            logger.info(f"User created successfully: {user.id}")
        except Exception as e:
            error_msg = f"User creation failed: {str(e)} ({type(e).__name__})"
            logger.error(error_msg, exc_info=True)
            raise serializers.ValidationError(error_msg)
        
        return user


class OTPVerificationSerializer(serializers.Serializer):
    """Verify OTP from email. 15-minute expiry, max 5 attempts."""
    email = serializers.EmailField()
    otp = serializers.CharField(max_length=6, min_length=6)

    def validate(self, data):
        try:
            user = User.objects.get(email=data['email'])
        except User.DoesNotExist:
            raise serializers.ValidationError({'email': 'Email not found.'})

        try:
            otp_record = VerificationOTP.objects.get(user=user)
        except VerificationOTP.DoesNotExist:
            raise serializers.ValidationError({'otp': 'No OTP found for this email. Request a new one.'})

        # Check if OTP is expired
        if otp_record.is_expired:
            raise serializers.ValidationError({'otp': 'OTP has expired. Request a new one.'})

        # Check attempt limit
        if otp_record.attempt_count >= 5:
            raise serializers.ValidationError({'otp': 'Too many failed attempts. Request a new OTP.'})

        # Check OTP value
        if otp_record.otp != data['otp']:
            otp_record.attempt_count += 1
            otp_record.save(update_fields=['attempt_count'])
            raise serializers.ValidationError({'otp': 'Invalid OTP.'})

        # Check if already used
        if otp_record.is_used:
            raise serializers.ValidationError({'otp': 'OTP already used.'})

        data['user'] = user
        data['otp_record'] = otp_record
        return data


class LoginSerializer(serializers.Serializer):
    """
    Login with email and password. Returns JWT tokens.
    
    Expected payload:
    {
        "email": "user@kabarak.ac.ke",
        "password": "password123"
    }
    """
    email = serializers.EmailField(required=True, error_messages={
        'required': 'Email is required',
        'invalid': 'Please enter a valid email address'
    })
    password = serializers.CharField(write_only=True, required=True, error_messages={
        'required': 'Password is required',
        'blank': 'Password cannot be blank'
    })

    def validate(self, data):
        from django.contrib.auth import authenticate
        import logging
        
        logger = logging.getLogger(__name__)
        logger.debug(f"Validating login for email: {data.get('email')}")
        
        email = data.get('email', '').lower()
        password = data.get('password', '')
        
        # Try to authenticate using email (User model uses email as USERNAME_FIELD)
        user = authenticate(username=email, password=password)
        
        if not user:
            logger.warning(f"Login failed - invalid credentials for email: {email}")
            raise serializers.ValidationError(
                'Invalid email or password. Please try again.'
            )
        
        # Check if account is suspended
        if user.is_suspended:
            logger.warning(f"Login blocked - account suspended for user: {user.id}")
            raise serializers.ValidationError(
                'Your account has been suspended. Please contact support.'
            )
        
        # Check if account is banned
        if user.is_banned:
            logger.warning(f"Login blocked - account banned for user: {user.id}")
            raise serializers.ValidationError(
                'Your account has been permanently banned.'
            )
        
        logger.info(f"Login validation passed for user: {user.id}")
        data['user'] = user
        return data
        data['user'] = user
        return data


class UserProfileMinimalSerializer(serializers.Serializer):
    """
    Minimal user info for API responses.
    Only shows alias and avatar, NEVER real identity.
    """
    id = serializers.UUIDField(read_only=True)
    profile_alias = serializers.SerializerMethodField()
    profile_avatar_config = serializers.SerializerMethodField()

    def get_profile_alias(self, obj):
        """Get the user's profile alias (anonymous)"""
        if hasattr(obj, 'profile'):
            return obj.profile.display_alias
        return None

    def get_profile_avatar_config(self, obj):
        """Get the user's avatar config"""
        if hasattr(obj, 'profile'):
            return obj.profile.avatar_config
        return None


class UserPublicSerializer(serializers.Serializer):
    """
    Public user info for other users to see.
    Only shows: id, alias, avatar, mode.
    NEVER shows: real name, email, personal details.
    """
    id = serializers.UUIDField(read_only=True)
    interaction_mode = serializers.CharField(read_only=True)


class ModeChangeSerializer(serializers.Serializer):
    """
    Change interaction mode. Limited to once every 7 days.
    """
    interaction_mode = serializers.ChoiceField(
        choices=['campus_vibes', 'relationship', 'friendship']
    )

    def validate_interaction_mode(self, value):
        user = self.context.get('request').user
        if not user.can_change_mode():
            raise serializers.ValidationError(
                'You can only change your interaction mode once every 7 days. '
                'Try again later.'
            )
        return value


class UserBlockSerializer(serializers.ModelSerializer):
    """Create or retrieve blocks"""
    blocked_user_alias = serializers.CharField(
        source='blocked_user.profile.display_alias',
        read_only=True
    )

    class Meta:
        model = UserBlock
        fields = ('id', 'blocked_user', 'blocked_user_alias', 'created_at')
        read_only_fields = ('created_at',)


class UserBlockCreateSerializer(serializers.ModelSerializer):
    """Create a block"""
    class Meta:
        model = UserBlock
        fields = ('blocked_user',)

    def validate(self, data):
        user = self.context['request'].user
        blocked_user = data['blocked_user']
        
        if user == blocked_user:
            raise serializers.ValidationError('You cannot block yourself.')
        
        if UserBlock.objects.filter(blocker=user, blocked_user=blocked_user).exists():
            raise serializers.ValidationError('You already have this user blocked.')
        
        return data

    def create(self, validated_data):
        user = self.context['request'].user
        return UserBlock.objects.create(
            blocker=user,
            blocked_user=validated_data['blocked_user']
        )
