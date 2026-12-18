# X Narrative Classifier: End-to-End NLP Research System

An end-to-end system for **collecting, labeling and classifying X (Twitter) posts**. It was built as a final project for a B.Sc. in Computer Science at Bar-Ilan University.

The project supports academic research into Islam-related narratives in UK-based X posts, such as fear of Islam, "Muslim supremacy" claims and references to Sharia law. The goal: build a labeled dataset with human experts, then train a classifier that scores new posts automatically, so that collection can scale.

**Authors:** [Gavriel Cohen](https://github.com/Gavriel-Cohen), [Ido Amar](https://github.com/idoamar2609)

<!-- TODO: add a screenshot or GIF of the tagger UI here, e.g. docs/tagger-ui.png -->

---

## Published research

The data pipeline and the classifier from this project were used in a peer-reviewed paper:

> Alshech, E., & Sofer, Y. Y. (2026). *A Qualitative and Quantitative Approach to Studying the Public Mood (Zeitgeist): What Frightens British People About Islam in the UK?* **Religions, 17**(11), 1319. https://doi.org/10.3390/rel17111319 ([PDF](./docs/Alshech_Sofer_2026_Religions_17_1319.pdf), open access, CC BY)

The paper credits the Bar-Ilan Computer Science students who developed the model. Appendices A–B describe how the model was built and validated.

## Results at a glance

| | |
|---|---|
| **Human-labeled posts** | 1,705 posts labeled over 5 rounds by 17 trained annotators. Each post was labeled by two annotators, and an expert decided every conflict. |
| **Training dataset** | 2,705 posts: 728 positive and 1,977 negative, including 1,000 LLM-assisted negative examples |
| **Production model** | SBERT embeddings + logistic regression, served from a FastAPI `/predict` endpoint on Railway |
| **Test performance** | Accuracy 0.89 · recall 0.95 · precision 0.73 · F1 0.82 · **ROC-AUC 0.95** |
| **In production** | Scored ~20,000 newly collected posts. Expert review of a 175-post sample found 92–95.5% precision for scores above 0.70. |

Before comparing models, we set the bar for a usable model: **recall ≥ 0.85**, so that relevant posts are not missed, while keeping **precision ≥ 0.70**, so that no more than 30% of flagged posts are noise.

### Model comparison

The table shows positive-class metrics, averaged over four repeated 70/10/20 train/validation/test splits.

| Model | Accuracy | Recall | Precision | F1 |
|---|---|---|---|---|
| **SBERT + logistic regression (deployed)** | **0.89** | **0.95** | **0.73** | **0.82** |
| RoBERTa + logistic regression | 0.88 | 0.87 | 0.72 | 0.79 |
| TF-IDF + logistic regression | 0.81 | 0.91 | 0.61 | 0.72 |
| SVM + TF-IDF | 0.87 | 0.75 | 0.77 | 0.76 |
| Grok (off-the-shelf LLM benchmark) | 0.80 | 0.97 | 0.58 | 0.73 |

SBERT and RoBERTa both met the targets, and SBERT had the best overall balance between them. A general-purpose LLM (Grok) found more of the relevant posts but let in far more noise. That made it less useful for building a clean research corpus.

Notebooks for every model are in [`ml_models/`](./ml_models). We also tried back-translation data augmentation (EN→FR→EN, EN→AR→EN with MarianMT). It lowered validation performance, so we did not keep it.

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
| `docs/Alshech_Sofer_2026_Religions_17_1319.pdf` | Published paper that uses this system (Religions, 2026) |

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
