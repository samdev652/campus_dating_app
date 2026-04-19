from django.urls import path
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from .views import UserViewSet

# Legacy pattern - to be replaced with newer API structure
user_register = UserViewSet.as_view({'post': 'register'})
user_verify = UserViewSet.as_view({'post': 'verify_email'})
user_me = UserViewSet.as_view({'get': 'me'})
user_update = UserViewSet.as_view({'patch': 'update_profile'})

urlpatterns = [
    path('register/', user_register, name='register'),
    path('verify/', user_verify, name='verify'),
    path('login/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('me/', user_me, name='user_detail'),
    path('me/update/', user_update, name='user_update'),
]
