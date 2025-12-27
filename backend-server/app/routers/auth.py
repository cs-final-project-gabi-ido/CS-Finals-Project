from fastapi import APIRouter, Depends, HTTPException, status, Response
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
import os
from jose import jwt

from ..database import get_db
from ..models import Tagger
from ..schemas import LoginRequest, LoginResponse

router = APIRouter(prefix="/auth", tags=["auth"])
# Also provide a root-level router to expose /login without prefix
router_public = APIRouter(tags=["auth"])

SECRET_KEY = os.getenv("AUTH_SECRET_KEY", "dev-secret-change-me")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "60"))
COOKIE_NAME = os.getenv("SESSION_COOKIE_NAME", "session")
COOKIE_SECURE = os.getenv("COOKIE_SECURE", "true").lower() == "true"


def create_access_token(data: dict, expires_delta: timedelta | None = None) -> str:
    to_encode = data.copy()
    expire = datetime.utcnow() + (expires_delta or timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES))
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

def _login_impl(payload: LoginRequest, response: Response, db: Session) -> LoginResponse:
    # For now: username and password must both equal an existing tagger_id
    if payload.username != payload.password:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")

    # Ensure it's a valid integer id and exists in taggers table
    try:
        tagger_id = int(payload.username)
    except ValueError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")

    tagger = db.query(Tagger).filter(Tagger.tagger_id == tagger_id).first()
    if not tagger:
        # Generic error to prevent user enumeration
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")

    token = create_access_token({"sub": str(tagger_id), "role": "tagger"})

    # Set secure HttpOnly cookie as session while also returning token in body
    response.set_cookie(
        key=COOKIE_NAME,
        value=token,
        httponly=True,
        secure=COOKIE_SECURE,  # HTTPS in production; can disable locally
        samesite="lax",
        max_age=ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        path="/"
    )

    return LoginResponse(access_token=token)

@router.post("/login", response_model=LoginResponse, status_code=status.HTTP_200_OK)
def login(payload: LoginRequest, response: Response, db: Session = Depends(get_db)):
    return _login_impl(payload, response, db)

@router_public.post("/login", response_model=LoginResponse, status_code=status.HTTP_200_OK)
def login_root(payload: LoginRequest, response: Response, db: Session = Depends(get_db)):
    return _login_impl(payload, response, db)
