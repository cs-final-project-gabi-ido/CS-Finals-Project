from fastapi import APIRouter
from pydantic import BaseModel
from typing import List
from fastapi import Request
import numpy as np


router = APIRouter(
    prefix="/predict",
    tags=["predict"]
)


class tweets(BaseModel):
    content: List[str]

@router.post("/")
def predict(data: tweets,  request: Request):
    sbert_model = request.app.state.sbert_model
    sbert_logits_classifier = request.app.state.classifier
    embeddings = sbert_model.encode(data.content)
    preds = sbert_logits_classifier.predict_proba(np.vstack(embeddings))[:,1]

    return {"predictions": preds.tolist()}