# ML Models & Prediction Guide

## Overview

The project includes multiple ML approaches for predicting whether tweets contain content related to fear of Islam, Muslim supremacy, or related themes. The primary model uses **SBERT embeddings + Logistic Regression**, but several experimental approaches are available.

**Location:** `ML models/`
**Primary Model:** SBERT + Logistic Regression
**Alternative Models:** SVM, RoBERTa, Data Augmentation approaches

---

## 📚 Available Models

### 1. **SBERT + Logistic Regression** ⭐ (Production)
**Status:** Active and used in backend prediction endpoint
**Approach:**
- Uses SentenceTransformers (SBERT) to generate embeddings
- Trains Logistic Regression classifier on embeddings
- Fast inference, good performance
- Used in: `/predict` backend endpoint

**Files:**
- Model: `logits with Sbert/sbert_model/`
- Classifier: `backend-server/app/models/classify_models/logits_sbert_classifier.pkl`

**Performance:** High accuracy, fast inference

---

### 2. **RoBERTa + Logistic Regression**
**Status:** Experimental
**Approach:**
- Uses RoBERTa pre-trained embeddings
- Logistic Regression on top
- Notebook: `logits with roberta/tweets_model_logistic_regression_with_roberta.ipynb`

**Performance:** Comparable to SBERT, slightly slower

---

### 3. **TF-IDF + Logistic Regression**
**Status:** Experimental
**Notebook:** `logits with TF-IDD/logistic_regression_approach.ipynb`

**Performance:** Baseline approach, good for comparison

---

### 4. **SVM Models**
**Status:** Experimental
**Notebook:** `SVM model/SVM_model.ipynb`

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

## 🎯 Using SBERT + Logistic Regression (Production Model)

### Setup

```python
from sentence_transformers import SentenceTransformer
import joblib
import numpy as np

# Load models
sbert_model = SentenceTransformer('all-MiniLM-L6-v2')
classifier = joblib.load('logits_sbert_classifier.pkl')

# Generate embeddings
texts = ["Tweet text 1", "Tweet text 2"]
embeddings = sbert_model.encode(texts)

# Make predictions
predictions = classifier.predict(embeddings)
probabilities = classifier.predict_proba(embeddings)

print(f"Predictions: {predictions}")
print(f"Probabilities: {probabilities}")
```

### Model Details

**SBERT Model:**
- Name: `all-MiniLM-L6-v2`
- Embedding dimension: 384
- Input: Any text
- Output: 384-dimensional vector

**Classifier:**
- Type: Logistic Regression
- Input: 384-dimensional embedding
- Output: Class (0 or 1) + probability

---

## 🚀 Making Predictions

### Via Backend API (Recommended)

```bash
curl -X POST http://localhost:8000/predict/ \
  -H "Content-Type: application/json" \
  -d '{
    "texts": [
      "UK Muslims demand more power",
      "Local community event happening"
    ],
    "threshold": 0.5
  }'
```

**Response:**
```json
{
  "predictions": [1, 0],
  "probabilities": [0.85, 0.23],
  "model_version": "sbert_logits_v1"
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

## 📊 Training a New Model

### Step 1: Prepare Data

```python
import pandas as pd
from sklearn.model_selection import train_test_split

# Load tagged data
df = pd.read_csv('files/Tagged_DataSet/tagged_data_complete.csv')

# Prepare features and labels
texts = df['tweet_content'].values
labels = df['expert_tag'].map({'POSITIVE': 1, 'NEGATIVE': 0}).values

# Split data
X_train_text, X_test_text, y_train, y_test = train_test_split(
    texts, labels, test_size=0.2, random_state=42
)
```

### Step 2: Generate Embeddings

```python
from sentence_transformers import SentenceTransformer

sbert = SentenceTransformer('all-MiniLM-L6-v2')

# Generate embeddings
X_train = sbert.encode(X_train_text, show_progress_bar=True)
X_test = sbert.encode(X_test_text, show_progress_bar=True)

print(f"Embedding shape: {X_train.shape}")
```

### Step 3: Train Classifier

```python
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score

# Train
clf = LogisticRegression(max_iter=1000, random_state=42)
clf.fit(X_train, y_train)

# Evaluate
y_pred = clf.predict(X_test)
print(f"Accuracy:  {accuracy_score(y_test, y_pred):.2%}")
print(f"Precision: {precision_score(y_test, y_pred):.2%}")
print(f"Recall:    {recall_score(y_test, y_pred):.2%}")
print(f"F1-Score:  {f1_score(y_test, y_pred):.2%}")
```

### Step 4: Save Model

```python
import joblib

joblib.dump(clf, 'logits_sbert_classifier.pkl')
print("Model saved!")
```

---

## 🔧 Model Configuration

### Changing SBERT Model

```python
from sentence_transformers import SentenceTransformer

# Available models
models = [
    'all-MiniLM-L6-v2',           # Smaller, faster (default)
    'all-mpnet-base-v2',          # Larger, better quality
    'distiluse-base-multilingual',  # Multilingual support
    'all-roberta-large-v1'        # Larger RoBERTa-based
]

# Load different model
sbert = SentenceTransformer('all-mpnet-base-v2')
embeddings = sbert.encode(texts)
```

### Hyperparameter Tuning

```python
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import GridSearchCV

# Grid search
params = {
    'C': [0.001, 0.01, 0.1, 1, 10, 100],
    'penalty': ['l1', 'l2'],
    'solver': ['liblinear']
}

grid = GridSearchCV(
    LogisticRegression(max_iter=1000),
    params,
    cv=5,
    scoring='f1'
)

grid.fit(X_train, y_train)
print(f"Best params: {grid.best_params_}")
print(f"Best F1: {grid.best_score_:.2%}")
```

---

## 📈 Model Performance Metrics

### Evaluation Metrics

```python
from sklearn.metrics import classification_report, confusion_matrix, roc_auc_score

# Detailed report
print(classification_report(y_test, y_pred, target_names=['NEGATIVE', 'POSITIVE']))

# Confusion matrix
cm = confusion_matrix(y_test, y_pred)
print(cm)

# ROC AUC
y_proba = clf.predict_proba(X_test)[:, 1]
auc = roc_auc_score(y_test, y_proba)
print(f"ROC AUC: {auc:.2%}")
```

### ROC Curve Visualization

```python
from sklearn.metrics import roc_curve, auc
import matplotlib.pyplot as plt

fpr, tpr, _ = roc_curve(y_test, y_proba)
roc_auc = auc(fpr, tpr)

plt.plot(fpr, tpr, label=f'ROC curve (AUC = {roc_auc:.2f})')
plt.xlabel('False Positive Rate')
plt.ylabel('True Positive Rate')
plt.title('ROC Curve')
plt.legend()
plt.show()
```

---

## 🔍 Model Analysis

### Feature Importance

```python
import numpy as np

# Get coefficients from logistic regression
coef = clf.coef_[0]
intercept = clf.intercept_[0]

# Most important embeddings dimensions
top_features = np.argsort(np.abs(coef))[-10:]
print(f"Top 10 important dimensions: {top_features}")
```

### Error Analysis

```python
# Find misclassifications
errors = X_test[y_pred != y_test]
true_labels = y_test[y_pred != y_test]
pred_labels = y_pred[y_pred != y_test]

# Analyze false positives/negatives
false_positives = X_test[(y_pred == 1) & (y_test == 0)]
false_negatives = X_test[(y_pred == 0) & (y_test == 1)]

print(f"False positives: {len(false_positives)}")
print(f"False negatives: {len(false_negatives)}")
```

---

## 📚 Model Notebooks

Located in `ML models/`:

### 1. **sbert + logistic regression** (Production)
- `logits with Sbert/logits with sbert.ipynb`
- Complete training pipeline
- Evaluation metrics
- Ready for production

### 2. **RoBERTa experiments**
- `logits with roberta/tweets_model_logistic_regression_with_roberta.ipynb`
- RoBERTa embeddings
- Performance comparison

### 3. **Data augmentation**
- Various notebooks for augmentation approaches
- Includes back-translation
- For research purposes

---

## 🚀 Deployment

### 1. Export Model

```python
import joblib

# Train model
clf = LogisticRegression()
clf.fit(X_train, y_train)

# Save
joblib.dump(clf, 'logits_sbert_classifier.pkl')
```

### 2. Copy to Backend

```bash
# Copy classifier to backend models directory
cp logits_sbert_classifier.pkl \
   backend-server/app/models/classify_models/
```

### 3. SBERT Model Automatic Loading

The backend automatically downloads SBERT model on first run:

```python
from sentence_transformers import SentenceTransformer

# First run: downloads model (~100MB)
sbert = SentenceTransformer('all-MiniLM-L6-v2')

# Subsequent runs: uses cached version
```

---

## 🎯 Common Tasks

### Evaluate Model on New Data

```python
# Load new data
new_texts = pd.read_csv('new_tweets.csv')['text'].values

# Encode
new_embeddings = sbert.encode(new_texts)

# Predict
predictions = clf.predict(new_embeddings)
probabilities = clf.predict_proba(new_embeddings)

# Save results
results = pd.DataFrame({
    'text': new_texts,
    'prediction': predictions,
    'confidence': probabilities.max(axis=1)
})
results.to_csv('predictions.csv', index=False)
```

### Batch Processing

```python
from tqdm import tqdm

batch_size = 64
all_predictions = []

for i in tqdm(range(0, len(texts), batch_size)):
    batch = texts[i:i+batch_size]
    embeddings = sbert.encode(batch)
    preds = clf.predict(embeddings)
    all_predictions.extend(preds)
```

### Threshold Optimization

```python
from sklearn.metrics import precision_recall_curve

# Get probabilities
y_proba = clf.predict_proba(X_test)[:, 1]

# Find optimal threshold
precisions, recalls, thresholds = precision_recall_curve(y_test, y_proba)

# Plot
plt.plot(thresholds, precisions[:-1], label='Precision')
plt.plot(thresholds, recalls[:-1], label='Recall')
plt.xlabel('Threshold')
plt.legend()
plt.show()

# Use F1 to find best threshold
f1_scores = 2 * (precisions[:-1] * recalls[:-1]) / (precisions[:-1] + recalls[:-1])
best_threshold = thresholds[np.argmax(f1_scores)]
print(f"Optimal threshold: {best_threshold:.2f}")
```

---

## 🚨 Troubleshooting

### Issue: Memory error on large datasets
**Solution:**
```python
# Process in batches
for batch in np.array_split(texts, chunks=10):
    embeddings = sbert.encode(batch)
    # Process batch
```

### Issue: Slow inference
**Solution:**
- Use smaller SBERT model: `'all-MiniLM-L6-v2'`
- Use GPU if available
- Batch processing for multiple texts

### Issue: Model not found error
**Solution:**
- Check file path is correct
- Verify model file exists
- Check file permissions

### Issue: Different predictions each time
**Solution:**
- Logistic Regression is deterministic
- Check model was saved/loaded correctly
- Ensure same data preprocessing

---

## 📚 Related Documentation

- **Backend Prediction Endpoint:** See [Backend Setup Guide](./03_BACKEND_SETUP.md)
- **Database & Datasets:** See [Database & Files Guide](./01_DATABASE_AND_FILES.md)
- **Quick Prediction Script:** See [Prediction Script Guide](./06_PREDICTION_SCRIPT_GUIDE.md)

---

**Last Updated:** June 2026
