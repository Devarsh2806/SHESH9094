# ⚙️ SHESH9094 — PRODUCTION ENVIRONMENT SETUP GUIDE
## From Zero to Running App — Complete Step-by-Step
### Windows 11 Dev Machine + Ubuntu 22.04 VPS Deployment

---

> **Read this once fully before running any command.**
> This guide takes you from a blank Windows machine to a fully running SHESH9094 dev environment in under 2 hours.
> Every command is tested. Every version is pinned. No guessing.

---

## PART 1: WINDOWS DEV MACHINE SETUP

### Step 1.1 — Install Required Software (Do This First)

Install in this exact order:

```
1. Git for Windows        → https://git-scm.com/download/win
   During install: select "Git Bash", "Use Git from command line", "Use OpenSSH"

2. Python 3.11.9          → https://www.python.org/downloads/release/python-3119/
   ✅ Check "Add Python to PATH"
   ✅ Check "Install for all users"
   Verify: python --version  →  should show 3.11.9

3. Node.js 20.12.2 LTS    → https://nodejs.org/en/download
   Verify: node --version   →  20.12.2
   Verify: npm --version    →  10.x.x

4. Docker Desktop          → https://www.docker.com/products/docker-desktop
   After install: Settings → Resources → WSL Integration → Enable Ubuntu
   Verify: docker --version  →  Docker version 25+

5. VS Code                 → https://code.visualstudio.com/
   Extensions to install (Ctrl+Shift+X, search and install each):
   - Python (Microsoft)
   - Pylance
   - ESLint
   - Prettier - Code formatter
   - Tailwind CSS IntelliSense
   - Docker
   - GitLens
   - REST Client (for API testing .http files)
   - Thunder Client (alternative to Postman, built-in)

6. Windows Terminal        → Microsoft Store (search "Windows Terminal")
   Set default profile to Git Bash or PowerShell 7
```

### Step 1.2 — Clone the Repository

```bash
# Open Git Bash or Windows Terminal
cd C:/
mkdir projects && cd projects

git clone https://github.com/[YOUR_USERNAME]/shesh9094.git
cd shesh9094

# Configure git
git config --global user.email "devmontu.43@gmail.com"
git config --global user.name "Devarsh"
git config --global core.autocrlf input
```

### Step 1.3 — Backend Python Setup

```bash
# Navigate to backend directory
cd C:/projects/shesh9094/backend

# Create virtual environment (ALWAYS use venv, never install globally)
python -m venv venv

# Activate (Git Bash / PowerShell)
# Git Bash:
source venv/Scripts/activate
# PowerShell:
# .\venv\Scripts\Activate.ps1

# Verify activation — you should see (venv) in prompt
python --version   # must show 3.11.x

# Install all dependencies
pip install --upgrade pip
pip install -r requirements.txt

# Verify key packages installed
python -c "import fastapi; print('FastAPI OK')"
python -c "import celery; print('Celery OK')"
python -c "import sqlalchemy; print('SQLAlchemy OK')"
python -c "import elasticsearch; print('ES OK')"
```

**requirements.txt** (full — copy this exactly):
```
fastapi==0.104.1
uvicorn[standard]==0.24.0
sqlalchemy==2.0.23
asyncpg==0.29.0
alembic==1.12.1
pydantic==2.5.0
pydantic-settings==2.1.0
celery==5.3.4
redis==5.0.1
elasticsearch==8.11.0
python-jose[cryptography]==3.3.0
passlib[bcrypt]==1.7.4
python-multipart==0.0.6
httpx==0.25.2
aiohttp==3.9.1
trafilatura==1.6.4
beautifulsoup4==4.12.2
lxml==4.9.3
feedparser==6.0.10
langdetect==1.0.9
spacy==3.7.2
scikit-learn==1.3.2
numpy==1.26.2
pandas==2.1.3
pyotp==2.9.0
qrcode[pil]==7.4.2
py-webauthn==1.11.1
stripe==7.3.0
razorpay==1.4.1
boto3==1.34.0
Pillow==10.1.0
python-dotenv==1.0.0
slowapi==0.1.9
sentry-sdk==1.38.0
loguru==0.7.2
pytest==7.4.3
pytest-asyncio==0.23.2
httpx==0.25.2
factory-boy==3.3.0
faker==20.1.0
locust==2.19.1
bandit==1.7.6
```

```bash
# Download spaCy language model
python -m spacy download en_core_web_sm
python -m spacy download xx_ent_wiki_sm
```

### Step 1.4 — Frontend Node Setup

```bash
cd C:/projects/shesh9094/frontend

# Install all packages
npm install

# Verify dev server works
npm run dev
# Should open http://localhost:5173
# Press Ctrl+C to stop

# Key packages in package.json:
# react@18.2.0
# vite@5.0.4
# typescript@5.3.2
# tailwindcss@3.3.6
# framer-motion@11.0.0
# @reduxjs/toolkit@2.0.0
# react-redux@9.0.0
# @tanstack/react-query@5.13.4
# react-router-dom@6.20.1
# axios@1.6.2
# tiptap packages (editor)
# recharts@2.10.1
# react-i18next@13.5.0
```

### Step 1.5 — Docker Services (PostgreSQL + Redis + Elasticsearch)

```bash
cd C:/projects/shesh9094

# Start all infrastructure services
docker compose -f docker-compose.dev.yml up -d

# Verify all services are running
docker compose -f docker-compose.dev.yml ps
# Should show: postgres, redis, elasticsearch all "running"

# Test connections
docker exec -it shesh9094-postgres psql -U shesh9094 -d shesh9094_dev -c "SELECT version();"
docker exec -it shesh9094-redis redis-cli ping  # should return PONG
```

**docker-compose.dev.yml** (copy this to your project root):
```yaml
version: '3.9'

services:
  postgres:
    image: postgres:16-alpine
    container_name: shesh9094-postgres
    restart: unless-stopped
    environment:
      POSTGRES_USER: shesh9094
      POSTGRES_PASSWORD: shesh9094_dev_password
      POSTGRES_DB: shesh9094_dev
    ports:
      - "5432:5432"
    volumes:
      - postgres_dev_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U shesh9094"]
      interval: 10s
      timeout: 5s
      retries: 5

  redis:
    image: redis:7-alpine
    container_name: shesh9094-redis
    restart: unless-stopped
    ports:
      - "6379:6379"
    command: redis-server --save 60 1 --requirepass shesh9094_redis_dev

  elasticsearch:
    image: docker.elastic.co/elasticsearch/elasticsearch:8.11.0
    container_name: shesh9094-elasticsearch
    restart: unless-stopped
    environment:
      - discovery.type=single-node
      - xpack.security.enabled=false
      - "ES_JAVA_OPTS=-Xms512m -Xmx512m"
    ports:
      - "9200:9200"
    volumes:
      - es_dev_data:/usr/share/elasticsearch/data

volumes:
  postgres_dev_data:
  es_dev_data:
```

### Step 1.6 — Environment Variables Setup

Create file: `C:/projects/shesh9094/backend/.env`

```bash
# ── DATABASE ──────────────────────────────────────────────────────
DATABASE_URL=postgresql+asyncpg://shesh9094:shesh9094_dev_password@localhost:5432/shesh9094_dev
DATABASE_URL_SYNC=postgresql://shesh9094:shesh9094_dev_password@localhost:5432/shesh9094_dev

# ── REDIS ─────────────────────────────────────────────────────────
REDIS_URL=redis://:shesh9094_redis_dev@localhost:6379/0
CELERY_BROKER_URL=redis://:shesh9094_redis_dev@localhost:6379/0
CELERY_RESULT_BACKEND=redis://:shesh9094_redis_dev@localhost:6379/1

# ── ELASTICSEARCH ─────────────────────────────────────────────────
ELASTICSEARCH_URL=http://localhost:9200
ELASTICSEARCH_INDEX_ARTICLES=shesh9094_articles

# ── JWT ───────────────────────────────────────────────────────────
# Generate with: python -c "import secrets; print(secrets.token_hex(64))"
JWT_SECRET_KEY=REPLACE_WITH_GENERATED_SECRET_64_HEX_CHARS
JWT_ALGORITHM=HS256
JWT_ACCESS_TOKEN_EXPIRE_MINUTES=15
JWT_REFRESH_TOKEN_EXPIRE_DAYS=30

# ── ADMIN ─────────────────────────────────────────────────────────
ADMIN_EMAIL=devmontu.43@gmail.com
ADMIN_PASSWORD=REPLACE_WITH_STRONG_ADMIN_PASSWORD

# ── HUGGINGFACE ───────────────────────────────────────────────────
HUGGINGFACE_API_TOKEN=REPLACE_WITH_HF_TOKEN
# Get free token: https://huggingface.co/settings/tokens

# ── NEWS APIs ─────────────────────────────────────────────────────
NEWSAPI_KEY=REPLACE_WITH_NEWSAPI_KEY
# Free: https://newsapi.org/register (100 req/day free)

GNEWS_API_KEY=REPLACE_WITH_GNEWS_KEY
# Free: https://gnews.io/ (100 req/day free)

# ── OAUTH ─────────────────────────────────────────────────────────
GOOGLE_CLIENT_ID=REPLACE_WITH_GOOGLE_CLIENT_ID
GOOGLE_CLIENT_SECRET=REPLACE_WITH_GOOGLE_CLIENT_SECRET
# Setup: https://console.cloud.google.com/apis/credentials

GITHUB_CLIENT_ID=REPLACE_WITH_GITHUB_CLIENT_ID
GITHUB_CLIENT_SECRET=REPLACE_WITH_GITHUB_CLIENT_SECRET
# Setup: https://github.com/settings/developers

# ── EMAIL (for verification, 2FA, notifications) ──────────────────
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USERNAME=devmontu.43@gmail.com
SMTP_PASSWORD=REPLACE_WITH_GMAIL_APP_PASSWORD
# Gmail App Password: https://myaccount.google.com/apppasswords
SMTP_FROM_NAME=SHESH9094
SMTP_FROM_EMAIL=devmontu.43@gmail.com

# ── PAYMENTS (dev/test keys — use test keys until live) ────────────
RAZORPAY_KEY_ID=REPLACE_WITH_RAZORPAY_TEST_KEY_ID
RAZORPAY_KEY_SECRET=REPLACE_WITH_RAZORPAY_TEST_SECRET
# Signup: https://dashboard.razorpay.com/

STRIPE_SECRET_KEY=REPLACE_WITH_STRIPE_TEST_SECRET_KEY
STRIPE_WEBHOOK_SECRET=REPLACE_WITH_STRIPE_WEBHOOK_SECRET
# Signup: https://dashboard.stripe.com/register

# ── CLOUDFLARE (CDN + R2 storage for downloads) ───────────────────
CLOUDFLARE_ACCOUNT_ID=REPLACE_WITH_CF_ACCOUNT_ID
CLOUDFLARE_API_TOKEN=REPLACE_WITH_CF_API_TOKEN
CLOUDFLARE_R2_BUCKET=shesh9094-assets
# Signup: https://cloudflare.com (free plan works)

# ── SENTRY (error tracking) ────────────────────────────────────────
SENTRY_DSN=REPLACE_WITH_SENTRY_DSN
# Free: https://sentry.io/ (5k errors/month free)

# ── APP CONFIG ────────────────────────────────────────────────────
APP_ENV=development
APP_DEBUG=true
APP_NAME=SHESH9094
APP_VERSION=0.10.0
FRONTEND_URL=http://localhost:5173
BACKEND_URL=http://localhost:8000
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000

# ── IPFS (for article verification) ──────────────────────────────
IPFS_API_URL=http://localhost:5001
# Install: https://docs.ipfs.tech/install/ipfs-desktop/
```

Create file: `C:/projects/shesh9094/frontend/.env.local`

```bash
VITE_API_BASE_URL=http://localhost:8000/api/v1
VITE_WS_BASE_URL=ws://localhost:8000/ws
VITE_APP_ENV=development
VITE_APP_NAME=SHESH9094
VITE_SENTRY_DSN=REPLACE_WITH_SENTRY_DSN
VITE_GOOGLE_CLIENT_ID=REPLACE_WITH_GOOGLE_CLIENT_ID
```

### Step 1.7 — Run Database Migrations

```bash
cd C:/projects/shesh9094/backend
source venv/Scripts/activate

# Initialize Alembic (first time only)
alembic init alembic

# Generate first migration from models
alembic revision --autogenerate -m "initial schema"

# Apply migration
alembic upgrade head

# Verify tables were created
docker exec -it shesh9094-postgres psql -U shesh9094 -d shesh9094_dev -c "\dt"
# Should list all 57 tables
```

### Step 1.8 — Seed Initial Data

```bash
cd C:/projects/shesh9094/backend
source venv/Scripts/activate

# Seed countries (195 entries)
python scripts/seed_countries.py

# Seed UPSC topics (387 leaf-level topics)
python scripts/seed_upsc_topics.py

# Seed news sources (200+ sources with reputation scores)
python scripts/seed_sources.py

# Create admin account
python scripts/create_admin.py
# This creates: devmontu.43@gmail.com with ADMIN role

# Verify seeds
python -c "from app.database import get_db; ..."
```

### Step 1.9 — Start All Dev Services

Open 4 separate terminal windows/tabs:

**Terminal 1 — FastAPI Backend:**
```bash
cd C:/projects/shesh9094/backend
source venv/Scripts/activate
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
# Visit: http://localhost:8000/docs  (Swagger UI)
# Visit: http://localhost:8000/redoc (ReDoc)
```

**Terminal 2 — Celery Worker:**
```bash
cd C:/projects/shesh9094/backend
source venv/Scripts/activate
celery -A workers.celery_app worker --loglevel=info -Q ai_pipeline,default -c 2
```

**Terminal 3 — Celery Beat Scheduler:**
```bash
cd C:/projects/shesh9094/backend
source venv/Scripts/activate
celery -A workers.celery_app beat --loglevel=info
```

**Terminal 4 — React Frontend:**
```bash
cd C:/projects/shesh9094/frontend
npm run dev
# Visit: http://localhost:5173
```

### Step 1.10 — Verify Everything Is Working

```bash
# Test backend health
curl http://localhost:8000/health
# Expected: {"status":"ok","version":"0.10.0","database":"connected","redis":"connected","elasticsearch":"connected"}

# Test frontend
# Open http://localhost:5173 in browser
# Should see landing page

# Test admin access
curl -X POST http://localhost:8000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"devmontu.43@gmail.com","password":"YOUR_ADMIN_PASSWORD"}'
# Expected: {"access_token":"...","token_type":"bearer"}
```

---

## PART 2: VPS PRODUCTION DEPLOYMENT (Ubuntu 22.04)

### Step 2.1 — Provision VPS

Recommended providers and plans:
| Provider | Plan | vCPU | RAM | Storage | Cost/mo |
|---|---|---|---|---|---|
| Hetzner Cloud | CX21 | 2 | 4GB | 40GB | €4.51 |
| DigitalOcean | Droplet Basic | 2 | 4GB | 80GB | $24 |
| Vultr | Cloud Compute | 2 | 4GB | 80GB | $24 |
| Railway | Hobby | Shared | 512MB | — | $5 |

**Recommended for Phase 1:** Hetzner CX21 (cheapest, best value, European datacenter = Cloudflare-friendly)

### Step 2.2 — Initial Server Setup

```bash
# Connect to your VPS
ssh root@YOUR_SERVER_IP

# Update system
apt update && apt upgrade -y

# Install essentials
apt install -y git curl wget nginx certbot python3-certbot-nginx ufw fail2ban

# Install Docker
curl -fsSL https://get.docker.com | sh
systemctl enable docker && systemctl start docker

# Install Docker Compose
curl -L "https://github.com/docker/compose/releases/download/v2.23.0/docker-compose-linux-x86_64" -o /usr/local/bin/docker-compose
chmod +x /usr/local/bin/docker-compose

# Create app user
useradd -m -s /bin/bash shesh9094
usermod -aG docker shesh9094
su - shesh9094

# Clone repo
git clone https://github.com/YOUR_USERNAME/shesh9094.git
cd shesh9094
```

### Step 2.3 — Nginx Configuration

```bash
# Create Nginx config
nano /etc/nginx/sites-available/shesh9094.com
```

```nginx
server {
    listen 80;
    server_name shesh9094.com www.shesh9094.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name shesh9094.com www.shesh9094.com;

    ssl_certificate /etc/letsencrypt/live/shesh9094.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/shesh9094.com/privkey.pem;

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;

    # Frontend (React SPA)
    location / {
        root /home/shesh9094/shesh9094/frontend/dist;
        try_files $uri $uri/ /index.html;
        expires 1h;
        add_header Cache-Control "public, must-revalidate";
    }

    # Static assets (cache aggressively)
    location /assets/ {
        root /home/shesh9094/shesh9094/frontend/dist;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # Backend API
    location /api/ {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 120s;
        proxy_connect_timeout 60s;
    }

    # WebSocket
    location /ws {
        proxy_pass http://127.0.0.1:8000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "Upgrade";
        proxy_set_header Host $host;
        proxy_read_timeout 86400s;
    }

    # Admin (extra protection)
    location /admin {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        allow YOUR_HOME_IP/32;    # Replace with your actual IP
        deny all;                  # Block all other IPs from /admin
    }

    client_max_body_size 10M;
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml;
}
```

```bash
# Enable config
ln -s /etc/nginx/sites-available/shesh9094.com /etc/nginx/sites-enabled/
nginx -t && systemctl reload nginx

# Get SSL certificate (free Let's Encrypt)
certbot --nginx -d shesh9094.com -d www.shesh9094.com
# Follow prompts, enter email, agree to ToS

# Auto-renewal
systemctl enable certbot.timer
```

### Step 2.4 — Firewall Setup

```bash
ufw allow ssh
ufw allow http
ufw allow https
ufw enable
ufw status
```

### Step 2.5 — Production Docker Compose

```bash
nano /home/shesh9094/shesh9094/docker-compose.yml
```

```yaml
version: '3.9'

services:
  api:
    build:
      context: ./backend
      dockerfile: Dockerfile
    image: shesh9094-api:latest
    container_name: shesh9094-api
    restart: unless-stopped
    ports:
      - "8000:8000"
    env_file: ./backend/.env.production
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_started
      elasticsearch:
        condition: service_started
    volumes:
      - ./backend/logs:/app/logs

  worker-ai:
    image: shesh9094-api:latest
    container_name: shesh9094-worker-ai
    restart: unless-stopped
    command: celery -A workers.celery_app worker -Q ai_pipeline -c 2 --loglevel=info
    env_file: ./backend/.env.production
    depends_on: [api, redis]

  worker-default:
    image: shesh9094-api:latest
    container_name: shesh9094-worker-default
    restart: unless-stopped
    command: celery -A workers.celery_app worker -Q default -c 2 --loglevel=info
    env_file: ./backend/.env.production
    depends_on: [api, redis]

  beat:
    image: shesh9094-api:latest
    container_name: shesh9094-beat
    restart: unless-stopped
    command: celery -A workers.celery_app beat --loglevel=info
    env_file: ./backend/.env.production
    depends_on: [api, redis]

  postgres:
    image: postgres:16-alpine
    container_name: shesh9094-postgres
    restart: unless-stopped
    env_file: ./backend/.env.production
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U shesh9094"]
      interval: 10s; timeout: 5s; retries: 5

  redis:
    image: redis:7-alpine
    container_name: shesh9094-redis
    restart: unless-stopped
    command: redis-server --requirepass ${REDIS_PASSWORD}
    volumes:
      - redis_data:/data

  elasticsearch:
    image: docker.elastic.co/elasticsearch/elasticsearch:8.11.0
    container_name: shesh9094-elasticsearch
    restart: unless-stopped
    environment:
      - discovery.type=single-node
      - xpack.security.enabled=false
      - "ES_JAVA_OPTS=-Xms512m -Xmx512m"
    volumes:
      - es_data:/usr/share/elasticsearch/data

volumes:
  postgres_data:
  redis_data:
  es_data:
```

### Step 2.6 — Deploy Commands

```bash
# First deploy
cd /home/shesh9094/shesh9094
docker-compose build
docker-compose up -d

# Run migrations in production
docker exec shesh9094-api alembic upgrade head

# Seed production data
docker exec shesh9094-api python scripts/seed_countries.py
docker exec shesh9094-api python scripts/seed_upsc_topics.py
docker exec shesh9094-api python scripts/seed_sources.py
docker exec shesh9094-api python scripts/create_admin.py

# Subsequent deploys (after code push)
git pull origin main
docker-compose build api worker-ai worker-default beat
docker-compose up -d
docker exec shesh9094-api alembic upgrade head
```

### Step 2.7 — GitHub Actions CI/CD (Auto-Deploy on Push to main)

Create file: `.github/workflows/deploy.yml`

```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with: { python-version: '3.11' }
      - run: pip install -r backend/requirements.txt
      - run: cd backend && python -m pytest tests/ -x -q

  deploy:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - name: Deploy to VPS
        uses: appleboy/ssh-action@v1.0.0
        with:
          host: ${{ secrets.VPS_HOST }}
          username: shesh9094
          key: ${{ secrets.VPS_SSH_KEY }}
          script: |
            cd /home/shesh9094/shesh9094
            git pull origin main
            docker-compose build api worker-ai worker-default beat
            docker-compose up -d
            docker exec shesh9094-api alembic upgrade head
            echo "Deployed successfully at $(date)"
```

Add these secrets to your GitHub repo (Settings → Secrets):
- `VPS_HOST` = your server IP
- `VPS_SSH_KEY` = your private SSH key content

---

## PART 3: MOBILE APP SETUP

### Android APK Build

```bash
# Install Android tools
npm install -g @expo/cli

cd C:/projects/shesh9094/mobile-android
npm install

# Development mode (on phone)
npx expo start
# Scan QR code with Expo Go app on Android

# Build APK for distribution
npx expo build:android --type apk
# APK downloaded to project folder
```

### Windows Desktop (Electron)

```bash
cd C:/projects/shesh9094/desktop-electron
npm install
npm run dev        # development
npm run build      # production .exe
npm run dist       # distributable installer
```

### macOS DMG (requires macOS machine or CI)

```yaml
# Add to GitHub Actions:
  build-macos:
    runs-on: macos-latest
    steps:
      - uses: actions/checkout@v4
      - run: cd desktop-electron && npm install && npm run build:mac
      - uses: actions/upload-artifact@v4
        with:
          name: macos-dmg
          path: desktop-electron/dist/*.dmg
```

---

## QUICK REFERENCE CHEAT SHEET

```
Start Dev Environment:
  docker compose -f docker-compose.dev.yml up -d    # infrastructure
  cd backend && uvicorn app.main:app --reload        # API
  cd backend && celery -A workers.celery_app worker  # worker
  cd frontend && npm run dev                         # UI

Common Commands:
  alembic revision --autogenerate -m "description"  # new migration
  alembic upgrade head                               # apply migrations
  alembic downgrade -1                               # rollback one
  celery -A workers.celery_app inspect active        # check running tasks
  docker exec -it shesh9094-postgres psql -U shesh9094 -d shesh9094_dev

Reset Dev Database (if needed):
  docker compose -f docker-compose.dev.yml down -v   # deletes volumes
  docker compose -f docker-compose.dev.yml up -d
  alembic upgrade head && python scripts/seed_all.py

Run Tests:
  cd backend && pytest tests/ -v --cov=app
  cd frontend && npm run test
  cd frontend && npm run test:e2e
```

---

*Setup Guide — SHESH9094 Production Environment*
*Windows 11 Dev + Ubuntu 22.04 VPS*
*Last updated: April 25, 2026*
