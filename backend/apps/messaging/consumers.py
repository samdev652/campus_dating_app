import json
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async
from .models import Message
from apps.matching.models import Match
from apps.users.models import User


class ChatConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        self.match_id = self.scope['url_route']['kwargs']['match_id']
        self.match_group_name = f'chat_{self.match_id}'

        # Add to group
        await self.channel_layer.group_add(
            self.match_group_name,
            self.channel_name
        )

        # Check if user is part of the match
        user = self.scope['user']
        match = await self.get_match(self.match_id)

        if not match or user not in [match.user1, match.user2]:
            await self.close()
            return

        await self.accept()

    async def disconnect(self, close_code):
        await self.channel_layer.group_discard(
            self.match_group_name,
            self.channel_name
        )

    async def receive(self, text_data):
        data = json.loads(text_data)
        message_content = data.get('message')
        user = self.scope['user']

        # Save message to database
        message = await self.save_message(self.match_id, user.id, message_content)

        # Broadcast message to group
        await self.channel_layer.group_send(
            self.match_group_name,
            {
                'type': 'chat_message',
                'message': message_content,
                'sender_id': str(user.id),
                'sender_name': user.first_name,
                'created_at': message.created_at.isoformat(),
            }
        )

    async def chat_message(self, event):
        # Send message to WebSocket
        await self.send(text_data=json.dumps({
            'type': 'message',
            'message': event['message'],
            'sender_id': event['sender_id'],
            'sender_name': event['sender_name'],
            'created_at': event['created_at'],
        }))

    @database_sync_to_async
    def get_match(self, match_id):
        try:
            return Match.objects.get(id=match_id)
        except Match.DoesNotExist:
            return None

    @database_sync_to_async
    def save_message(self, match_id, sender_id, content):
        match = Match.objects.get(id=match_id)
        sender = User.objects.get(id=sender_id)
        return Message.objects.create(match=match, sender=sender, content=content)
