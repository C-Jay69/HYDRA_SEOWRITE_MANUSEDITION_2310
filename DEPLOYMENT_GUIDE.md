# HYDRASKRIPT Deployment Guide

## 🚀 Production-Ready Setup Guide

This guide will help you deploy HYDRASKRIPT to production with all features enabled.

---

## 📋 Prerequisites

### Required Software
- Python 3.9 or higher
- Node.js 16 or higher
- PostgreSQL 13 or higher
- Git

### Required API Keys
- OpenAI API Key (required for core functionality)
- Stripe API Keys (for payments)

### Optional API Keys
- Qwen/Dashscope API Key (alternative LLM)
- Emergent Integrations API Key
- FAL API Key (image generation)
- DeepL API Key (translations)
- Fish Audio API Key (audiobooks)

---

## 🔧 Environment Setup

### 1. Clone Repository

```bash
git clone https://github.com/C-Jay69/HYDRASKRIPT_1710.git
cd HYDRASKRIPT_1710/Chaptercraft_new
```

### 2. Set Up Backend

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Install additional export dependencies
pip install slowapi asyncpg bcrypt ebooklib reportlab
```

### 3. Configure Environment Variables

Create a `.env` file in the `backend/` directory:

```bash
# Database
DATABASE_URL=postgresql://username:password@localhost:5432/hydraskript

# Authentication
JWT_SECRET_KEY=your-secret-key-here-make-it-long-and-random

# AI Services (Required)
OPENAI_API_KEY=sk-your-openai-api-key-here

# Payment Processing
STRIPE_SECRET_KEY=sk_test_your-stripe-secret-key
STRIPE_PUBLISHABLE_KEY=pk_test_your-stripe-publishable-key

# Optional Services
DASHSCOPE_API_KEY=your-qwen-api-key
EMERGENT_LLM_KEY=your-emergent-key
FAL_KEY=your-fal-key
DEEPL_AUTH_KEY=your-deepl-key
FISH_AUDIO_API_KEY=your-fish-audio-key

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:3000
REPLIT_DEV_DOMAIN=localhost
```

### 4. Set Up Database

```bash
# Create PostgreSQL database
createdb hydraskript

# Run database migrations
psql -d hydraskript -f supabase_schema.sql
psql -d hydraskript -f migrations/001_add_book_types.sql
```

### 5. Set Up Frontend

```bash
cd ../frontend

# Install dependencies
npm install

# Create .env file
cat > .env << EOL
REACT_APP_API_URL=http://localhost:8000
REACT_APP_STRIPE_PUBLIC_KEY=pk_test_your-stripe-publishable-key
EOL
```

---

## ▶️ Running the Application

### Development Mode

**Terminal 1 - Backend:**
```bash
cd backend
source venv/bin/activate
uvicorn main_server:app --reload --port 8000
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm start
```

Access the application at: http://localhost:3000

### Production Mode

**Backend (with Gunicorn):**
```bash
cd backend
gunicorn main_server:app -w 4 -k uvicorn.workers.UvicornWorker --bind 0.0.0.0:8000
```

**Frontend (build and serve):**
```bash
cd frontend
npm run build
# Serve build folder with nginx or any static file server
```

---

## 🐳 Docker Deployment

### 1. Create Docker Compose File

Create `docker-compose.yml` in the root directory:

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:13
    environment:
      POSTGRES_DB: hydraskript
      POSTGRES_USER: hydraskript
      POSTGRES_PASSWORD: your-secure-password
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./Chaptercraft_new/backend/supabase_schema.sql:/docker-entrypoint-initdb.d/01-schema.sql
      - ./Chaptercraft_new/backend/migrations:/docker-entrypoint-initdb.d/migrations
    ports:
      - "5432:5432"

  backend:
    build:
      context: ./Chaptercraft_new/backend
      dockerfile: Dockerfile
    environment:
      DATABASE_URL: postgresql://hydraskript:your-secure-password@postgres:5432/hydraskript
      JWT_SECRET_KEY: ${JWT_SECRET_KEY}
      OPENAI_API_KEY: ${OPENAI_API_KEY}
      STRIPE_SECRET_KEY: ${STRIPE_SECRET_KEY}
    depends_on:
      - postgres
    ports:
      - "8000:8000"
    volumes:
      - ./Chaptercraft_new/backend:/app
      - export_files:/app/temp_exports

  frontend:
    build:
      context: ./Chaptercraft_new/frontend
      dockerfile: Dockerfile
    environment:
      REACT_APP_API_URL: http://backend:8000
      REACT_APP_STRIPE_PUBLIC_KEY: ${REACT_APP_STRIPE_PUBLIC_KEY}
    ports:
      - "3000:80"
    depends_on:
      - backend

volumes:
  postgres_data:
  export_files:
```

### 2. Create Backend Dockerfile

`Chaptercraft_new/backend/Dockerfile`:

```dockerfile
FROM python:3.10-slim

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    postgresql-client \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements and install Python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application code
COPY . .

# Create directories
RUN mkdir -p logs temp_exports

# Run the application
CMD ["uvicorn", "main_server:app", "--host", "0.0.0.0", "--port", "8000"]
```

### 3. Create Frontend Dockerfile

`Chaptercraft_new/frontend/Dockerfile`:

```dockerfile
FROM node:16-alpine as build

WORKDIR /app

# Copy package files
COPY package*.json ./
RUN npm install

# Copy source code and build
COPY . .
RUN npm run build

# Production image
FROM nginx:alpine

# Copy build files
COPY --from=build /app/build /usr/share/nginx/html

# Copy nginx config
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

### 4. Deploy with Docker

```bash
# Build and start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

---

## 🔒 Security Checklist

### Before Production:

- [ ] Change all default passwords
- [ ] Set strong JWT_SECRET_KEY (at least 32 characters)
- [ ] Enable HTTPS/SSL certificates
- [ ] Configure firewall rules
- [ ] Set up database backups
- [ ] Enable rate limiting (already configured)
- [ ] Review CORS settings
- [ ] Set secure cookie settings
- [ ] Enable database connection pooling
- [ ] Set up monitoring and logging
- [ ] Configure proper error handling (don't expose stack traces)
- [ ] Validate all API keys are set
- [ ] Set up API key rotation schedule

---

## 📊 Database Migrations

### Running Migrations

```bash
# Connect to database
psql -d hydraskript

# Run migration scripts in order
\i backend/supabase_schema.sql
\i backend/migrations/001_add_book_types.sql

# Verify tables
\dt
```

### Creating New Migrations

1. Create new file: `migrations/002_migration_name.sql`
2. Write SQL changes
3. Test locally
4. Deploy to production
5. Update this documentation

---

## 🧪 Testing

### Backend Tests

```bash
cd backend
pytest tests/ -v
```

### Frontend Tests

```bash
cd frontend
npm test
```

### Integration Tests

```bash
# Ensure both backend and frontend are running
# Run end-to-end tests
npm run test:e2e
```

---

## 📈 Monitoring & Logging

### Application Logs

Logs are stored in `backend/logs/hydraskript.log`

View logs:
```bash
tail -f backend/logs/hydraskript.log
```

### Database Monitoring

```bash
# Connection count
psql -d hydraskript -c "SELECT count(*) FROM pg_stat_activity;"

# Active queries
psql -d hydraskript -c "SELECT * FROM pg_stat_activity WHERE state = 'active';"
```

### Performance Monitoring

Consider integrating:
- Sentry (error tracking)
- New Relic or Datadog (APM)
- Prometheus + Grafana (metrics)

---

## 🔄 Backup & Recovery

### Database Backup

```bash
# Create backup
pg_dump hydraskript > backup_$(date +%Y%m%d).sql

# Restore backup
psql hydraskript < backup_20251022.sql
```

### Automated Daily Backups

Add to crontab:
```bash
0 2 * * * pg_dump hydraskript > /backups/hydraskript_$(date +\%Y\%m\%d).sql
```

---

## 🚨 Troubleshooting

### Common Issues

**Issue: Database connection failed**
```bash
# Check PostgreSQL is running
sudo systemctl status postgresql

# Test connection
psql -d hydraskript -U username
```

**Issue: API keys not working**
```bash
# Verify environment variables are loaded
cd backend
source venv/bin/activate
python -c "import os; print(os.getenv('OPENAI_API_KEY'))"
```

**Issue: Rate limiting too strict**
Edit `config.py` to adjust rate limits

**Issue: Out of memory**
Increase database pool size in `config.py` or add more RAM

---

## 📞 Support & Maintenance

### Health Check Endpoint

```bash
curl http://localhost:8000/api/health
```

Expected response:
```json
{
  "status": "healthy",
  "version": "2.0.0",
  "database": "connected"
}
```

### Updating the Application

```bash
# Pull latest changes
git pull origin main

# Update backend dependencies
cd backend
pip install -r requirements.txt --upgrade

# Update frontend dependencies
cd ../frontend
npm install

# Restart services
docker-compose restart
```

---

## 🎯 Performance Optimization

### Recommended Production Settings

**Database:**
- Connection pool: 20-50 connections
- Enable query caching
- Add indexes on frequently queried columns

**API:**
- Enable response compression
- Use CDN for static assets
- Enable Redis caching

**Rate Limiting:**
- Adjust based on traffic patterns
- Monitor abuse patterns
- Implement IP whitelisting for trusted clients

---

## 📝 Additional Resources

- [HYDRASKRIPT Requirements](hydraskript_requirements.md)
- [Audit Report](hydraskript_audit.md)
- [Enhancement Plan](ENHANCEMENT_PLAN.md)
- [API Documentation](API_DOCUMENTATION.md) (to be created)

---

## ✅ Post-Deployment Checklist

After deploying to production:

- [ ] Test user registration
- [ ] Test user login
- [ ] Test book generation with different types
- [ ] Test all export formats (PDF, DOCX, EPUB, TXT)
- [ ] Test payment processing
- [ ] Verify rate limiting works
- [ ] Check error handling
- [ ] Monitor logs for errors
- [ ] Test database backups
- [ ] Verify SSL certificates
- [ ] Test on mobile devices
- [ ] Run security scan
- [ ] Set up monitoring alerts
- [ ] Document any custom configurations

---

**Last Updated:** October 22, 2025
**Version:** 2.0.0
