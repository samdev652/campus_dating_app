from rest_framework.permissions import BasePermission


class IsAuthenticated(BasePermission):
    """
    Custom authenticated user permission.
    """
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated)


class IsVerified(BasePermission):
    """
    Only allow access to verified users.
    """
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.is_verified)


class IsProfileComplete(BasePermission):
    """
    Only allow access to users with complete profiles.
    """
    def has_permission(self, request, view):
        user = request.user
        if not user.is_authenticated:
            return False
        return user.profile.is_complete if hasattr(user, 'profile') else False
