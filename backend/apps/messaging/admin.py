from django.contrib import admin
from .models import Message


@admin.register(Message)
class MessageAdmin(admin.ModelAdmin):
    list_display = ('sender', 'match', 'status', 'created_at')
    list_filter = ('status', 'created_at')
    search_fields = ('sender__email', 'content')
    readonly_fields = ('id', 'created_at')
