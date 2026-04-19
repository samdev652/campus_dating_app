from django.contrib import admin
from .models import UserProfile, ProfileInterest, Interest


@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'display_alias', 'profile_completeness', 'created_at')
    search_fields = ('user__email', 'display_alias')
    readonly_fields = ('id', 'created_at', 'updated_at', 'profile_completeness')



@admin.register(ProfileInterest)
class ProfileInterestAdmin(admin.ModelAdmin):
    list_display = ('profile', 'interest', 'added_at')
    search_fields = ('profile__user__email',)
    readonly_fields = ('id', 'added_at')

