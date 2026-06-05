# Integration Scripts Guide - Apify to Database Pipeline

## Overview

The integration scripts handle the ETL (Extract, Transform, Load) pipeline that brings data from **Apify** (our tweet collection tool) into the **Supabase PostgreSQL database** and assigns it to taggers for labeling.

**Location:** `integration-scripts/`

---

## 🔄 Data Pipeline Flow

```
Apify Dataset (raw tweets)
    ↓
run_actor.py (fetch from Apify API)
    ↓
DButills.py (process and filter)
    ↓
main.py (orchestrate flow)
    ↓
Backend API /tweets/bulk endpoint
    ↓
PostgreSQL (tweets stored)
    ↓
tweetsAssignments.py (assign to taggers)
    ↓
Tags created in database
```

---

## 📁 Script Structure

```
integration-scripts/
├── main.py                      # Main entry point
├── requirements.txt             # Dependencies
├── scripts/
│   ├── run_actor.py            # Fetch from Apify
│   ├── DButills.py             # Database utilities & filtering
│   ├── postTweets.py           # Upload tweets to backend
│   ├── fetchingFromApifyDataset.py  # Apify client setup
│   ├── tweetsAssignments.py    # Assign tweets to taggers
│   ├── adding_dates_to_tweets_pool.py  # Date enrichment
│   └── [other utilities]
```

---

## 🔧 Setup & Prerequisites

### 1. Install Dependencies

```bash
cd integration-scripts
pip install -r requirements.txt
```

**Main dependencies:**
- `apify-client` - Apify API client
- `psycopg2-binary` - PostgreSQL connection
- `requests` - HTTP requests
- `python-dotenv` - Environment variables

### 2. Environment Variables

Create a `.env` file in `integration-scripts/`:

```env
# Apify Configuration
APIFY_API_TOKEN=your_apify_api_token_here

# Backend API
BACKEND_API_URL=http://localhost:8000
# or for production:
# BACKEND_API_URL=https://your-production-api.com

# Database (Supabase)
DATABASE_URL=postgresql://postgres:password@your-project.supabase.co:5432/postgres

# Optional
LOG_LEVEL=INFO
```

---

## 📜 Main Scripts Explained

### 1. **run_actor.py** - Fetch Tweets from Apify

**Purpose:** Connect to Apify, fetch raw tweet data, apply filters

**Key Functions:**

```python
def get_results_from_actor()
    # Fetches results from Apify actor
    # Returns raw tweet data

def filter_non_exist_tweets(tweets)
    # Filters out tweets already in database
    # Prevents duplicates

def filter_existed_users(tweets)
    # Filters out tweets from users already in system
    # Optimization: focus on new users

def model_prediction(tweets_content: list[str]) -> float
    # Pre-scores tweets using ML model
    # Filters by confidence threshold
```

**How to use:**

```python
from scripts.run_actor import get_results_from_actor, filter_non_exist_tweets

# Get tweets from Apify
raw_tweets = get_results_from_actor()

# Filter duplicates
new_tweets = filter_non_exist_tweets(raw_tweets)

print(f"Found {len(new_tweets)} new tweets")
```

---

### 2. **DButills.py** - Database Utilities

**Purpose:** Manage all database operations, filtering, and data transformation

**Key Functions:**

```python
# Data Models
class TweetPoolEntry:
    tweet_id: str
    tweet_content: str
    model_score: float
    tweet_date: Optional[date]

# Database Operations
def post_tweets_pool(tweets: list[TweetPoolEntry])
    # Save scored tweets to tweets_pool table

def fetch_tweets() -> list[dict]
    # Get all tweets from database

def fetch_tweets_pool() -> list[dict]
    # Get all tweets from pool (with scores)

def fetch_x_users() -> list[dict]
    # Get all X users

def get_scores(tweets_content: list[str]) -> dict
    # Call model prediction API
    # Returns scores for tweets
```

**How to use:**

```python
from scripts.DButills import TweetPoolEntry, post_tweets_pool

# Create tweet pool entries
entries = [
    TweetPoolEntry(
        tweet_id="123456789",
        tweet_content="Sample tweet text",
        model_score=0.85,
        tweet_date=date(2024, 1, 15)
    )
]

# Save to database
post_tweets_pool(entries)
```

---

### 3. **postTweets.py** - Upload to Backend API

**Purpose:** Post tweets to the backend API's bulk endpoint

**Key Functions:**

```python
def post_tweets_to_backend(tweets: list[dict], backend_url: str)
    # Posts tweets to /tweets/bulk endpoint
    # Returns success/failure status
```

**Example:**

```python
from scripts.postTweets import post_tweets_to_backend

tweets = [
    {
        "tweet_id": "123456789",
        "content": "Tweet text",
        "author_id": "user123",
        "created_at": "2024-01-15T10:30:00Z"
    }
]

result = post_tweets_to_backend(tweets, "http://localhost:8000")
print(result)
```

---

### 4. **tweetsAssignments.py** - Assign Tweets to Taggers

**Purpose:** Distribute tweets to specific taggers for labeling

**Key Functions:**

```python
def assign_tweets_to_taggers(
    tweet_ids: list[str],
    tagger_ids: list[str],
    tweets_per_tagger: int
) -> dict:
    # Assigns tweets to taggers
    # Creates tag slots in database
    # Returns assignment summary
```

**How to use:**

```python
from scripts.tweetsAssignments import assign_tweets_to_taggers

# Get 100 new tweets assigned to 2 specific taggers
result = assign_tweets_to_taggers(
    tweet_ids=new_tweet_ids[:100],
    tagger_ids=["tagger_id_1", "tagger_id_2"],
    tweets_per_tagger=50
)

print(f"Assigned {result['total_assignments']} tags")
```

---

## 🚀 Complete Workflow Example

### Step-by-Step: Ingest New Tweets from Apify

```bash
# 1. Navigate to integration-scripts
cd integration-scripts

# 2. Activate virtual environment
python -m venv venv
source venv/bin/activate  # or .venv\Scripts\activate on Windows
pip install -r requirements.txt

# 3. Set up .env file with credentials
# (see Environment Variables section)

# 4. Run the integration
python main.py
```

### Interactive Main.py Flow

When you run `python main.py`, you'll be prompted:

```
Starting the integration service...
would you like to activate the integration? (y/n)
> y

Enter the Apify dataset ID:
> your_dataset_id_here

[Processing tweets...]

would you like to assign tweets to taggers? (y/n)
> y

[Assigning tweets...]

Injecting tweets to the repository finished.
Assigning tweets to taggers finished.
```

---

## 📊 Available Filters

The system supports multiple filters during import:

### Amount Filter
Limit the number of tweets to import

```python
from scripts.DButills import Amount_Filter

filters = [Amount_Filter(1000)]  # Import only first 1000 tweets
```

### Banned Taggers Filter
Exclude tweets from specific taggers/users

```python
filters = [Banned_Taggers_Filter(tagger_id="", status="banned")]
```

### Score Filter
Import only tweets above a certain model score threshold

```python
filters = [Score_Filter(min_score=0.7)]  # Only tweets with score >= 0.7
```

**Usage in main.py:**

```python
tweets_integration = inject_tweets(
    source=apify_source,
    repository=db_repository,
    filters=[Amount_Filter(5000), Score_Filter(0.75)]
)
tweets_integration.inject_tweets()
```

---

## 🔍 Monitoring & Debugging

### Check Import Progress

```sql
-- From PostgreSQL
SELECT COUNT(*) as total_tweets FROM tweets;
SELECT COUNT(*) as assigned_tags FROM tags;
SELECT COUNT(*) as untagged FROM tags WHERE expert_tag IS NULL;
```

### View Recent Imports

```python
from scripts.DButills import fetch_tweets

recent_tweets = fetch_tweets()
for tweet in recent_tweets[-10:]:
    print(f"Tweet {tweet['tweet_id']}: {tweet['content'][:50]}...")
```

### Check Assignment Status

```python
import psycopg2

conn = psycopg2.connect("postgresql://...")
cursor = conn.cursor()

# Count assignments per tagger
cursor.execute("""
    SELECT tagger_id, COUNT(*) as assigned
    FROM tags
    WHERE first_tagger_id = tagger_id OR second_tagger_id = tagger_id
    GROUP BY tagger_id
""")

for tagger_id, count in cursor.fetchall():
    print(f"Tagger {tagger_id}: {count} assignments")
```

---

## 🎯 Common Use Cases

### Use Case 1: Import 5000 High-Score Tweets

```python
from scripts.run_actor import get_results_from_actor, filter_non_exist_tweets
from scripts.DButills import post_tweets_pool, Amount_Filter, Score_Filter
from scripts.main import inject_tweets

# Get tweets
raw = get_results_from_actor()
new = filter_non_exist_tweets(raw)

# Filter and score
high_score = [t for t in new if t['model_score'] >= 0.75][:5000]

# Post to pool
post_tweets_pool(high_score)

print(f"Imported {len(high_score)} high-confidence tweets")
```

### Use Case 2: Assign Tweets Evenly to 3 Taggers

```python
from scripts.tweetsAssignments import assign_tweets_to_taggers

tagger_ids = ["user_1", "user_2", "user_3"]
tweet_ids = get_unassigned_tweet_ids()[:300]

# Each tagger gets 100 tweets (33 overlap for agreement)
result = assign_tweets_to_taggers(tweet_ids, tagger_ids)

print(f"Created {result['total_assignments']} tag slots")
```

### Use Case 3: Re-Import Specific User's Tweets

```python
# Filter for tweets from specific author
target_author = "user_123"
raw = get_results_from_actor()
author_tweets = [t for t in raw if t['author_id'] == target_author]

# Process and post
post_tweets_pool(author_tweets)
```

---

## 🚨 Troubleshooting

### Issue: "Invalid Apify API token"
**Solution:**
- Check `.env` file for `APIFY_API_TOKEN`
- Verify token from Apify dashboard
- Token might be expired; generate a new one

### Issue: "Connection refused to PostgreSQL"
**Solution:**
- Verify `DATABASE_URL` in `.env`
- Check that Supabase project is active
- Ensure your IP is whitelisted in Supabase

### Issue: "No tweets returned from Apify"
**Solution:**
- Check Apify dataset ID is correct
- Verify Apify crawler has completed
- Check Apify credits/quota

### Issue: "Backend API not responding"
**Solution:**
- Verify backend server is running
- Check `BACKEND_API_URL` in `.env`
- Check backend logs for errors
- See [Backend Setup Guide](./03_BACKEND_SETUP.md)

### Issue: "Duplicate tweet error"
**Solution:**
- Run `filter_non_exist_tweets()` to exclude existing tweets
- Or query database to check existing IDs

---

## 📈 Performance Optimization

### Batch Processing
Process tweets in batches for better performance:

```python
BATCH_SIZE = 500

for i in range(0, len(tweets), BATCH_SIZE):
    batch = tweets[i:i+BATCH_SIZE]
    post_tweets_pool(batch)
    print(f"Processed batch {i//BATCH_SIZE + 1}")
```

### Parallel Assignment
Assign to multiple taggers in parallel:

```python
from multiprocessing import Pool

def assign_batch(tagger_id):
    return assign_tweets_to_taggers(batch_tweets, [tagger_id])

with Pool(3) as p:
    results = p.map(assign_batch, tagger_ids)
```

---

## 📚 Related Documentation

- **Database Schema:** See [Database & Files Guide](./01_DATABASE_AND_FILES.md)
- **Backend API:** See [Backend Setup Guide](./03_BACKEND_SETUP.md)
- **Apify Documentation:** https://docs.apify.com/

---

**Last Updated:** June 2026
