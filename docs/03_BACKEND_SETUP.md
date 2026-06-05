# Backend Server Setup Guide

This guide is the full version. For a quick reference, see the backend's own [SETUP_GUIDE.md](../backend-server/SETUP_GUIDE.md).

---

## Overview

The Backend is a **FastAPI** REST API that manages:
- Tweet storage and retrieval
- Tagging workflow (assigning tweets to taggers)
- Conflict detection and resolution
- ML model predictions
- CORS configuration for frontend

**Location:** `backend-server/`
**Framework:** FastAPI
**Database:** PostgreSQL (Supabase)

---

## 📋 Prerequisites

- Python 3.11+
- PostgreSQL 12+ (or Supabase account)
- pip (Python package manager)

---

## 🚀 Quick Start

```bash
# 1. Navigate to backend directory
cd backend-server

# 2. Create virtual environment
python -m venv .venv
.venv\Scripts\activate  # Windows
source .venv/bin/activate  # macOS/Linux

# 3. Install dependencies
pip install -r requirements.txt

# 4. Create .env file
cp .env.example .env
# Edit .env with your DATABASE_URL

# 5. Run server
uvicorn app.main:app --reload

# 6. Access API
# Swagger UI: http://localhost:8000/docs
# ReDoc: http://localhost:8000/redoc
```

---

## 🔧 Configuration

### Environment Variables

Create `.env` in `backend-server/`:

```env
# Required: PostgreSQL Connection String (Supabase)
DATABASE_URL=postgresql://postgres:password@project.supabase.co:5432/postgres

# Optional: CORS Origins (comma-separated)
CORS_ALLOW_ORIGINS=http://localhost:8080,https://your-frontend.com

# Optional: Logging level
LOG_LEVEL=INFO

# Optional: API Host/Port
API_HOST=0.0.0.0
API_PORT=8000
```

**Example for local development:**
```env
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/tweets_db
CORS_ALLOW_ORIGINS=http://localhost:5173,http://localhost:8080
LOG_LEVEL=DEBUG
```

### CORS Configuration

CORS is configured dynamically based on `CORS_ALLOW_ORIGINS`:

```python
# Development (allow all origins)
CORS_ALLOW_ORIGINS=*

# Production (specific origins)
CORS_ALLOW_ORIGINS=https://frontend.com,https://api.example.com

# In code (main.py)
origins_env = os.getenv("CORS_ALLOW_ORIGINS", "http://localhost:8080")
allow_origins = [o.strip() for o in origins_env.split(",")]
```

---

## 📦 Project Structure

```
backend-server/
├── app/
│   ├── main.py              # FastAPI app setup
│   ├── database.py          # Database connection
│   ├── models.py            # SQLAlchemy models
│   ├── schemas.py           # Pydantic schemas
│   ├── models/
│   │   ├── classify_models/ # ML models directory
│   │   └── embedding_models/
│   └── routers/             # API route handlers
│       ├── tags.py
│       ├── tweets.py
│       ├── taggers.py
│       ├── keywords.py
│       ├── prediction.py
│       ├── log.py
│       └── [others]
├── requirements.txt
├── Dockerfile
├── .env.example
└── SETUP_GUIDE.md
```

---

## 🛣️ API Routers

The backend includes these main routers (all integrated in `app/main.py`):

### 1. **tweets.py** - Tweet Management
```
GET    /tweets/              - Get all tweets
POST   /tweets/              - Create single tweet
POST   /tweets/bulk          - Create multiple tweets
GET    /tweets/{tweet_id}    - Get specific tweet
```

### 2. **tags.py** - Tagging Workflow
```
GET    /tags/                - Get all tags
GET    /tags/pending         - Get untagged tweets
POST   /tags/assign          - Assign tweet to tagger
GET    /tags/conflicts       - Get conflicted tags
POST   /tags/resolve         - Expert conflict resolution
```

### 3. **taggers.py** - Tagger Management
```
GET    /taggers/             - Get all taggers
POST   /taggers/             - Create new tagger
GET    /taggers/{tagger_id}  - Get specific tagger
PUT    /taggers/{tagger_id}  - Update tagger
```

### 4. **keywords.py** - Feature Vocabulary
```
GET    /keywords/            - Get all keywords
POST   /keywords/            - Add new keyword
DELETE /keywords/{keyword_id} - Remove keyword
```

### 5. **prediction.py** - ML Predictions
```
POST   /predict/             - Predict on new tweets
POST   /predict/batch        - Batch predictions
```

### 6. **x_users.py** - Author Metadata
```
GET    /users/               - Get all users
POST   /users/bulk           - Add multiple users
```

### 7. **log.py** - Activity Logging
```
GET    /logs/                - Get all activity logs
GET    /logs/tagger/{id}     - Get tagger's activity
```

---

## 🔌 Database Connection

### Supabase Setup

1. Create account at https://supabase.com
2. Create new project
3. Get connection details from "Settings → Database"

```env
# Format: postgresql://user:password@host:port/database
DATABASE_URL=postgresql://postgres:your_password@abc123.supabase.co:5432/postgres
```

### Local PostgreSQL Setup

If using local PostgreSQL instead of Supabase:

```bash
# Start PostgreSQL service
# Windows: use Services app or run: net start PostgreSQL-14
# macOS: brew services start postgresql

# Create database
createdb tweets_db

# Connection string
DATABASE_URL=postgresql://postgres:password@localhost:5432/tweets_db
```

---

## 🤖 ML Models

The backend loads two pre-trained models automatically:

### 1. **Sentence-BERT Model**
Generates embeddings from tweet text

```python
from sentence_transformers import SentenceTransformer

model = SentenceTransformer('all-MiniLM-L6-v2')
embeddings = model.encode(["tweet text 1", "tweet text 2"])
```

### 2. **Logistic Regression Classifier**
Classifies tweets (POSITIVE/NEGATIVE)

```python
import joblib

classifier = joblib.load('app/models/classify_models/logits_sbert_classifier.pkl')
predictions = classifier.predict(embeddings)
```

**Loading in app:**

```python
# In app/main.py
from sentence_transformers import SentenceTransformer
import joblib

sbert_model = SentenceTransformer('all-MiniLM-L6-v2')
sbert_logits_classifier = joblib.load('app/models/classify_models/logits_sbert_classifier.pkl')
```

---

## 📊 Database Initialization

The database schema is automatically created on first run through SQLAlchemy models.

**To manually create tables:**

```bash
# From backend-server directory
python -c "
from app.database import engine, Base
Base.metadata.create_all(bind=engine)
print('Tables created successfully')
"
```

**To check if tables exist:**

```bash
psql -U postgres -h localhost -d tweets_db -c "\dt"
```

---

## 🚀 Running the Server

### Development Mode (with auto-reload)

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

- Auto-restarts on code changes
- Debug mode enabled
- Interactive API docs at `http://localhost:8000/docs`

### Production Mode

```bash
uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 4
```

- Multiple worker processes
- Better performance
- Recommended for production

### With Environment File

```bash
# Linux/macOS
export $(cat .env | xargs) && uvicorn app.main:app --reload

# Windows PowerShell
Get-Content .env | ForEach-Object { $parts = $_ -split '='; if ($parts.Count -eq 2) { [Environment]::SetEnvironmentVariable($parts[0], $parts[1]) } }
uvicorn app.main:app --reload
```

---

## 🐳 Docker Deployment

### Build Docker Image

```bash
cd backend-server
docker build -t backend-server:latest .
```

### Run Docker Container

```bash
docker run -p 8000:8000 \
  -e DATABASE_URL=postgresql://user:password@host:5432/db \
  -e CORS_ALLOW_ORIGINS=https://frontend.com \
  backend-server:latest
```

### Docker Compose (Optional)

Create `docker-compose.yml` in project root:

```yaml
version: '3.8'

services:
  backend:
    build: ./backend-server
    ports:
      - "8000:8000"
    environment:
      - DATABASE_URL=postgresql://postgres:password@db:5432/tweets_db
      - CORS_ALLOW_ORIGINS=http://frontend:5173
    depends_on:
      - db

  frontend:
    build: ./frontend
    ports:
      - "5173:5173"
    depends_on:
      - backend

  db:
    image: postgres:15
    environment:
      POSTGRES_PASSWORD: password
      POSTGRES_DB: tweets_db
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
```

Run with:
```bash
docker-compose up
```

---

## ✅ Testing the API

### 1. Check Server Status

```bash
curl http://localhost:8000/
```

### 2. Access Swagger UI

Visit: `http://localhost:8000/docs`

### 3. Test GET Endpoint

```bash
curl http://localhost:8000/tweets/
```

### 4. Test POST Endpoint (Create Tweet)

```bash
curl -X POST http://localhost:8000/tweets/ \
  -H "Content-Type: application/json" \
  -d '{
    "tweet_id": "123456789",
    "content": "Sample tweet",
    "author_id": "user123",
    "created_at": "2024-01-15T10:30:00Z"
  }'
```

### 5. Test Prediction Endpoint

```bash
curl -X POST http://localhost:8000/predict/ \
  -H "Content-Type: application/json" \
  -d '{
    "texts": ["Tweet text to predict"],
    "threshold": 0.5
  }'
```

---

## 🚨 Troubleshooting

### Issue: `ModuleNotFoundError: No module named 'fastapi'`
**Solution:**
```bash
pip install -r requirements.txt
```

### Issue: `psycopg2.OperationalError: could not connect to server`
**Solution:**
- Verify PostgreSQL is running
- Check DATABASE_URL is correct
- Test connection:
  ```bash
  psql $DATABASE_URL
  ```

### Issue: Port 8000 already in use
**Solution:**
```bash
# Kill process on port 8000 (Windows)
netstat -ano | findstr :8000
taskkill /PID <PID> /F

# Or use different port
uvicorn app.main:app --port 8001
```

### Issue: CORS errors in frontend
**Solution:**
- Check `CORS_ALLOW_ORIGINS` includes frontend URL
- For development: `CORS_ALLOW_ORIGINS=*`
- For production: specific URLs only

### Issue: Models not loading
**Solution:**
- Check model files exist:
  ```bash
  ls app/models/classify_models/
  ls app/models/embedding_models/
  ```
- Check file permissions
- Check logs for errors

### Issue: Database tables not created
**Solution:**
```bash
python -c "from app.database import engine, Base; Base.metadata.create_all(bind=engine)"
```

---

## 📈 Monitoring & Logging

### Enable Debug Logging

```env
LOG_LEVEL=DEBUG
```

### View Server Logs

```bash
# Running server will output logs to console
# For file logging, redirect:
uvicorn app.main:app --reload 2>&1 | tee server.log
```

### Monitor Database

```python
# Check database connections
from app.database import SessionLocal

db = SessionLocal()
print(db.connection())
```

---

## 🔒 Security Best Practices

1. **Never commit .env to Git:**
   ```bash
   echo ".env" >> .gitignore
   ```

2. **Use strong database passwords** (especially for Supabase in production)

3. **Restrict CORS origins** in production:
   ```env
   CORS_ALLOW_ORIGINS=https://your-domain.com
   ```

4. **Use HTTPS in production**

5. **Keep dependencies updated:**
   ```bash
   pip install --upgrade -r requirements.txt
   ```

---

## 📚 Related Documentation

- **Database Schema:** See [Database & Files Guide](./01_DATABASE_AND_FILES.md)
- **Integration Pipeline:** See [Integration Scripts Guide](./02_INTEGRATION_SCRIPTS.md)
- **Frontend:** See [Frontend Setup Guide](./04_FRONTEND_SETUP.md)

---

**Last Updated:** June 2026
