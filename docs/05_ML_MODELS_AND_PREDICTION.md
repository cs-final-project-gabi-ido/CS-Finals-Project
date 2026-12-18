# ML Models & Prediction Guide

## Overview

The project includes multiple ML approaches for predicting whether tweets contain content related to fear of Islam, Muslim supremacy, or related themes. The primary model uses **SBERT embeddings + Logistic Regression**, but several experimental approaches are available.

**Location:** `ml_models/`
**Primary Model:** SBERT + Logistic Regression
**Alternative Models:** SVM, RoBERTa, Grok, Data Augmentation approaches

---

##  Available Models

### 1. **SBERT + Logistic Regression** ⭐ (Production)
**Status:** Active and used in backend prediction endpoint
**Approach:**
- Uses SentenceTransformers (SBERT) to generate embeddings
- Trains Logistic Regression classifier on embeddings
- Fast inference, good performance
- Used in: `/predict` backend endpoint

**Files:**
- Model: `sbert_logistic_regression/sbert_model/`
- Classifier: `backend-server/app/models/classify_models/logits_sbert_classifier.pkl`

**Performance:** High accuracy, fast inference

---

### 2. **RoBERTa + Logistic Regression**
**Status:** Experimental
**Approach:**
- Uses RoBERTa pre-trained embeddings
- Logistic Regression on top
- Notebook: `roberta_logistic_regression/tweets_model_logistic_regression_with_roberta.ipynb`

**Performance:** Comparable to SBERT, slightly slower

---

### 3. **TF-IDF + Logistic Regression**
**Status:** Experimental
**Notebook:** `tfidf_logistic_regression/logistic_regression_approach.ipynb`

**Performance:** Baseline approach, good for comparison

---

### 4. **SVM Models**
**Status:** Experimental
**Notebook:** `svm/SVM_model.ipynb`

**Performance:** Good but slower than logistic regression

---

### 5. **Data Augmentation**
**Status:** Research artifact
**Approach:**
- Back-translation (English ↔ French ↔ English)
- Back-translation (English ↔ Arabic ↔ English)
- Using MarianMT models
- Deemed less relevant for production

**Files:**
- `data_augmentation_on_all_tweets.ipynb`
- Augmented dataset: `files/Tagged_DataSet/augemnted_data.csv`

---

##  Making Predictions

### Via Backend API (Recommended)

```bash
curl -X POST http://localhost:8000/predict/ \
  -H "Content-Type: application/json" \
  -d '{
    "texts": [
      "UK Muslims demand more power",
      "Local community event happening"
    ],
    "reccomended threshold": 0.47
  }'
```

**Response:**
```json
{
  "predictions": [0.85, 0.23],
}
```

### Via Python Script (Local)

```python
from sentence_transformers import SentenceTransformer
import joblib

# Load models
sbert = SentenceTransformer('all-MiniLM-L6-v2')
clf = joblib.load('logits_sbert_classifier.pkl')

# Predict
texts = ["Your tweet text here"]
embeddings = sbert.encode(texts)
pred = clf.predict(embeddings)[0]
prob = clf.predict_proba(embeddings)[0]

print(f"Prediction: {pred}")
print(f"Confidence: {prob[1]:.2%}")  # Probability of class 1
```

---

##  Related Documentation

- **Backend Prediction Endpoint:** See [Backend Setup Guide](./03_BACKEND_SETUP.md)
- **Database & Datasets:** See [Database & Files Guide](./01_DATABASE_AND_FILES.md)
- **Quick Prediction Script:** See [Prediction Script Guide](./06_PREDICTION_SCRIPT_GUIDE.md)

---

**Last Updated:** June 2026
