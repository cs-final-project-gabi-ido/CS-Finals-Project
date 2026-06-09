# CS-Finals-Project

End-to-end research system for collecting, labeling, and modeling X posts related to fear of Islam, Muslim supremacy narratives, Sharia law references, and similar themes. The project combines a human-in-the-loop tagging workflow, conflict resolution, analytics, and ML experimentation to support scalable, high-quality datasets for academic research.

Repository link: [https://github.com/Gavriel-Cohen/CS-Finals-Project.git](https://github.com/cs-final-project-gabi-ido/CS-Finals-Project.git)

Authors: @Gavriel-Cohen, @idoamar2609

## Research Question and Goals

Primary question: Can we build a reliable model that predicts whether UK-based X posts contain content related to fear of Islam, Muslim supremacy, Sharia law, or related themes, at a confidence level high enough to scale research collection?

Goals:
- Build a rigorous tagging pipeline with quality controls (two taggers per tweet plus expert adjudication).
- Create a clean, structured dataset suitable for ML experimentation and academic analysis.
- Provide analytics for tagging progress, agreement, and error patterns.
- Deploy a prediction endpoint for scoring new content at scale.

##  Documentation

**For detailed setup and development guides, see [docs/README.md](./docs/README.md) with links to:**

1. [Apify Setup Guide](./docs/07_APIFY_SETUP_GUIDE.md) - Configure Apify for tweet collection
2. [Integration Scripts Guide](./docs/02_INTEGRATION_SCRIPTS.md) - ETL pipeline from Apify to database
3. [Database & Files Structure](./docs/01_DATABASE_AND_FILES.md) - Schema and data organization
4. [Backend Server Setup](./docs/03_BACKEND_SETUP.md) - FastAPI deployment
5. [Frontend Setup Guide](./docs/04_FRONTEND_SETUP.md) - React development
6. [Railway Project Guide](./docs/06_RAILWAY_PROJECT_GUIDE.md) - Railway deployment
7. [ML Models & Prediction Guide](./docs/05_ML_MODELS_AND_PREDICTION.md) - Training and inference

## End-to-End Workflow

```
Apify dataset
	-> Integration service (fetch + filter)
		-> Backend API (FastAPI deployed by railway) 
			-> Supabase PostgreSQL
				-> Tagger UI (labels + features)
				-> Admin UI (conflict resolution)
				-> Analytics (quality and progress)
				-> ML notebooks (training + evaluation)
					-> Trained classifier
						-> Prediction endpoint (/predict)
```

## System Architecture

### Frontend (Tagging + Admin)
Location: frontend/

Main flows:
- Tagger login by ID.
- Taggers receive their assigned tweet batch and label each tweet as POSITIVE, NEGATIVE, or UNSURE.
- POSITIVE labels require selecting one or more keywords (features) from a controlled list.
- Admin interface shows conflicts (disagreement or UNSURE) and collects expert final labels.
- Analytics dashboard provides tagger and dataset summaries.

Tech: React 18, React Router, React Query, Bootstrap, Highcharts, Vite.

### Backend API
Location: backend-server/app/

Responsibilities:
- CRUD for taggers, tweets, tags, keywords, and logs.
- Tag assignment and conflict querying.
- Expert review logging.
- Prediction endpoint using SBERT embeddings + a pre-trained classifier.

Tech: FastAPI, SQLAlchemy, Pydantic, PostgreSQL (Supabase), SentenceTransformers, scikit-learn, joblib.

### Database Schema (Supabase PostgreSQL)
Core tables and roles:
- taggers: Tagger identities and admin flag.
- banned_taggers: Access control for training/eligibility.
- tweets: Raw tweet content and metadata.
- tweets_pool: Candidate pool with model score and tweet date.
- tags: Label slots for two taggers, plus expert adjudication and keywords.
- keywords: Controlled vocabulary for POSITIVE features.
- tags_logs: Tagging activity log.
- expert_reviews: Admin adjudication log.
- x_users: Author metadata.

### Integration Service (Data Ingestion)
Location: integration-service/

Responsibilities:
- Fetch tweets from Apify datasets.
- Map Apify records into the internal tweet schema.
- Apply optional filters (amount, location).
- Push tweets to the backend /tweets/bulk endpoint.

Tech: Python, requests, Apify client, simple interface-based design.

### ML Models and Research Artifacts
Location: ML models/

Includes:
- Back-translation data augmentation (EN->FR->EN, EN->AR->EN) using MarianMT (deemed irrelevant for production).
- RoBERTa embedding + logistic regression experiments.
- SBERT embeddings + logistic regression classifier used by the backend prediction endpoint.
- SVM and other experimental notebooks.

The backend loads model artifacts from backend-server/app/models:
- classify_models/logits_sbert_classifier.pkl
- embedding_models/sbert_model/

### Utilities
- upload_excel_script/: Upload tag labels from Excel into the API for offline workflows.
- data_augmentation_on_all_tweets.ipynb and other notebooks: experimentation and analysis.

## Labeling Protocol and Quality Control

Labels:
- POSITIVE: The tweet contains relevant content (fear of Islam, Muslim supremacy narratives, Sharia law references, etc.). Requires selecting one or more keywords.
- NEGATIVE: The tweet does not contain relevant content.
- UNSURE: Unclear or ambiguous content.

Quality control:
- Each tweet can be assigned to two taggers (first_tagger_id, second_tagger_id).
- If taggers disagree or use UNSURE, the tweet is flagged as a conflict.
- Admins resolve conflicts by setting expert_tag and optional expert keywords.
- Tagger and expert actions are logged in tags_logs and expert_reviews.

## API Overview (Backend)

Base URL: configured by deployment or local server.

Main resources:
- /taggers: tagger lookup and listing
- /banned-taggers: block or allow taggers
- /tweets: tweet CRUD (bulk insert supported)
- /tags: tag assignment, conflict querying, admin override
- /keywords: keyword CRUD
- /logs: tags_logs and expert_reviews
- /tweets_pool: bulk insert and date updates
- /x_users: author metadata
- /predict: SBERT + classifier inference on provided text

## Analytics and Reporting

Admin analytics compute:
- Total tweets and tagging coverage.
- Tagger completion rates and volume.
- POSITIVE/NEGATIVE/UNSURE distribution by tagger.
- Mistakes per tagger compared to expert_tag.
- Open conflicts requiring admin review.

## Setup and Local Development

### Prerequisites
- Python 3.11 (backend and integration-service)
- Node.js 20 (frontend)
- PostgreSQL database (Supabase recommended)

### Backend (FastAPI)
From backend-server/:
1. Create and activate a Python environment.
2. Install dependencies: pip install -r requirements.txt
3. Set environment variables:
	 - DATABASE_URL (PostgreSQL connection string)
	 - CORS_ALLOW_ORIGINS (comma-separated list; defaults include http://localhost:8080)
4. Run: uvicorn app.main:app --reload --port 8000

### Frontend (React + Vite)
From frontend/:
1. Install dependencies: npm install
2. Set VITE_API_BASE_URL to the backend base URL (for example, http://localhost:8000).
3. Run: npm run dev
	 - Vite dev server runs on port 8080.

### Integration Service (Apify -> DB)
From integration-service/:
1. Install dependencies: pip install -r requirements.txt
2. Update integration-service/constants/postgreSQL_api_constants.py to point to your backend.
3. Run: python main.py
4. Provide an Apify dataset ID when prompted.

### ML Experiments
From ML models/:
1. Install dependencies: pip install -r ml-requirements.txt
2. Use the notebooks and scripts for model training and evaluation.

### Upload Excel Script (Optional)
From upload_excel_script/:
1. Install dependencies: pip install -r requirements.txt
2. Set BASE_URL in upload_excel.py to your backend.
3. Call upload_tags_from_excel(file_path) from a Python shell or add a small CLI wrapper.

## Configuration Summary

Backend:
- DATABASE_URL: PostgreSQL connection string.
- CORS_ALLOW_ORIGINS: CSV of allowed origins (default includes localhost:8080 and production).

Frontend:
- VITE_API_BASE_URL: backend base URL.

Integration service:
- APIFY_DATASET_URL: Apify API template (in constants).
- Backend base URL in postgreSQL_api_constants.py.

## Testing

Frontend E2E tests (Cypress):
- npm run test:e2e
- npm run test:e2e:run

## Docker

Backend: backend-server/Dockerfile builds and runs FastAPI on port 8000.

Frontend: frontend/Dockerfile builds the React app and serves dist on port 8080.

## Repository Layout

Top-level map:
- backend-server/: FastAPI API and ML inference endpoint.
- frontend/: React tagging UI, admin interface, analytics.
- integration-service/: Apify ingestion + repository abstractions.
- ML models/: datasets, notebooks, augmentation scripts.
- upload_excel_script/: optional tag import utility.
- *.ipynb, *.csv: research artifacts and datasets.
