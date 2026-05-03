import os
import logging
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import engine, Base
from . import database
from .routers import taggers, tweets, x_users, tags, keywords, log, banned_taggers, tweets_pool, prediction
import joblib
from sentence_transformers import SentenceTransformer
import os

app = FastAPI()
logger = logging.getLogger(__name__)

sbert_logits_classifier = None
sbert_model = None

# CORS Configuration
# Get allowed origins from environment variable
# Default includes both production frontend URLs
origins_env = os.getenv("CORS_ALLOW_ORIGINS", "https://mes-practicum-tagging.up.railway.app,http://localhost:8080")
allow_origins = [o.strip() for o in origins_env.split(",") if o.strip()]

# If explicitly set to "*", use it without credentials for development
if allow_origins == ["*"]:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_credentials=False,
        allow_methods=["*"],
        allow_headers=["*"],
    )
else:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=allow_origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

app.include_router(taggers.router)
app.include_router(tweets.router)
app.include_router(x_users.router)
app.include_router(tags.router)
app.include_router(keywords.router)
app.include_router(log.router)
app.include_router(banned_taggers.router)
app.include_router(tweets_pool.router)
app.include_router(prediction.router)


@app.get("/")
def root():
    return {"message": "FastAPI + Supabase PostgreSQL ready! backend server for communicating tweets_db"}


@app.on_event("startup")
def on_startup():
    try:
        database.ensure_tags_indexes()

        global sbert_logits_classifier, sbert_model

        # backend-server/app
        BASE_DIR = os.path.dirname(__file__)

        classifier_path = os.path.join(
            BASE_DIR,
            "models",
            "classify_models",
            "logits_sbert_classifier.pkl"
        )

        embedding_path = os.path.join(
            BASE_DIR,
            "models",
            "embedding_models",
            "sbert_model"
        )

        print("Loading classifier from:", classifier_path)
        print("Loading embedding model from:", embedding_path)

        app.state.classifier = joblib.load(classifier_path)
        app.state.sbert_model = SentenceTransformer(embedding_path)

        print("✅ Models loaded successfully")

    except Exception as exc:
        logger.warning("Failed to initialize startup: %s", exc)