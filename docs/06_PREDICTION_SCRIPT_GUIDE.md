# ML Prediction Script - Quick Start Guide

## Overview

This guide shows how to use the ready-made **`predict.py`** script to make predictions on your data without writing code.

The script:
- ✅ Loads SBERT model automatically
- ✅ Loads pre-trained classifier
- ✅ Reads CSV file with tweets
- ✅ Makes predictions
- ✅ Saves results to CSV
- ✅ Shows confidence scores

---

## 🚀 Quick Start (5 Minutes)

### Step 1: Navigate to ML Models Directory

```bash
cd "ML models"
```

### Step 2: Install Dependencies (First Time Only)

```bash
pip install -r requirements.txt
```

Or if that fails:
```bash
pip install sentence-transformers scikit-learn pandas numpy joblib
```

### Step 3: Prepare Your Data

Create a CSV file with a column named `text` containing your tweets:

**Example: `my_tweets.csv`**
```csv
text
"UK Muslims demand more recognition"
"Just had a great coffee this morning"
"Muslim Supremacy discussion on X today"
```

Or use an existing file like:
```bash
# Use the tagged dataset
files/Tagged_DataSet/tagged_data_complete.csv

# Use a specific sample
files/crawler_data/20k_tweets_after_model_1205.csv
```

### Step 4: Run the Prediction Script

```bash
python predict.py --input my_tweets.csv --output predictions.csv
```

Or with threshold:
```bash
python predict.py --input my_tweets.csv --output predictions.csv --threshold 0.5
```

### Step 5: View Results

Open `predictions.csv`:

```csv
text,prediction,confidence,positive_prob,negative_prob
"UK Muslims demand more recognition",1,0.87,0.87,0.13
"Just had a great coffee this morning",0,0.92,0.08,0.92
"Muslim Supremacy discussion on X today",1,0.91,0.91,0.09
```

**Columns:**
- `text` - Original tweet
- `prediction` - 1 = POSITIVE (related), 0 = NEGATIVE (not related)
- `confidence` - How confident the model is (0-1)
- `positive_prob` - Probability of class POSITIVE
- `negative_prob` - Probability of class NEGATIVE

---

## 🎯 Common Usage Examples

### Example 1: Predict on All Tagged Tweets

```bash
python predict.py \
  --input "files/Tagged_DataSet/tagged_data_complete.csv" \
  --output "predictions_all.csv"
```

### Example 2: With Custom Threshold

```bash
# Only mark as POSITIVE if confidence > 0.75
python predict.py \
  --input my_tweets.csv \
  --output predictions.csv \
  --threshold 0.75
```

### Example 3: Using the CLI

```bash
python predict.py
# Follow the interactive prompts
```

---

## 📊 Output Format

The script produces a CSV with:

| Column | Type | Description |
|--------|------|-------------|
| `text` | string | Original tweet text |
| `prediction` | int (0/1) | Model's classification |
| `confidence` | float | Confidence score (0-1) |
| `positive_prob` | float | Probability of being POSITIVE |
| `negative_prob` | float | Probability of being NEGATIVE |

---

## ⚙️ Script Options

```bash
python predict.py --help
```

**Available options:**

```
--input FILE          Path to CSV with tweets (required if no interactive mode)
--output FILE         Path to save predictions (default: predictions.csv)
--threshold FLOAT     Confidence threshold (default: 0.5)
--column NAME         Name of text column in CSV (default: 'text')
--batch_size INT      Batch size for processing (default: 32)
--device DEVICE       'cpu' or 'cuda' (default: auto-detect)
--show-progress       Show progress bar during prediction
--verbose             Print detailed output
```

### Examples with Options

```bash
# Custom text column name
python predict.py \
  --input tweets.csv \
  --column tweet_content \
  --output results.csv

# Use GPU (faster)
python predict.py \
  --input my_tweets.csv \
  --device cuda \
  --output results.csv

# Show progress
python predict.py \
  --input my_tweets.csv \
  --show-progress \
  --output results.csv

# Verbose mode
python predict.py \
  --input my_tweets.csv \
  --verbose \
  --output results.csv
```

---

## 🔧 First-Time Setup

### Installation

```bash
# 1. Navigate to ML models directory
cd "ML models"

# 2. Create virtual environment (recommended)
python -m venv venv
source venv/bin/activate  # Linux/macOS
# or
.venv\Scripts\activate    # Windows

# 3. Install dependencies
pip install -r requirements.txt
```

### Model Download

When you run the script for the first time:
1. SBERT model (~100MB) is downloaded and cached
2. Classifier model is loaded
3. This takes ~30 seconds on first run
4. Subsequent runs are instant

---

## 📈 Understanding Results

### What Each Prediction Means

**Prediction = 1 (POSITIVE)** 
- Tweet likely discusses fear of Islam, Muslim supremacy, or related themes
- Review the `confidence` score to see how certain the model is

**Prediction = 0 (NEGATIVE)**
- Tweet does NOT appear to discuss these themes
- Likely regular, unrelated content

### Confidence Score Interpretation

- **0.90 - 1.00** - Very high confidence, use with confidence
- **0.70 - 0.90** - High confidence, generally reliable
- **0.50 - 0.70** - Moderate confidence, might want expert review
- **0.50 or below** - Low confidence, should review manually

---

## 💻 System Requirements

### Minimum
- Python 3.9+
- 2GB RAM
- 200MB disk space (for models)

### Recommended
- Python 3.11+
- 4GB RAM
- GPU (NVIDIA CUDA) for faster processing

### GPU Support

Use GPU for 10-100x faster inference:

```bash
# Requires CUDA toolkit installed
python predict.py --input my_tweets.csv --device cuda
```

---

## 🚨 Troubleshooting

### Issue: "No module named 'sentence_transformers'"
**Solution:**
```bash
pip install -r requirements.txt
```

### Issue: "Cannot find 'my_tweets.csv'"
**Solution:**
- Check file path is correct
- Use full path: `C:\Users\...\my_tweets.csv`
- Or put CSV in same directory as script

### Issue: Script runs very slowly
**Solution:**
- First run is slow (downloads model)
- Use GPU: `--device cuda`
- Use smaller batch size: `--batch_size 8`
- Close other applications

### Issue: Out of memory error
**Solution:**
- Use smaller batch size: `--batch_size 8`
- Process file in chunks:
  ```bash
  # Split CSV into smaller files
  # Process each file separately
  ```

### Issue: Different results each time
**Solution:**
- Script is deterministic (same input = same output)
- Check you're using the same input file
- Check threshold hasn't changed

---

## 📁 File Structure

```
ML models/
├── predict.py                    # Main prediction script ⭐
├── requirements.txt              # Dependencies
├── logits with Sbert/
│   └── sbert_model/             # SBERT model files
├── backend-server/app/models/
│   └── classify_models/
│       └── logits_sbert_classifier.pkl  # Classifier model
└── [other notebooks and models]
```

---

## 🔍 Advanced Usage

### Using in Python Code

```python
from predict import PredictorPipeline

# Initialize
predictor = PredictorPipeline()

# Make predictions
texts = ["Your tweet text", "Another tweet"]
results = predictor.predict(texts, threshold=0.5)

# Results is a list of dicts
for result in results:
    print(f"Text: {result['text']}")
    print(f"Prediction: {result['prediction']}")
    print(f"Confidence: {result['confidence']:.2%}")
```

### Batch Processing Large Files

```bash
# For very large files (100k+ tweets)
# Split into smaller files first
# Then process each:

for file in chunk_*.csv; do
  python predict.py --input "$file" --output "pred_$file"
done

# Combine results
cat pred_*.csv > all_predictions.csv
```

---

## 📊 Example Workflow

### 1. Get New Tweets from Apify

```bash
# (See Integration Scripts guide)
python integration-scripts/main.py
```

### 2. Export Tweets as CSV

```bash
# Export from database to CSV
files/DataBase_Files/crawler_tweets/crawler_tweets.csv
```

### 3. Run Predictions

```bash
python predict.py \
  --input "files/DataBase_Files/crawler_tweets/crawler_tweets.csv" \
  --output "new_predictions.csv" \
  --show-progress
```

### 4. Review and Upload Results

```bash
# Manually review predictions with confidence < 0.7
# Upload to database using backend API
python backend-server/scripts/upload_predictions.py new_predictions.csv
```

---

## 📚 Related Documentation

- **Full ML Guide:** See [ML Models & Prediction Guide](./05_ML_MODELS_AND_PREDICTION.md)
- **Backend Prediction Endpoint:** See [Backend Setup Guide](./03_BACKEND_SETUP.md)
- **Dataset Information:** See [Database & Files Guide](./01_DATABASE_AND_FILES.md)

---

## 🎯 Next Steps

1. **Prepare CSV** with your tweet data
2. **Run prediction script** with your CSV
3. **Review results** in output CSV
4. **Upload predictions** to backend or use for analysis

**That's it!** 🚀

---

**Last Updated:** June 2026
**Script Version:** 1.0
