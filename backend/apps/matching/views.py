"""
Discovery, Matching, and Swipe Management Endpoints
GET /api/v1/discover/batch - Get profile batch
POST /api/v1/discover/swipe - Record swipe action
GET /api/v1/matches - List user's matches
"""

from rest_framework import viewsets, generics, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.db.models import Q

from .models import Swipe, Match, SuperLike
from .serializers import (
    SwipeSerializer,
    MatchSerializer,
    MatchDetailSerializer,
)
from .algorithm import get_discovery_batch_for_user


class DiscoveryViewSet(viewsets.ViewSet):
    """Discovery feed endpoints"""
    permission_classes = [IsAuthenticated]
    
    @action(detail=False, methods=['get'])
    def batch(self, request):
        """
        GET /api/v1/discover/batch
        Get next batch of 20 profiles for discovery feed.
        """
        try:
            # Check user has profile
            if not hasattr(request.user, 'profile'):
                return Response(
                    {'detail': 'Please complete your profile first.'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            # Get discovery batch using algorithm
            batch_data = get_discovery_batch_for_user(request.user)
            return Response(batch_data, status=status.HTTP_200_OK)
            
        except Exception as e:
            return Response(
                {'detail': f'Error loading profiles: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
    
    @action(detail=False, methods=['post'])
    def swipe(self, request):
        """
        POST /api/v1/discover/swipe
        Record a swipe action (like, pass, or super_like).
        
        Request body:
        {
            "swiped_user_id": "uuid",
            "action": "like" | "pass" | "super_like"
        }
        """
        swiped_user_id = request.data.get('swiped_user_id')
        action_type = request.data.get('action')
        
        if not swiped_user_id or not action_type:
            return Response(
                {'detail': 'swiped_user_id and action are required.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        if action_type not in ['like', 'pass', 'super_like']:
            return Response(
                {'detail': 'Invalid action. Must be like, pass, or super_like.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            from apps.users.models import User
            swiped_user = User.objects.get(id=swiped_user_id)
        except User.DoesNotExist:
            return Response(
                {'detail': 'User not found.'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        # Check for duplicate swipe
        if Swipe.objects.filter(swiper=request.user, swiped=swiped_user).exists():
            return Response(
                {'detail': 'You already swiped on this profile.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Create swipe record
        swipe = Swipe.objects.create(
            swiper=request.user,
            swiped=swiped_user,
            action=action_type
        )
        
        result = {
            'swipe_id': str(swipe.id),
            'action': action_type,
            'created_at': swipe.created_at.isoformat(),
            'match_created': False,
        }
        
        # Handle super like
        if action_type == 'super_like':
            if not SuperLike.can_super_like(request.user):
                swipe.delete()
                return Response(
                    {'detail': 'You have reached your daily super like limit (3).'},
                    status=status.HTTP_429_TOO_MANY_REQUESTS
                )
            
            SuperLike.objects.create(
                from_user=request.user,
                to_user=swiped_user
            )
            result['super_like_sent'] = True
            
            # Notify recipient
            from apps.notifications.models import Notification
            Notification.create_super_like_notification(swiped_user, request.user)
        
        # Handle like - check for mutual like (match)
        if action_type == 'like':
            mutual_swipe = Swipe.objects.filter(
                swiper=swiped_user,
                swiped=request.user,
                action='like'
            ).first()
            
            if mutual_swipe:
                match, created = Match.objects.get_or_create(
                    user1=request.user,
                    user2=swiped_user,
                    defaults={'is_active': True}
                )
                
                if created:
                    from apps.notifications.models import Notification
                    Notification.create_match_notification(request.user, swiped_user)
                    Notification.create_match_notification(swiped_user, request.user)
                    
                    result['match_created'] = True
                    result['match_id'] = str(match.id)
        
        return Response(result, status=status.HTTP_201_CREATED)


class MatchListView(generics.ListAPIView):
    """GET /api/v1/matches - List user's active matches"""
    permission_classes = [IsAuthenticated]
    serializer_class = MatchSerializer
    
    def get_queryset(self):
        return Match.objects.filter(
            Q(user1=self.request.user) | Q(user2=self.request.user),
            is_active=True
        ).select_related('user1', 'user2', 'user1__profile', 'user2__profile').order_by('-updated_at')


class MatchDetailView(generics.RetrieveDestroyAPIView):
    """
    GET /api/v1/matches/{id} - Get match detail
    DELETE /api/v1/matches/{id} - Unmatch silently
    """
    permission_classes = [IsAuthenticated]
    serializer_class = MatchDetailSerializer
    lookup_field = 'id'
    
    def get_queryset(self):
        return Match.objects.filter(
            Q(user1=self.request.user) | Q(user2=self.request.user),
            is_active=True
        )
    
    def destroy(self, request, *args, **kwargs):
        """Unmatch - silent, no notification"""
        match = self.get_object()
        match.is_active = False
        match.save()
        
        return Response(
            {'detail': 'Match removed.'},
            status=status.HTTP_200_OK
        )


class MatchViewSet(viewsets.ModelViewSet):
    """Matches management."""
    serializer_class = MatchSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        return Match.objects.filter(
            (Q(user1=user) | Q(user2=user)) & Q(is_active=True)
        ).order_by('-created_at')

    @action(detail='pk', methods=['post'])
    def unmatch(self, request, pk=None):
        """Unmatch with a user."""
        try:
            match = Match.objects.get(id=pk)
            if match.user1 == request.user or match.user2 == request.user:
                match.is_active = False
                match.save()
                return Response({'status': 'unmatched'})
            return Response({'error': 'Unauthorized.'}, status=status.HTTP_403_FORBIDDEN)
        except Match.DoesNotExist:
            return Response({'error': 'Match not found.'}, status=status.HTTP_404_NOT_FOUND)
