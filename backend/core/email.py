from django.core.mail import send_mail
from django.template.loader import render_to_string
from django.utils.html import strip_tags


def send_verification_email(user, otp):
    """
    Send email verification OTP to user.
    """
    subject = 'Verify your UniMatch Kenya account'
    html_message = render_to_string('emails/verification.html', {
        'user': user,
        'otp': otp,
    })
    plain_message = strip_tags(html_message)
    send_mail(subject, plain_message, 'noreply@unmatchkenya.com', [user.email], html_message=html_message)


def send_match_notification(user, matched_user):
    """
    Send match notification email.
    """
    subject = f'You matched with {matched_user.first_name}! 🎉'
    html_message = render_to_string('emails/match_notification.html', {
        'user': user,
        'matched_user': matched_user,
    })
    plain_message = strip_tags(html_message)
    send_mail(subject, plain_message, 'noreply@unmatchkenya.com', [user.email], html_message=html_message)
