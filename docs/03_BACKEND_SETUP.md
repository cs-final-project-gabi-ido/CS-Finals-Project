# Backend Server Setup Guide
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

## 📚 Related Documentation

- **Database Schema:** See [Database & Files Guide](./01_DATABASE_AND_FILES.md)
- **Integration Pipeline:** See [Integration Scripts Guide](./02_INTEGRATION_SCRIPTS.md)
- **Frontend:** See [Frontend Setup Guide](./04_FRONTEND_SETUP.md)

---

**Last Updated:** June 2026
