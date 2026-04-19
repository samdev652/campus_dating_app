# UniMatch Kenya - Deployment & Operations Guide

## Production Deployment Architecture

```
                    ┌──────────────┐
                    │  Cloudflare  │ (CDN + DDoS Protection)
                    └──────┬───────┘
                           │
                    ┌──────▼───────┐
                    │  Let's Encrypt│ (SSL/TLS)
                    └──────┬───────┘
                           │
    ┌──────────────────────▼────────────────────────┐
    │          Nginx Load Balancer                  │
    │  (Rate Limiting, Compression, Caching)       │
    └─┬──────────────────────────────────────────┬─┘
      │                                          │
   ┌──▼──┐                                    ┌──▼──┐
   │ Web │ (Docker)                           │ Web │ (Docker)
   │ App │ ────────────────────────────────── │ App │
   │  1  │ Network: unmatch_network           │  2  │
   └──┬──┘ (Shared for all containers)        └──┬──┘
      │                                          │
      └──────────────────┬───────────────────────┘
                         │
        ┌────────────────┼────────────────┐
        │                │                │
    ┌───▼───┐      ┌─────▼─────┐      ┌──▼────┐
    │ Postgres│     │   Redis   │      │Celery │
    │   16    │     │     7     │      │Worker │
    └────────┘     └───────────┘      └───────┘
```

## Server Requirements

### Minimum (Testing/Staging)
- **CPU:** 2 cores
- **RAM:** 2 GB
- **Storage:** 10 GB SSD
- **Concurrent users:** ~50

### Recommended (600 Concurrent Users)
- **CPU:** 4 cores (Intel Xeon / ARM equivalent)
- **RAM:** 8 GB
- **Storage:** 50+ GB SSD
- **Network:** 1 Gbps
- **Database:** Managed PostgreSQL (AWS RDS / DigitalOcean)
- **Cache:** Managed Redis (AWS ElastiCache / DigitalOcean)

## Deployment Providers

### Option 1: DigitalOcean App Platform
- **Cost:** ~$25-50/month
- **Includes:** Docker hosting, managed databases, automatic SSL
- **GitHub integration:** Auto-deploy on push

### Option 2: AWS
- **App:** ECS + Fargate (serverless containers)
- **Database:** RDS PostgreSQL
- **Cache:** ElastiCache Redis
- **CDN:** CloudFront
- **Media:** S3 + Cloudinary

### Option 3: Self-Hosted
- **VPS:** Linode, Vultr, or DigitalOcean
- **Docker:** Docker Engine + Docker Compose
- **Reverse proxy:** Nginx
- **SSL:** Let's Encrypt (certbot)

## DigitalOcean Deployment (Recommended for MVP)

### 1. Create App on App Platform

```bash
# Install doctl CLI
brew install doctl

# Authenticate
doctl auth init

# Create app from docker-compose.yml
doctl apps create --spec app.yaml
```

### 2. app.yaml Configuration

```yaml
name: unmatch-kenya

services:
  - name: backend
    github:
      branch: main
      repo: your-username/unmatch-kenya
      deploy_on_push: true
    build_command: docker build -f backend/Dockerfile -t unmatch-backend ./backend
    envs:
      - key: DEBUG
        value: "False"
      - key: DJANGO_SETTINGS_MODULE
        value: unmatch_kenya.settings.production
      - key: DATABASE_URL
        scope: RUN_AND_BUILD_TIME
        value: ${db.username}:${db.password}@${db.host}:${db.port}/${db.name}

  - name: frontend
    github:
      branch: main
      repo: your-username/unmatch-kenya
      deploy_on_push: true
    build_command: docker build -f frontend/Dockerfile -t unmatch-frontend ./frontend
    envs:
      - key: NEXT_PUBLIC_API_URL
        value: https://api.unmatchkenya.com/api

  - name: nginx
    source:
      type: image
      registry: docker
      registry_type: DOCKER_HUB
      image_name: nginx:latest

databases:
  - name: db
    engine: PG
    version: "16"
    max_connections: 20

static_sites:
  - name: frontend
    github:
      branch: main
      repo: your-username/unmatch-kenya
```

### 3. Environment Variables

Set in DigitalOcean App Platform console or CLI:

```bash
doctl apps update <app-id> \
  --set-env-key DEBUG="False" \
  --set-env-key SECRET_KEY="$(python -c 'from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())')" \
  --set-env-key CLOUDINARY_CLOUD_NAME="your-cloud" \
  # ... other variables
```

### 4. Custom Domain & SSL

- Add domain in DigitalOcean, point nameservers
- App Platform auto-configures Let's Encrypt SSL
- No additional setup needed

## Manual Linux Deployment (Ubuntu 22.04)

### 1. Server Setup

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/download/v2.20.0/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Setup firewall
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

### 2. Clone & Configure

```bash
cd /opt
sudo git clone https://github.com/your-username/unmatch-kenya.git
cd unmatch-kenya
sudo cp .env.example .env
sudo nano .env  # Edit with production values
```

### 3. SSL Certificate

```bash
# Install certbot
sudo apt install certbot python3-certbot-nginx -y

# Generate certificate
sudo certbot certonly --standalone -d yourdomain.com -d www.yourdomain.com

# Auto-renew
sudo systemctl enable certbot.timer
```

### 4. Nginx with SSL

Update `infrastructure/nginx/default.conf`:

```nginx
server {
    listen 443 ssl http2;
    server_name yourdomain.com www.yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;

    # ... rest of config
}

# Redirect HTTP to HTTPS
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    return 301 https://$server_name$request_uri;
}
```

### 5. Run Services

```bash
sudo docker-compose -f docker-compose.yml up -d

# Verify all services
sudo docker-compose ps

# Run migrations
sudo docker-compose exec backend python manage.py migrate
sudo docker-compose exec backend python manage.py createsuperuser
```

### 6. Monitoring & Logs

```bash
# View logs
sudo docker-compose logs -f backend
sudo docker-compose logs -f frontend

# Monitor resources
docker stats

# Setup log rotation
sudo nano /etc/docker/daemon.json
# Add:
# {
#   "log-driver": "json-file",
#   "log-opts": {
#     "max-size": "10m",
#     "max-file": "3"
#   }
# }
```

## Database Backups

### PostgreSQL Backup Strategy

```bash
# Daily automated backup
0 2 * * * docker exec unmatch_db pg_dump -U unmatch_user unmatch_kenya_db | gzip > /backups/db_$(date +\%Y\%m\%d).sql.gz

# Keep 30 days
find /backups -name "db_*.sql.gz" -mtime +30 -delete
```

### Restore from Backup

```bash
gunzip < /backups/db_20240417.sql.gz | docker exec -i unmatch_db psql -U unmatch_user unmatch_kenya_db
```

## Monitoring & Alerting

### Health Checks

```bash
# Add to crontab
*/5 * * * * curl -f http://localhost/health/ || mail -s "UniMatch Kenya Down" admin@example.com
```

### Key Metrics to Monitor

```yaml
Application:
  - request_latency_p95
  - error_rate
  - api_response_time
  - websocket_active_connections

Database:
  - connection_pool_usage
  - query_execution_time
  - slow_query_log

Cache:
  - redis_memory_used
  - hit_rate
  - eviction_rate

Background Tasks:
  - celery_queue_length
  - task_execution_time
  - failed_tasks
```

### Using Sentry for Error Tracking

```python
# backend/unmatch_kenya/settings/production.py
import sentry_sdk
from sentry_sdk.integrations.django import DjangoIntegration

sentry_sdk.init(
    dsn="https://your-sentry-dsn@sentry.io/12345",
    integrations=[DjangoIntegration()],
    traces_sample_rate=0.1,
    send_default_pii=False,
)
```

## Security Checklist

- [ ] Enforce HTTPS in production
- [ ] Set SECURE_SSL_REDIRECT = True
- [ ] Set SECURE_HSTS_SECONDS = 31536000
- [ ] Rotate SECRET_KEY regularly
- [ ] Use environment variables for secrets
- [ ] Enable CORS only for frontend domain
- [ ] Configure rate limiting at Nginx level
- [ ] Set up database encryption at rest
- [ ] Enable WAF (Web Application Firewall)
- [ ] Regular security audits (OWASP Top 10)
- [ ] SQL injection prevention (ORM usage)
- [ ] CSRF protection enabled
- [ ] XSS protection headers set
- [ ] Dependency vulnerability scanning

## Performance Optimization

### Caching Strategy

1. **Discovery feed:** 10 minutes per user
2. **User profiles:** 5 minutes
3. **Match lists:** 2 minutes
4. **Static assets:** 1 year (with cache busting)

### Database Optimization

- Connection pooling: 20 connections + 10 overflow
- Query result caching
- Prepared statements
- Batch operations where possible

### API Response Optimization

- Pagination: 20 items per page
- Selective field loading
- HTTP compression (gzip)
- Asset minimization

## Scaling Paths

### 0-100 Users
- Single server with Docker Compose
- SQLite for development

### 100-600 Users
- Managed PostgreSQL + Redis
- Load balancing (Nginx)
- 2-3 Django instances

### 600+ Users
- PostgreSQL read replicas
- Elasticsearch for search
- CDN for static assets
- Multiple Celery workers
- Dedicated monitoring infrastructure

## Disaster Recovery

### RTO/RPO Targets
- **RTO:** 1 hour max downtime
- **RPO:** Last 24 hours of data

### Backup Strategy
- Daily database backups (automated)
- 30-day retention
- Test restores weekly
- Store backups in geographically separate location

### Process
1. Identify failure
2. Restore from latest backup
3. Verify data integrity
4. Update DNS if needed
5. Notify users
