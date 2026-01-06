import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import engine, Base
from .routers import taggers, tweets, x_users, tags, keywords, keywords_in_tweets, log
from contextlib import asynccontextmanager
# ייבוא הפונקציות מקובץ האלסטיק החדש שיצרנו
from .elastic_client import connect_to_elastic, close_elastic_connection

# --- Lifespan: ניהול מחזור חיים נקי ---
@asynccontextmanager
async def lifespan(app: FastAPI):
    # 1. Startup: חיבור לאלסטיק דרך הפונקציה החיצונית
    app.state.es_client = await connect_to_elastic()

    yield # השרת רץ

    # 2. Shutdown: סגירה דרך הפונקציה החיצונית
    await close_elastic_connection(app.state.es_client)

# --- יצירת האפליקציה ---
app = FastAPI(lifespan=lifespan)

# CORS: allow frontend (set CORS_ALLOW_ORIGINS env to a comma-separated list)
origins_env = os.getenv("CORS_ALLOW_ORIGINS", "*")
allow_origins = [o.strip() for o in origins_env.split(",") if o.strip()]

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
app.include_router(keywords_in_tweets.router)
app.include_router(log.router, prefix="/api/logs", tags=["Logs"])

@app.get("/")
def root():
    return {"message": "FastAPI + Supabase PostgreSQL ready! backend server for communicating tweets_db"}

