from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import os
from .database import engine, Base
from .routers import taggers, tweets, x_users, tags, auth


app = FastAPI()

# Configure CORS origins via env for flexibility
_origins_env = os.getenv("CORS_ALLOW_ORIGINS", "http://localhost:5173,https://localhost:5173")
_origins = [o.strip() for o in _origins_env.split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(taggers.router)
app.include_router(tweets.router)
app.include_router(x_users.router)
app.include_router(tags.router)
app.include_router(auth.router)
app.include_router(auth.router_public)

@app.get("/")
def root():
    return {"message": "FastAPI + Supabase PostgreSQL ready! backend server for communicating tweets_db"}

