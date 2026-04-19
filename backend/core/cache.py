from django.core.cache import cache


def get_cache(key):
    """Get value from Django cache."""
    return cache.get(key)


def set_cache(key, value, ttl=600):
    """Set value in Django cache with TTL."""
    cache.set(key, value, ttl)


def delete_cache(key):
    """Delete key from cache."""
    cache.delete(key)


def clear_cache_pattern(pattern):
    """Clear all keys matching a pattern (locmem doesn't support patterns, so we skip)."""
    # LocMemCache doesn't support pattern matching, so this is a no-op
    # In production with Redis, this would clear matching keys
    pass
