# X Narrative Classifier: End-to-End NLP Research System

An end-to-end system for **collecting, labeling and classifying X (Twitter) posts**. It was built as a final project for a B.Sc. in Computer Science at Bar-Ilan University.

The project supports academic research into Islam-related narratives in UK-based X posts, such as fear of Islam, "Muslim supremacy" claims and references to Sharia law. The goal: build a labeled dataset with human experts, then train a classifier that scores new posts automatically, so that collection can scale.

**Authors:** [Gavriel Cohen](https://github.com/Gavriel-Cohen), [Ido Amar](https://github.com/idoamar2609)

<!-- TODO: add a screenshot or GIF of the tagger UI here, e.g. docs/tagger-ui.png -->

---

## Results at a glance

| | |
|---|---|
| **Labeled dataset** | 2,705 posts, each labeled by two taggers, with expert adjudication of disagreements |
| **Posts scored by the model** | ~20,700 |
| **Production model** | SBERT embeddings + logistic regression, served from a FastAPI `/predict` endpoint |
| **Positive-class recall / precision** | **0.99 / 0.74** (validation set, n = 541) |

We set the bar for a usable model before comparing: **recall ≥ 85%**, so that relevant posts are not missed, while keeping **precision ≥ 70%**, so that no more than 30% of flagged posts are noise. The SBERT model was the only one that met both targets.

### Model comparison (positive class, validation set)

| Model | Precision | Recall | F1 |
|---|---|---|---|
| TF-IDF + logistic regression | 0.61 | 0.91 | 0.73 |
| RoBERTa embeddings + logistic regression | 0.58 | 0.81 | 0.68 |
| SVM | 0.79 | 0.74 | 0.76 |
| **SBERT embeddings + logistic regression (deployed)** | **0.74** | **0.99** | **0.85** |

Notebooks for every model are in [`ml_models/`](./ml_models). We also tried back-translation data augmentation (EN→FR→EN, EN→AR→EN with MarianMT). We judged it not relevant for production.

---

## Architecture

```
Apify (X scraper)
  -> integration-scripts      fetch, filter, load
    -> FastAPI backend        deployed on Railway, Docker
      -> PostgreSQL           Supabase
        -> React tagger UI    two taggers per post
        -> React admin UI     expert resolves conflicts, analytics
        -> ML notebooks       training and evaluation
          -> SBERT classifier -> /predict endpoint
```

| Layer | Stack |
|---|---|
| Backend | FastAPI, SQLAlchemy, Pydantic, PostgreSQL (Supabase), Docker, Railway |
| Frontend | React 18, React Router, React Query, Bootstrap, Highcharts, Vite, Cypress (E2E) |
| Data ingestion | Python, Apify client, requests |
| ML | scikit-learn, SentenceTransformers, Hugging Face Transformers, PyTorch |

### Labeling protocol and quality control

- Each post goes to **two taggers**, who label it POSITIVE, NEGATIVE or UNSURE. A POSITIVE label also needs one or more keywords from a controlled list.
- A disagreement or an UNSURE label marks the post as a **conflict**. An expert then sets the final label in the admin UI.
- All tagger and expert actions are logged. The admin analytics show coverage, label distribution per tagger, and each tagger's error rate against expert labels.

---

## Repository layout

| Path | Contents |
|---|---|
| `backend-server/` | FastAPI app: CRUD routers, tag assignment, conflict queries, `/predict` endpoint, model artifacts |
| `frontend/` | React tagger UI, admin UI, analytics dashboard, Cypress tests |
| `integration-scripts/` | Apify → backend ETL scripts and tagger assignment |
| `ml_models/` | Training and evaluation notebooks for each model, data augmentation |
| `docs/` | Detailed setup guides (see below) |
| `final project report.pdf` | Full project report (Hebrew) |

## Setup

Detailed guides are in [`docs/`](./docs/README.md):
[Database & files](./docs/01_DATABASE_AND_FILES.md) ·
[Integration scripts](./docs/02_INTEGRATION_SCRIPTS.md) ·
[Backend](./docs/03_BACKEND_SETUP.md) ·
[Frontend](./docs/04_FRONTEND_SETUP.md) ·
[ML models & prediction](./docs/05_ML_MODELS_AND_PREDICTION.md) ·
[Railway deployment](./docs/06_RAILWAY_PROJECT_GUIDE.md) ·
[Apify](./docs/07_APIFY_SETUP_GUIDE.md)

**Quick start (local)**

```bash
# Backend (Python 3.11)
cd backend-server
pip install -r requirements.txt
export DATABASE_URL=postgresql://...      # your PostgreSQL connection string
uvicorn app.main:app --reload --port 8000

# Frontend (Node 20)
cd frontend
npm install
VITE_API_BASE_URL=http://localhost:8000 npm run dev   # serves on :8080

# E2E tests
npm run test:e2e:run
```

Both the backend and the frontend have Dockerfiles: the backend serves on port 8000 and the frontend on port 8080.

## Known limitations

- **Authentication is minimal.** Taggers log in with their tagger ID only. This was enough for a closed research group, but a public deployment would need real authentication.
- **Narrow training data.** The classifier was trained on UK-based English posts from a specific time window, so it may not work as well on other regions or periods.
