# Mock Celery task decorator for development (celery not installed)
def shared_task(func):
    """Mock decorator that mimics celery.shared_task for development."""
    async def wrapper(*args, **kwargs):
        try:
            return func(*args, **kwargs)
        except Exception as e:
            print(f"Task {func.__name__} error: {e}")
            return None
    return wrapper

from .models import Notification
from apps.users.models import User


@shared_task
def send_match_notification(user1_id, user2_id):
    """Send match notification to both users."""
    try:
        user1 = User.objects.get(id=user1_id)
        user2 = User.objects.get(id=user2_id)

        Notification.objects.create(
            user=user1,
            type='match',
            title='New Match!',
            message=f"You matched with {user2.first_name}! 🎉",
            related_user=user2,
        )

        Notification.objects.create(
            user=user2,
            type='match',
            title='New Match!',
            message=f"You matched with {user1.first_name}! 🎉",
            related_user=user1,
        )
    except User.DoesNotExist:
        pass


@shared_task
def send_message_notification(message_id):
    """Send notification for new message."""
    from apps.messaging.models import Message
    try:
        message = Message.objects.get(id=message_id)
        recipient = message.match.get_match_for_user(message.sender)

        Notification.objects.create(
            user=recipient,
            type='message',
            title='New Message',
            message=f"{message.sender.first_name} sent you a message",
            related_user=message.sender,
        )
    except Message.DoesNotExist:
        pass
