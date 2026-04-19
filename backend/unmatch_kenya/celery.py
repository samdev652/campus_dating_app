import os
from celery import Celery

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'unmatch_kenya.settings.development')

app = Celery('unmatch_kenya')
app.config_from_object('django.conf:settings', namespace='CELERY')
app.autodiscover_tasks()
