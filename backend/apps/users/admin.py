from django.contrib import admin
from .models import User, VerificationOTP, UserBlock


@admin.register(User)
class UserAdmin(admin.ModelAdmin):
    list_display = ('email', 'interaction_mode', 'is_verified', 'is_suspended', 'last_active')
    list_filter = ('is_verified', 'is_suspended', 'is_banned', 'interaction_mode')
    search_fields = ('email',)
    readonly_fields = ('id', 'created_at', 'updated_at', 'last_active')
    fieldsets = (
        ('Account Info', {'fields': ('id', 'email', 'is_verified')}),
        ('Settings', {'fields': ('interaction_mode', 'last_mode_change')}),
        ('Status', {'fields': ('is_suspended', 'is_banned', 'last_active')}),
        ('Timestamps', {'fields': ('created_at', 'updated_at')}),
    )


@admin.register(VerificationOTP)
class VerificationOTPAdmin(admin.ModelAdmin):
    list_display = ('user', 'otp', 'is_used', 'created_at')
    list_filter = ('is_used',)
    search_fields = ('user__email',)
    readonly_fields = ('id', 'created_at')


@admin.register(UserBlock)
class UserBlockAdmin(admin.ModelAdmin):
    list_display = ('blocker', 'blocked_user', 'created_at')
    search_fields = ('blocker__email', 'blocked_user__email')
    readonly_fields = ('id', 'created_at')
