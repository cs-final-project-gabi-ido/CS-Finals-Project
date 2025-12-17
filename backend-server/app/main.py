from fastapi import FastAPI
from .database import engine, Base
from .routers import taggers


app = FastAPI()

app.include_router(taggers.router)

@app.get("/")
def root():
    return {"message": "FastAPI + Supabase PostgreSQL ready!"}
