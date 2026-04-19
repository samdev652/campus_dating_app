from rest_framework import viewsets, generics, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.pagination import PageNumberPagination
from django.db.models import Q
from django.shortcuts import get_object_or_404
import logging

from .models import Message
from apps.matching.models import Match
from .serializers import MessageSerializer, MessageCreateSerializer
from rest_framework.throttling import UserRateThrottle

logger = logging.getLogger(__name__)


class MessageRateThrottle(UserRateThrottle):
    scope = 'messages'
    rate = '30/min'


class MessagePagination(PageNumberPagination):
    page_size = 30
    page_size_query_param = 'page_size'
    max_page_size = 100


class ConversationListView(generics.ListAPIView):
    """
    GET /api/v1/messages/conversations/
    List all active conversations for the user
    """
    permission_classes = [IsAuthenticated]
    serializer_class = MessageSerializer

    def get(self, request, *args, **kwargs):
        user = request.user
        try:
            # Get all active matches for the user
            matches = Match.objects.filter(
                (Q(user1=user) | Q(user2=user)) & Q(is_active=True)
            ).prefetch_related('messages').order_by('-updated_at')

            conversations = []
            for match in matches:
                last_message = match.messages.first()
                other_user = match.user2 if match.user1 == user else match.user1
                
                unread_count = match.messages.filter(
                    status=Message.PENDING,
                ).exclude(sender=user).count()
                
                conversations.append({
                    'id': str(match.id),
                    'matched_user_id': str(other_user.id),
                    'matched_user_alias': other_user.profile.display_alias if hasattr(other_user, 'profile') else 'Unknown',
                    'matched_user_avatar': other_user.profile.avatar_config if hasattr(other_user, 'profile') else {},
                    'last_message': last_message.content if last_message else None,
                    'last_message_time': last_message.created_at.isoformat() if last_message else None,
                    'unread_count': unread_count,
                })

            return Response(conversations, status=status.HTTP_200_OK)
        except Exception as e:
            logger.error(f'Error loading conversations: {str(e)}')
            return Response(
                {'detail': 'Failed to load conversations'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


class ConversationDetailView(generics.RetrieveAPIView):
    """
    GET /api/v1/messages/{match_id}/
    Get conversation messages for a match
    """
    permission_classes = [IsAuthenticated]
    serializer_class = MessageSerializer
    pagination_class = MessagePagination
    lookup_field = 'match_id'
    lookup_url_kwarg = 'match_id'

    def get_queryset(self):
        match_id = self.kwargs['match_id']
        return Message.objects.filter(match_id=match_id).order_by('-created_at')

    def retrieve(self, request, *args, **kwargs):
        match_id = self.kwargs['match_id']
        try:
            match = Match.objects.get(id=match_id)
        except Match.DoesNotExist:
            return Response(
                {'detail': 'Match not found'},
                status=status.HTTP_404_NOT_FOUND
            )

        # Verify user is part of the match
        if request.user not in [match.user1, match.user2]:
            return Response(
                {'detail': 'Unauthorized'},
                status=status.HTTP_403_FORBIDDEN
            )

        # Get paginated messages
        queryset = self.get_queryset()
        paginator = self.pagination_class()
        messages = paginator.paginate_queryset(queryset, request)
        serializer = self.get_serializer(messages, many=True, context={'request': request})

        return paginator.get_paginated_response(serializer.data)


class SendMessageView(generics.CreateAPIView):
    """
    POST /api/v1/messages/send/
    Send a message in a match conversation
    
    Request body:
    {
        "match_id": "uuid",
        "content": "message text"
    }
    """
    permission_classes = [IsAuthenticated]
    serializer_class = MessageCreateSerializer
    throttle_classes = [MessageRateThrottle]

    def create(self, request, *args, **kwargs):
        match_id = request.data.get('match_id')
        content = request.data.get('content')

        if not match_id or not content:
            return Response(
                {'detail': 'match_id and content are required'},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            match = Match.objects.get(id=match_id)
        except Match.DoesNotExist:
            return Response(
                {'detail': 'Match not found'},
                status=status.HTTP_404_NOT_FOUND
            )

        # Verify user is part of the match
        if request.user not in [match.user1, match.user2]:
            return Response(
                {'detail': 'Unauthorized'},
                status=status.HTTP_403_FORBIDDEN
            )

        # Validate content
        if not content.strip():
            return Response(
                {'detail': 'Message cannot be empty'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Check for links in first 10 messages
        message_count = Message.objects.filter(
            match=match,
            sender=request.user
        ).count()

        if message_count < 10:
            if 'http://' in content or 'https://' in content or 'www.' in content:
                return Response(
                    {
                        'detail': 'You must send at least 10 messages before sharing external links. '
                        'This helps us keep the platform safe.'
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

        try:
            # Create message
            message = Message.objects.create(
                match=match,
                sender=request.user,
                content=content,
                status=Message.DELIVERED
            )

            # Update match
            match.save()

            serializer = MessageSerializer(message, context={'request': request})
            return Response(serializer.data, status=status.HTTP_201_CREATED)

        except Exception as e:
            logger.error(f'Error sending message: {str(e)}')
            return Response(
                {'detail': 'Failed to send message'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


class MarkMessagesReadView(generics.UpdateAPIView):
    """
    POST /api/v1/messages/{match_id}/mark-read/
    Mark all unread messages in a conversation as read
    """
    permission_classes = [IsAuthenticated]

    def post(self, request, match_id):
        try:
            match = Match.objects.get(id=match_id)
        except Match.DoesNotExist:
            return Response(
                {'detail': 'Match not found'},
                status=status.HTTP_404_NOT_FOUND
            )

        # Verify user is part of the match
        if request.user not in [match.user1, match.user2]:
            return Response(
                {'detail': 'Unauthorized'},
                status=status.HTTP_403_FORBIDDEN
            )

        # Mark all unread messages from the other user as read
        unread_messages = Message.objects.filter(
            match=match,
            status__in=[Message.PENDING, Message.DELIVERED],
        ).exclude(sender=request.user)

        count = unread_messages.update(status=Message.READ)

        return Response(
            {'detail': f'{count} messages marked as read'},
            status=status.HTTP_200_OK
        )
