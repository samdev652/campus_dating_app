from rest_framework import viewsets, status, generics
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenRefreshView
from django.utils import timezone
import random
import string

from .models import User, VerificationOTP, UserBlock
from .serializers import (
    UserRegistrationSerializer,
    OTPVerificationSerializer,
    LoginSerializer,
    UserProfileMinimalSerializer,
    ModeChangeSerializer,
    UserBlockSerializer,
    UserBlockCreateSerializer,
)


class RegisterView(generics.CreateAPIView):
    """
    POST /api/v1/auth/register
    Register new user with institutional email (@kabarak.ac.ke).
    Triggers OTP email send.
    
    Expected payload:
    {
        "email": "user@kabarak.ac.ke",
        "password": "ValidPassword123!",
        "password_confirm": "ValidPassword123!"
    }
    """
    serializer_class = UserRegistrationSerializer
    permission_classes = [AllowAny]

    def create(self, request, *args, **kwargs):
        import logging
        logger = logging.getLogger(__name__)
        
        # Log the incoming request data (without password)
        safe_data = {k: v for k, v in request.data.items() if k != 'password' and k != 'password_confirm'}
        logger.debug(f"Registration request received. Data keys: {list(request.data.keys())}")
        
        try:
            serializer = self.get_serializer(data=request.data)
            if not serializer.is_valid():
                # Log validation errors
                logger.warning(f"Registration validation failed: {serializer.errors}")
                
                # Build user-friendly error message
                error_messages = []
                for field, errors in serializer.errors.items():
                    if isinstance(errors, list):
                        error_messages.append(f"{field}: {errors[0]}")
                    else:
                        error_messages.append(f"{field}: {errors}")
                
                return Response({
                    'detail': 'Registration validation failed',
                    'errors': serializer.errors,
                    'message': '; '.join(error_messages) if error_messages else 'Invalid input',
                }, status=status.HTTP_400_BAD_REQUEST)
            
            user = serializer.save()
            logger.info(f"User registered successfully: {user.id}")
            
            return Response({
                'detail': 'Registration successful. You can now log in.',
                'email': user.email,
            }, status=status.HTTP_201_CREATED)
        except Exception as e:
            logger.error(f"Registration error: {str(e)}", exc_info=True)
            return Response({
                'detail': 'Registration failed. Please try again.',
                'error': str(e)
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class VerifyOTPView(generics.GenericAPIView):
    """
    POST /api/v1/auth/verify-otp
    Verify email with OTP (15-minute expiry, max 5 attempts).
    Auto-creates a minimal profile with detected details.
    Returns JWT tokens on success.
    """
    serializer_class = OTPVerificationSerializer
    permission_classes = [AllowAny]

    def post(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        user = serializer.validated_data['user']
        otp_record = serializer.validated_data['otp_record']
        
        # Mark OTP as used
        otp_record.is_used = True
        otp_record.save()
        
        # Mark user as email verified
        user.is_email_verified = True
        user.save()
        
        # Auto-create a minimal profile if one doesn't exist
        if not hasattr(user, 'profile'):
            from apps.profiles.models import UserProfile
            import random
            import string
            
            # Generate a unique alias from email prefix + random chars
            email_prefix = user.email.split('@')[0].replace('.', '').replace('_', '')
            random_suffix = ''.join(random.choices(string.ascii_lowercase + string.digits, k=3))
            base_alias = f"{email_prefix[:10]}{random_suffix}"
            
            # Ensure uniqueness
            alias = base_alias
            counter = 1
            while UserProfile.objects.filter(display_alias=alias).exists():
                alias = f"{base_alias}{counter}"
                counter += 1
            
            # Create basic profile with detected info
            # Default faculty and year - user will update in onboarding
            profile = UserProfile.objects.create(
                user=user,
                display_alias=alias,
                faculty='science_tech',  # default
                year_range='1_2',  # default
                avatar_config={}  # empty, will be set in onboarding
            )
        
        # Generate JWT tokens
        refresh = RefreshToken.for_user(user)
        
        return Response({
            'detail': 'Email verified successfully. Please complete your profile in onboarding.',
            'access': str(refresh.access_token),
            'refresh': str(refresh),
            'user_id': str(user.id),
            'email_verified': True,
            'profile_created': True,
        }, status=status.HTTP_200_OK)


class LoginView(generics.GenericAPIView):
    """
    POST /api/v1/auth/login
    Login with email and password. Returns JWT tokens.
    
    Expected payload:
    {
        "email": "user@kabarak.ac.ke",
        "password": "YourPassword123!"
    }
    """
    serializer_class = LoginSerializer
    permission_classes = [AllowAny]

    def post(self, request, *args, **kwargs):
        import logging
        logger = logging.getLogger(__name__)
        
        logger.debug(f"Login attempt for email: {request.data.get('email', 'N/A')}")
        
        serializer = self.get_serializer(data=request.data)
        if not serializer.is_valid():
            logger.warning(f"Login validation failed: {serializer.errors}")
            
            # Build user-friendly error message
            error_messages = []
            for field, errors in serializer.errors.items():
                if isinstance(errors, list):
                    error_messages.append(f"{field}: {errors[0]}")
                else:
                    error_messages.append(f"{field}: {errors}")
            
            return Response({
                'detail': 'Login failed',
                'errors': serializer.errors,
                'message': '; '.join(error_messages) if error_messages else 'Invalid email or password',
            }, status=status.HTTP_400_BAD_REQUEST)
        
        user = serializer.validated_data['user']
        user.last_active = timezone.now()
        user.save(update_fields=['last_active'])
        logger.info(f"User logged in successfully: {user.id}")
        
        # Auto-create a minimal profile if one doesn't exist
        if not hasattr(user, 'profile'):
            from apps.profiles.models import UserProfile
            
            # Generate a unique alias from email prefix + random chars
            email_prefix = user.email.split('@')[0].replace('.', '').replace('_', '')
            random_suffix = ''.join(random.choices(string.ascii_lowercase + string.digits, k=3))
            base_alias = f"{email_prefix[:10]}{random_suffix}"
            
            # Ensure uniqueness
            alias = base_alias
            counter = 1
            while UserProfile.objects.filter(display_alias=alias).exists():
                alias = f"{base_alias}{counter}"
                counter += 1
            
            # Create basic profile with default info
            profile = UserProfile.objects.create(
                user=user,
                display_alias=alias,
                faculty='science_tech',  # default
                year_range='1_2',  # default
                avatar_config={}  # empty, will be set in onboarding
            )
            logger.info(f"Auto-created profile for user: {user.id}")
        
        refresh = RefreshToken.for_user(user)
        
        return Response({
            'detail': 'Login successful',
            'access': str(refresh.access_token),
            'refresh': str(refresh),
            'user_id': str(user.id),
            'has_profile': hasattr(user, 'profile'),
        }, status=status.HTTP_200_OK)


class UserMeView(generics.RetrieveUpdateAPIView):
    """
    GET /api/v1/users/me - Get current user info
    PATCH /api/v1/users/me - Update interaction mode or status
    """
    permission_classes = [IsAuthenticated]
    serializer_class = UserProfileMinimalSerializer

    def get_object(self):
        return self.request.user
    
    @action(detail=False, methods=['patch'], url_path='change-mode')
    def change_mode(self, request):
        """
        PATCH /api/v1/users/me/change-mode
        Change interaction mode (limited to once per 7 days).
        """
        serializer = ModeChangeSerializer(
            data=request.data,
            context={'request': request}
        )
        serializer.is_valid(raise_exception=True)
        
        user = request.user
        user.interaction_mode = serializer.validated_data['interaction_mode']
        user.last_mode_change = timezone.now()
        user.save()
        
        return Response({
            'detail': 'Interaction mode updated successfully.',
            'mode': user.interaction_mode,
            'next_change_available': (user.last_mode_change + timezone.timedelta(days=7)).isoformat(),
        })


class BlockListView(generics.ListCreateAPIView):
    """
    GET /api/v1/blocks - List blocked users
    POST /api/v1/blocks - Block a user
    """
    permission_classes = [IsAuthenticated]
    serializer_class = UserBlockSerializer

    def get_queryset(self):
        return UserBlock.objects.filter(blocker=self.request.user)
    
    def perform_create(self, serializer):
        serializer.save(blocker=self.request.user)
    
    def create(self, request, *args, **kwargs):
        serializer = UserBlockCreateSerializer(
            data=request.data,
            context={'request': request}
        )
        serializer.is_valid(raise_exception=True)
        block = serializer.save()
        
        return Response(
            UserBlockSerializer(block).data,
            status=status.HTTP_201_CREATED
        )


class UnblockView(generics.DestroyAPIView):
    """
    DELETE /api/v1/blocks/{user_id} - Unblock a user
    """
    permission_classes = [IsAuthenticated]
    
    def delete(self, request, *args, **kwargs):
        blocked_user_id = kwargs.get('user_id')
        try:
            block = UserBlock.objects.get(
                blocker=request.user,
                blocked_user_id=blocked_user_id
            )
            block.delete()
            return Response({
                'detail': 'User unblocked successfully.'
            }, status=status.HTTP_200_OK)
        except UserBlock.DoesNotExist:
            return Response({
                'detail': 'This user is not blocked.'
            }, status=status.HTTP_404_NOT_FOUND)


class ResendOTPView(generics.GenericAPIView):
    """
    POST /api/v1/auth/resend-otp
    Resend OTP email for unverified user.
    """
    permission_classes = [AllowAny]
    
    def post(self, request):
        email = request.data.get('email')
        
        try:
            user = User.objects.get(email=email, is_email_verified=False)
        except User.DoesNotExist:
            # Don't reveal if email exists for security
            return Response({
                'detail': 'If this email is registered, you will receive an OTP.'
            }, status=status.HTTP_200_OK)
        
        # Generate new OTP code
        import random
        import string
        otp_code = ''.join(random.choices(string.digits, k=6))
        
        # Create or update OTP record
        VerificationOTP.objects.update_or_create(
            user=user,
            defaults={
                'otp': otp_code,
                'is_used': False,
                'attempt_count': 0,
            }
        )
        
        # Send OTP email synchronously with error handling
        try:
            from django.core.mail import send_mail
            send_mail(
                'UniMatch Kenya - Email Verification',
                f'Your OTP is: {otp_code}\n\nExpires in 15 minutes.',
                'noreply@unmatchkenya.com',
                [user.email],
                fail_silently=False,
            )
        except Exception as e:
            pass
        
        return Response({
            'detail': 'OTP sent to your email. Check your inbox.'
        }, status=status.HTTP_200_OK)


class LogoutView(generics.GenericAPIView):
    """
    POST /api/v1/auth/logout
    Logout user (mostly for cleanup on frontend).
    In production, could implement token blacklisting.
    """
    permission_classes = [IsAuthenticated]
    
    def post(self, request):
        return Response({
            'detail': 'Logged out successfully.'
        }, status=status.HTTP_200_OK)
