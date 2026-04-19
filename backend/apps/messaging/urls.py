from django.urls import path
from .views import (
    ConversationListView,
    ConversationDetailView,
    SendMessageView,
    MarkMessagesReadView,
)

app_name = 'messaging'

urlpatterns = [
    # Conversations
    path('conversations/', ConversationListView.as_view(), name='conversation-list'),
    path('<uuid:match_id>/', ConversationDetailView.as_view(), name='conversation-detail'),
    path('<uuid:match_id>/mark-read/', MarkMessagesReadView.as_view(), name='mark-read'),
    
    # Send message
    path('send/', SendMessageView.as_view(), name='send-message'),
]
