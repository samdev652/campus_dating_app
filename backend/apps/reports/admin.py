from django.contrib import admin
from .models import Report


@admin.register(Report)
class ReportAdmin(admin.ModelAdmin):
    list_display = ('reported_user', 'reporter', 'reason', 'status', 'created_at')
    list_filter = ('reason', 'status', 'created_at')
    search_fields = ('reported_user__email', 'reporter__email')
    readonly_fields = ('id', 'created_at')
    actions = ['mark_under_review', 'mark_resolved', 'mark_dismissed']

    def mark_under_review(self, request, queryset):
        queryset.update(status='under_review')

    def mark_resolved(self, request, queryset):
        queryset.update(status='resolved', resolved_at=timezone.now())

    def mark_dismissed(self, request, queryset):
        queryset.update(status='dismissed')

    mark_under_review.short_description = 'Mark selected reports as under review'
    mark_resolved.short_description = 'Mark selected reports as resolved'
    mark_dismissed.short_description = 'Mark selected reports as dismissed'
