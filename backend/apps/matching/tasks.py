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

from django.utils import timezone
from .models import Swipe, Match
from core.cache import clear_cache_pattern
from datetime import timedelta


@shared_task
def refresh_discover_feed():
    """Refresh discover feed cache for all users."""
    clear_cache_pattern('discover_feed:*')
    return "Discover feed cache cleared."
