from django.contrib import admin
from django.conf import settings
from django.conf.urls.static import static
from django.urls import path, include
from django.http import JsonResponse

# Health check endpoint
def health_check(request):
    return JsonResponse({'status': 'healthy', 'service': 'UniMatch Kenya API'})


urlpatterns = [
    # Django Admin
    path('admin/', admin.site.urls),
    
    # Health checks
    path('health/', health_check, name='health-check'),
    path('api/health/', health_check, name='api-health-check'),
    
    # API v1 - All API routes namespaced under /api/v1/
    path('api/v1/', include('apps.api.urls')),
]

# Serve static and media files in development
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)
