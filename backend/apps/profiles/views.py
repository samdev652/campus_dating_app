from rest_framework import viewsets, generics, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
import logging

logger = logging.getLogger(__name__)

from .models import UserProfile, Interest, ProfileInterest, ProfilePhoto
from .serializers import (
    UserProfileSerializer,
    UserProfileDetailSerializer,
    InterestSerializer,
    AvatarConfigSerializer,
    ProfileCompletionBannerSerializer,
)


class ProfileMeView(generics.RetrieveUpdateAPIView):
    """
    GET /api/v1/profiles/me/ - Get current user's profile
    PATCH /api/v1/profiles/me/ - Update profile
    """
    permission_classes = [IsAuthenticated]
    serializer_class = UserProfileSerializer
    
    def get_object(self):
        try:
            return self.request.user.profile
        except UserProfile.DoesNotExist:
            return None
    
    def get(self, request, *args, **kwargs):
        obj = self.get_object()
        if obj is None:
            return Response(
                {'detail': 'Profile not found. Create one during onboarding.'},
                status=status.HTTP_404_NOT_FOUND
            )
        serializer = self.get_serializer(obj)
        return Response(serializer.data)
    
    def patch(self, request, *args, **kwargs):
        obj = self.get_object()
        if obj is None:
            # Try to create a new profile if it doesn't exist
            from .models import UserProfile
            try:
                obj = UserProfile.objects.create(
                    user=request.user,
                    display_alias=f"user_{request.user.id.hex[:8]}",
                    faculty='science_tech',
                    year_range='1_2',
                    avatar_config={}
                )
            except Exception as e:
                logger.error(f"Failed to create profile: {str(e)}")
                return Response(
                    {'detail': f'Could not create profile: {str(e)}'},
                    status=status.HTTP_500_INTERNAL_SERVER_ERROR
                )
        
        logger.info(f"Updating profile for user {request.user.id} with data: {request.data}")
        
        # Ensure serializer gets request context for validation
        serializer = self.get_serializer(obj, data=request.data, partial=True, context={'request': request})
        if not serializer.is_valid():
            # Log detailed error information for debugging
            logger.error(f"Profile serializer validation errors: {serializer.errors}")
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
        logger.info(f"Profile updated successfully for user {request.user.id}")
        serializer.save()
        return Response(serializer.data, status=status.HTTP_200_OK)


class ProfileCompletenessView(generics.RetrieveAPIView):
    """
    GET /api/v1/profiles/me/completeness/ - Get profile completion status
    """
    permission_classes = [IsAuthenticated]
    
    def retrieve(self, request, *args, **kwargs):
        try:
            profile = request.user.profile
        except UserProfile.DoesNotExist:
            return Response(
                {'detail': 'Profile not found.'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        missing_fields = ProfileCompletionBannerSerializer.get_missing_fields(profile)
        
        return Response({
            'completion_percentage': profile.profile_completeness,
            'needs_banner': profile.needs_completion_banner,
            'missing_fields': missing_fields,
        })
    
    def get(self, request, *args, **kwargs):
        return self.retrieve(request, *args, **kwargs)


class ProfileAvatarView(generics.UpdateAPIView):
    """
    POST /api/v1/profiles/me/avatar/ - Update avatar config
    """
    permission_classes = [IsAuthenticated]
    
    def post(self, request, *args, **kwargs):
        try:
            profile = request.user.profile
        except UserProfile.DoesNotExist:
            return Response(
                {'detail': 'Profile not found.'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        serializer = AvatarConfigSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        profile.avatar_config = serializer.validated_data
        profile.avatar_version += 1
        profile.calculate_completeness()
        profile.save()
        
        return Response({
            'avatar_config': profile.avatar_config,
            'avatar_version': profile.avatar_version,
            'profile_completeness': profile.profile_completeness,
        })


class ProfilePhotoView(generics.CreateAPIView):
    """
    POST /api/v1/profiles/me/photos/ - Upload a profile photo
    User can upload up to 2 photos. Returns a 400 if limit is exceeded.
    """
    permission_classes = [IsAuthenticated]

    def post(self, request, *args, **kwargs):
        try:
            profile = request.user.profile
        except UserProfile.DoesNotExist:
            return Response(
                {'detail': 'Profile not found.'},
                status=status.HTTP_404_NOT_FOUND
            )

        # Check if user already has 2 photos
        existing_photos = profile.photos.count()
        if existing_photos >= 2:
            return Response(
                {'detail': 'Maximum 2 photos allowed per profile.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Get the uploaded file
        if 'photo' not in request.FILES:
            return Response(
                {'detail': 'No photo file provided.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        photo_file = request.FILES['photo']

        # Validate file size (5MB max)
        if photo_file.size > 5 * 1024 * 1024:
            return Response(
                {'detail': 'Photo must be smaller than 5MB.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Validate file type
        if not photo_file.content_type.startswith('image/'):
            return Response(
                {'detail': 'File must be an image.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            # Create photo with display_order
            photo = ProfilePhoto.objects.create(
                profile=profile,
                photo=photo_file,
                display_order=existing_photos  # 0, then 1
            )

            profile.calculate_completeness()
            profile.save()

            return Response({
                'id': str(photo.id),
                'photo_url': photo.photo.url if photo.photo else None,
                'display_order': photo.display_order,
                'profile_completeness': profile.profile_completeness,
                'message': 'Photo uploaded successfully.'
            }, status=status.HTTP_201_CREATED)

        except Exception as e:
            return Response(
                {'detail': f'Failed to upload photo: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


class UserProfileViewSet(viewsets.ViewSet):
    """
    Profile management for anonymous user data:
    - Custom display alias (unique, profanity-filtered)
    - Avatar configuration (SVG-based, no photos)
    - Tagline, fun fact, campus spot, mood
    - Faculty, year range, interests
    - Profile completeness tracking
    """
    permission_classes = [IsAuthenticated]
    
    @action(detail=False, methods=['get'])
    def me(self, request):
        """GET /api/v1/profiles/me - Get current user's profile"""
        try:
            profile = request.user.profile
        except UserProfile.DoesNotExist:
            return Response(
                {'detail': 'Profile not found. Create one during onboarding.'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        serializer = UserProfileSerializer(profile, context={'request': request})
        return Response(serializer.data)
    
    @action(detail=False, methods=['post'])
    def create_profile(self, request):
        """POST /api/v1/profiles/me - Create profile (onboarding)"""
        if hasattr(request.user, 'profile'):
            return Response(
                {'detail': 'You already have a profile. Use PATCH to update.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        serializer = UserProfileSerializer(
            data=request.data,
            context={'request': request}
        )
        serializer.is_valid(raise_exception=True)
        profile = serializer.save(user=request.user)
        
        return Response(
            UserProfileSerializer(profile, context={'request': request}).data,
            status=status.HTTP_201_CREATED
        )
    
    @action(detail=False, methods=['patch'])
    def update_profile(self, request):
        """PATCH /api/v1/profiles/me - Update profile"""
        try:
            profile = request.user.profile
        except UserProfile.DoesNotExist:
            return Response(
                {'detail': 'Profile not found. Create one first.'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        serializer = UserProfileSerializer(
            profile,
            data=request.data,
            partial=True,
            context={'request': request}
        )
        serializer.is_valid(raise_exception=True)
        profile = serializer.save()
        
        return Response(UserProfileSerializer(profile, context={'request': request}).data)
    
    @action(detail=False, methods=['get'])
    def completeness(self, request):
        """GET /api/v1/profiles/me/completeness - Profile completion status"""
        try:
            profile = request.user.profile
        except UserProfile.DoesNotExist:
            return Response(
                {'detail': 'Profile not found.'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        missing_fields = ProfileCompletionBannerSerializer.get_missing_fields(profile)
        
        return Response({
            'completion_percentage': profile.profile_completeness,
            'needs_banner': profile.needs_completion_banner,
            'missing_fields': missing_fields,
        })
    
    @action(detail=False, methods=['post'])
    def update_avatar(self, request):
        """POST /api/v1/profiles/me/update-avatar - Update avatar config"""
        try:
            profile = request.user.profile
        except UserProfile.DoesNotExist:
            return Response(
                {'detail': 'Profile not found.'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        serializer = AvatarConfigSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        profile.avatar_config = serializer.validated_data
        profile.avatar_version += 1
        profile.calculate_completeness()
        profile.save()
        
        return Response({
            'avatar_config': profile.avatar_config,
            'avatar_version': profile.avatar_version,
            'profile_completeness': profile.profile_completeness,
        })


class InterestListView(generics.ListAPIView):
    """
    GET /api/v1/interests
    List all available interests organized by category.
    """
    permission_classes = [IsAuthenticated]
    queryset = Interest.objects.all()
    serializer_class = InterestSerializer
    
    def get_queryset(self):
        category = self.request.query_params.get('category')
        if category:
            return Interest.objects.filter(category=category)
        return Interest.objects.all()


class ProfileInterestViewSet(viewsets.ViewSet):
    """
    Manage user's selected interests
    GET /api/v1/profile-interests - List user's interests
    POST /api/v1/profile-interests - Add interest
    DELETE /api/v1/profile-interests/{id} - Remove interest
    """
    permission_classes = [IsAuthenticated]
    
    def list(self, request):
        """Get user's selected interests"""
        try:
            profile = request.user.profile
        except UserProfile.DoesNotExist:
            return Response(
                {'detail': 'Profile not found.'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        interests = profile.interests.all()
        serializer = ProfileInterestSerializer(
            interests,
            many=True,
            context={'request': request}
        )
        
        return Response(serializer.data)
    
    def create(self, request):
        """Add interest to profile"""
        try:
            profile = request.user.profile
        except UserProfile.DoesNotExist:
            return Response(
                {'detail': 'Profile not found.'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        interest_id = request.data.get('interest_id')
        
        try:
            interest = Interest.objects.get(id=interest_id)
        except Interest.DoesNotExist:
            return Response(
                {'detail': 'Interest not found.'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        # Check if already added
        if profile.interests.filter(interest=interest).exists():
            return Response(
                {'detail': 'This interest is already added.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Create interest link
        profile_interest = ProfileInterest.objects.create(
            profile=profile,
            interest=interest
        )
        
        # Recalculate completeness
        profile.calculate_completeness()
        profile.save()
        
        serializer = ProfileInterestSerializer(profile_interest, context={'request': request})
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    
    def destroy(self, request, pk=None):
        """Remove interest from profile"""
        try:
            profile = request.user.profile
            interest_link = ProfileInterest.objects.get(
                id=pk,
                profile=profile
            )
            interest_link.delete()
            
            # Recalculate completeness
            profile.calculate_completeness()
            profile.save()
            
            return Response(
                {'detail': 'Interest removed.'},
                status=status.HTTP_200_OK
            )
        except ProfileInterest.DoesNotExist:
            return Response(
                {'detail': 'Interest not found.'},
                status=status.HTTP_404_NOT_FOUND
            )
