from django.urls import path
from rest_framework.routers import DefaultRouter
from .views import UserProfileViewSet, ProfileMeView, ProfilePhotoView

router = DefaultRouter()
router.register(r'', UserProfileViewSet, basename='profile')

urlpatterns = [
    path('me/', ProfileMeView.as_view(), name='profile-me'),
    path('me/photos/', ProfilePhotoView.as_view(), name='profile-photos'),
] + router.urls
