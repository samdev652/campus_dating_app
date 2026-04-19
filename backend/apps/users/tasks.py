from celery import shared_task
from django.core.mail import send_mail
from django.utils import timezone
from django.template.loader import render_to_string
from datetime import timedelta
import random
import string
from .models import User, VerificationOTP


@shared_task
def send_otp_email_async(user_id, otp_code):
    """
    Send OTP email to student asynchronously.
    OTP is already created and stored in database.
    """
    try:
        user = User.objects.get(id=user_id)
    except User.DoesNotExist:
        return f"User {user_id} not found"
    
    # Send email
    subject = 'UniMatch Kenya - Email Verification'
    message = f'''
    Welcome to UniMatch Kenya!
    
    Your one-time passcode (OTP) is: {otp_code}
    
    This code will expire in 15 minutes. Do not share this code with anyone.
    
    If you didn't request this, please ignore this email.
    
    Best regards,
    UniMatch Kenya Team
    '''
    
    try:
        send_mail(
            subject,
            message,
            'noreply@unmatchkenya.com',
            [user.email],
            fail_silently=False,
        )
        return f"OTP sent to {user.email}"
    except Exception as e:
        return f"Failed to send OTP: {str(e)}"


@shared_task
def send_otp_email(user_id):
    """
    DEPRECATED: Use send_otp_email_async instead.
    Send OTP email to student for email verification.
    OTP: 6 digits, valid for 15 minutes.
    """
    try:
        user = User.objects.get(id=user_id)
    except User.DoesNotExist:
        return f"User {user_id} not found"
    
    # Generate 6-digit OTP
    otp = ''.join(random.choices(string.digits, k=6))
    
    # Create or update OTP record
    otp_record, created = VerificationOTP.objects.update_or_create(
        user=user,
        defaults={
            'otp': otp,
            'is_used': False,
            'attempt_count': 0,
        }
    )
    
    # Send email
    subject = 'UniMatch Kenya - Email Verification'
    message = f'''
    Welcome to UniMatch Kenya!
    
    Your one-time passcode (OTP) is: {otp}
    
    This code will expire in 15 minutes. Do not share this code with anyone.
    
    If you didn't request this, please ignore this email.
    
    Best regards,
    UniMatch Kenya Team
    '''
    
    try:
        send_mail(
            subject,
            message,
            'noreply@unmatchkenya.com',
            [user.email],
            fail_silently=False,
        )
        return f"OTP sent to {user.email}"
    except Exception as e:
        return f"Failed to send OTP: {str(e)}"


@shared_task
def cleanup_unverified_accounts():
    """
    Delete unverified accounts after 48 hours.
    Runs daily at 2am Nairobi time via Celery Beat.
    """
    cutoff_time = timezone.now() - timedelta(hours=48)
    unverified = User.objects.filter(
        is_email_verified=False,
        created_at__lt=cutoff_time
    )
    count = unverified.count()
    unverified.delete()
    return f"Deleted {count} unverified accounts"


@shared_task
def send_match_notification_email(match_id, user_id):
    """
    Send match notification email as fallback for offline users.
    """
    from apps.matching.models import Match
    
    try:
        match = Match.objects.get(id=match_id)
        user = User.objects.get(id=user_id)
        other_user = match.get_other_user(user)
    except (Match.DoesNotExist, User.DoesNotExist):
        return "Match or user not found"
    
    subject = f'You have a new match on UniMatch Kenya!'
    message = f'''
    Congratulations! You have a new match with {other_user.profile.display_alias}!
    
    Head over to the app to send your first message.
    
    https://unmatchkenya.com
    '''
    
    try:
        send_mail(
            subject,
            message,
            'noreply@unmatchkenya.com',
            [user.email],
            fail_silently=False,
        )
        return f"Match notification sent to {user.email}"
    except Exception as e:
        return f"Failed to send match notification: {str(e)}"


@shared_task
def warm_discovery_cache_for_active_users():
    """
    Pre-warm discovery cache for highly active users.
    Improves feed responsiveness during peak hours.
    """
    from apps.matching.models import DiscoveryCache
    
    # Get active users from last 24 hours
    cutoff = timezone.now() - timedelta(hours=24)
    active_users = User.objects.filter(
        last_active__gte=cutoff,
        is_verified=True,
        is_suspended=False,
        is_banned=False,
    )
    
    warmed = 0
    for user in active_users:
        cache, created = DiscoveryCache.objects.get_or_create(user=user)
        if created or cache.is_expired():
            # Refresh cache expiry
            cache.expires_at = timezone.now() + timedelta(minutes=10)
            cache.save()
            warmed += 1
    
    return f"Warmed cache for {warmed} users"
    cutoff_time = timezone.now() - timedelta(hours=48)
    unverified_users = User.objects.filter(is_verified=False, created_at__lt=cutoff_time)
    deleted_count, _ = unverified_users.delete()
    return f"Deleted {deleted_count} unverified users."
