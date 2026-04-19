from .base import *

DEBUG = True
ALLOWED_HOSTS = ['*']

# CORS for local development
CORS_ALLOW_ALL_ORIGINS = True

# Development Email Backend
EMAIL_BACKEND = 'django.core.mail.backends.console.EmailBackend'

# Disable HTTPS requirement for development
SECURE_SSL_REDIRECT = False
SESSION_COOKIE_SECURE = False
CSRF_COOKIE_SECURE = False

# Allow self-signed certificates for development
REQUESTS_CA_BUNDLE = None
CURL_CA_BUNDLE = None

# Development logging
import logging
logging.basicConfig(level=logging.DEBUG)
