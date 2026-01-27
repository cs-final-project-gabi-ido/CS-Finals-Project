import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import engine, Base
from .routers import taggers, tweets, x_users, tags, keywords, keywords_in_tweets, log, banned_taggers


app = FastAPI()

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
app.include_router(keywords_in_tweets.router)
app.include_router(log.router)
app.include_router(banned_taggers.router)

@app.get("/")
def root():
    return {"message": "FastAPI + Supabase PostgreSQL ready! backend server for communicating tweets_db"}

