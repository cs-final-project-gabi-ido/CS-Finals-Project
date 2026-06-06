# CS-Finals-Project - Complete Setup & Documentation Guide

Welcome to the CS-Finals-Project documentation! This guide will help you set up and understand all components of the end-to-end research system for collecting, labeling, and modeling X posts.

##  Project Overview

This project is an end-to-end research system that:
- Collects X posts (tweets) related to fear of Islam and Muslim supremacy narratives
- Uses a human-in-the-loop tagging workflow with quality controls
- Applies ML models for automated prediction at scale
- Provides analytics and admin tools for conflict resolution

##  Documentation Structure

Choose the guide that matches your role or task:

### 1. **[Apify Setup Guide](./07_APIFY_SETUP_GUIDE.md)**
   **For:** Setting up Apify for scraping X posts and collecting tweet data
   - Creating an Apify account and API token
   - Configuring tweet collection tasks
   - Running tasks and exporting data
   - Integrating with the project pipeline
   
   **Read this if:** You need to set up data collection from X or configure new tweet scraping tasks.

### 2. **[Database & Files Structure](./01_DATABASE_AND_FILES.md)**
   **For:** Understanding the data organization, database schema, and file structure
   - PostgreSQL/Supabase database tables
   - DataBase_Files folder structure
   - Tagged datasets
   - Crawler data organization
   
   **Read this if:** You need to understand where data is stored, how tables are organized, or how to work with the files folder.

### 3. **[Integration Scripts Guide](./02_INTEGRATION_SCRIPTS.md)**
   **For:** Understanding the data pipeline from Apify to the Database
   - How to fetch data from Apify
   - Processing and filtering tweets
   - Uploading tweets to the backend API
   - Assigning tweets to taggers
   
   **Read this if:** You need to ingest new data, run integration scripts, or understand the ETL pipeline.

### 4. **[Backend Server Setup](./03_BACKEND_SETUP.md)**
   **For:** Setting up and running the FastAPI backend server
   - Prerequisites and environment setup
   - Local development configuration
   - Docker deployment
   - API endpoints and routers
   - Troubleshooting
   
   **Read this if:** You need to run the backend server locally or deploy it to production.

### 5. **[Frontend Setup Guide](./04_FRONTEND_SETUP.md)**
   **For:** Setting up and running the React frontend application
   - Prerequisites and dependencies
   - Local development setup
   - Building for production
   - Cypress testing
   - Frontend components overview
   
   **Read this if:** You're working on the tagging interface, admin dashboard, or analytics pages.

### 6. **[ML Models & Prediction Guide](./05_ML_MODELS_AND_PREDICTION.md)**
   **For:** Understanding, training, and using ML models for predictions
   - Available models (SBERT + Logistic Regression, SVM, RoBERTa, etc.)
   - Loading pre-trained models
   - Making predictions on new data
   - Model scripts and notebooks
   
   **Read this if:** You need to make predictions, retrain models, or experiment with ML approaches.

### 7. **[ML Prediction Script - Quick Start](./06_PREDICTION_SCRIPT_GUIDE.md)**
   **For:** Using the ready-made prediction script
   - Loading SBERT model and classifier
   - Running predictions on CSV data
   - Understanding the script output
   
   **Read this if:** You just want to quickly load a CSV and get predictions without understanding the ML internals.

---

##  Quick Start by Role

### I'm a **Frontend Developer**
1. Start with [Frontend Setup Guide](./04_FRONTEND_SETUP.md)
2. Review [Database & Files](./01_DATABASE_AND_FILES.md) to understand the data structure
3. Check [Backend Setup](./03_BACKEND_SETUP.md) to know how to run the backend

### I'm a **Backend Developer**
1. Start with [Backend Server Setup](./03_BACKEND_SETUP.md)
2. Review [Database & Files](./01_DATABASE_AND_FILES.md) for schema understanding
3. Check [Integration Scripts](./02_INTEGRATION_SCRIPTS.md) for data flow

### I'm a **Data Engineer / DevOps**
1. Start with [Apify Setup Guide](./07_APIFY_SETUP_GUIDE.md) for data collection
2. Study [Integration Scripts Guide](./02_INTEGRATION_SCRIPTS.md) for ETL pipeline
3. Read [Database & Files](./01_DATABASE_AND_FILES.md) for storage structure
4. Review [Backend Setup](./03_BACKEND_SETUP.md) for deployment

### I'm an **ML Researcher / Data Scientist**
1. Start with [ML Models & Prediction Guide](./05_ML_MODELS_AND_PREDICTION.md)
2. Use [ML Prediction Script Guide](./06_PREDICTION_SCRIPT_GUIDE.md) for quick predictions
3. Review [Database & Files](./01_DATABASE_AND_FILES.md) for dataset access

### I'm a **Project Manager / Researcher**
1. Review [Apify Setup Guide](./07_APIFY_SETUP_GUIDE.md) to understand data collection
2. Read [Database & Files](./01_DATABASE_AND_FILES.md) to understand data storage
3. Review [Integration Scripts](./02_INTEGRATION_SCRIPTS.md) for the workflow
4. Check all guides for a complete overview

---

##  Complete End-to-End Workflow

```
1. Apify Dataset
   ↓
2. Integration Scripts (fetch + filter)
   ↓
3. Backend API (FastAPI)
   ↓
4. Supabase PostgreSQL Database
   ↓
5. Frontend Tagging UI (taggers label tweets)
   ↓
6. Admin UI (conflict resolution)
   ↓
7. Analytics Dashboard
   ↓
8. ML Training (create models)
   ↓
9. Trained Classifier
   ↓
10. Prediction Endpoint (/predict)
```

---

##  System Components

| Component | Location | Technology | Purpose |
|-----------|----------|-----------|---------|
| Frontend | `frontend/` | React 18, Vite | Tagging UI, Admin panel, Analytics |
| Backend | `backend-server/app/` | FastAPI, SQLAlchemy | API, CRUD, Prediction |
| Database | Supabase | PostgreSQL | Data storage |
| Integration | `integration-scripts/` | Python | Apify → Database ETL |
| ML Models | `ML models/` | scikit-learn, Transformers | Training & predictions |
| Data Files | `files/` | CSV | Datasets, DB backups |

---

##  Prerequisites for Full Setup

- **Python** 3.11+
- **Node.js** 16+ (for frontend)
- **PostgreSQL** 12+ (or Supabase account)
- **Git**
- **Docker** (optional, for containerized deployment)

---

##  Need Help?

Each guide has a **Troubleshooting** section. If you're stuck:
1. Check the troubleshooting section of the relevant guide
2. Review the error logs
3. Check the GitHub repository issues
4. Contact the project authors: @Gavriel-Cohen, @idoamar2609

---

##  Document Versions & Updates

- **Created:** June 2026
- **Last Updated:** June 2026
- **Project Repository:** https://github.com/Gavriel-Cohen/CS-Finals-Project.git

---

## Next Steps

Choose your starting guide above and begin! 🚀
