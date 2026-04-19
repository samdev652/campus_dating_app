"""
UnMatch Kenya API URL Configuration
Complete REST API routing for /api/v1/
"""

from django.urls import path, include, re_path
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView

# Users app imports
from apps.users.views import (
    RegisterView,
    VerifyOTPView,
    LoginView,
    UserMeView,
    BlockListView,
    UnblockView,
    ResendOTPView,
    LogoutView,
)

# Profiles app imports
from apps.profiles.views import (
    ProfileMeView,
    ProfilePhotoView,
    ProfileCompletenessView,
    ProfileAvatarView,
    UserProfileViewSet,
    InterestListView,
    ProfileInterestViewSet,
)

# Create routers
router = DefaultRouter()
router.register(r'profile-interests', ProfileInterestViewSet, basename='profile-interest')

app_name = 'api_v1'

urlpatterns = [
    # Authentication Endpoints
    path('auth/register/', RegisterView.as_view(), name='register'),
    path('auth/verify-otp/', VerifyOTPView.as_view(), name='verify-otp'),
    path('auth/login/', LoginView.as_view(), name='login'),
    path('auth/refresh/', TokenRefreshView.as_view(), name='token-refresh'),
    path('auth/resend-otp/', ResendOTPView.as_view(), name='resend-otp'),
    path('auth/logout/', LogoutView.as_view(), name='logout'),
    
    # Profile Endpoints
    path('profiles/me/', ProfileMeView.as_view(), name='profile-me'),
    path('profiles/me/photos/', ProfilePhotoView.as_view(), name='profile-photos'),
    path('profiles/me/completeness/', ProfileCompletenessView.as_view(), name='profile-completeness'),
    path('profiles/me/avatar/', ProfileAvatarView.as_view(), name='profile-avatar'),
    
    # Interest Endpoints
    path('interests/', InterestListView.as_view(), name='interest-list'),
    
    # Block Endpoints
    path('blocks/', BlockListView.as_view(), name='block-list'),
    path('blocks/<uuid:user_id>/', UnblockView.as_view(), name='unblock'),
    
    # Include matching app (discovery, matches)
    path('', include('apps.matching.urls')),
    
    # Include messaging app
    path('messages/', include('apps.messaging.urls')),
    
    # Router URLs
    path('', include(router.urls)),
]

# Below will be added in next iterations:
# - Discovery endpoints (matching/views.py)
# - Match endpoints (matching/views.py)
# - Messaging endpoints (messaging/views.py)
# - Notification endpoints (notifications/views.py)
# - Report endpoints (reports/views.py)
