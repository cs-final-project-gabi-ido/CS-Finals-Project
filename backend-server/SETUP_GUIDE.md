# Backend Server - Setup Guide

---

## Prerequisites

### Python
- Python 3.11 or higher
- `pip` - Python package manager

### Database
- PostgreSQL 12 or higher
- Connection string (DATABASE_URL)

### ML Models
- Sentence Transformers models (loaded automatically)
- Scikit-learn models (joblib format)
- Torch/PyTorch

---

## 🚀 Local Development Setup

### 1. Clone the Repository and Navigate
```bash
git clone https://github.com/Gavriel-Cohen/CS-Finals-Project.git
cd CS-Finals-Project/backend-server
```

### 2. Create Virtual Environment
```bash
# Windows
python -m venv .venv
.venv\Scripts\activate

# macOS/Linux
python3 -m venv .venv
source .venv/bin/activate
```

### 3. Install Dependencies
```bash
pip install --upgrade pip
pip install -r requirements.txt
```

### 4. Set Environment Variables

Create a `.env` file in the `backend-server/` directory:

```env
# Database Configuration
DATABASE_URL=postgresql://username:password@localhost:5432/dbname

# CORS Configuration (optional)
CORS_ALLOW_ORIGINS=http://localhost:8080,https://your-frontend-url.com


**Example for local development:**
```env
DATABASE_URL=postgresql://postgres:password@localhost:5432/tweets_db
CORS_ALLOW_ORIGINS=*
```

### 5. Set Up Database

```bash
# Create new database in PostgreSQL
psql -U postgres
CREATE DATABASE tweets_db;
\q
# notice that all of our raw DB tables located in our git in:
https://github.com/cs-final-project-gabi-ido/CS-Finals-Project/tree/main/files/DataBase_Files
```

### 6. Run the Server Locally

```bash
uvicorn app.main:app --reload
```

The API server will be available at: `http://localhost:8000`
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`


## 📦 Routers/Endpoints

The Backend includes the following routers:

| Router | Description |
|--------|-------------|
| `taggers.py` | Manage taggers |
| `tweets.py` | Manage tweets |
| `x_users.py` | Manage X/Twitter users |
| `tags.py` | Manage tags |
| `keywords.py` | Manage keywords |
| `log.py` | Manage logs |
| `banned_taggers.py` | Manage banned taggers |
| `tweets_pool.py` | Manage tweets pool |
| `prediction.py` | Prediction model |

All routers are integrated in the `app/main.py` file.

---

## 🔧 Configuration

### CORS
The server supports dynamic CORS configuration via `CORS_ALLOW_ORIGINS`:

```env
# Development (all origins)
CORS_ALLOW_ORIGINS=*

# Production (specific origins)
CORS_ALLOW_ORIGINS=https://frontend-url.com,https://api.example.com
```

### Database Connection
- Ensure PostgreSQL server is running
- Verify that DATABASE_URL is correct
- Ensure user has proper database permissions
- Ensure all names on your database match the names in the models.py
---

## 📚 ML Models

The server uses two ML models:
1. **Sentence-BERT Model** - for generating embeddings
2. **Logistic Regression Classifier** - for predictions

Models are loaded automatically when the server starts.


## 🎯 Quick Start Summary

```bash
# 1. Setup environment
python -m venv .venv
.venv\Scripts\activate  # Windows
source .venv/bin/activate  # macOS/Linux

# 2. Install dependencies
pip install -r requirements.txt

# 3. Create .env file with DATABASE_URL

# 4. Run server
uvicorn app.main:app --reload

# 5. Access at http://localhost:8000/docs
```

---
