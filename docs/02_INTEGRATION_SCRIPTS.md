# Integration Scripts Guide - Apify to Database Pipeline

## Overview

The integration scripts handle the ETL (Extract, Transform, Load) pipeline that brings data from **Apify** (our tweet collection tool) into the **Supabase PostgreSQL database** and assigns it to taggers for labeling.

**Location:** `integration-scripts/`

**Prerequisites:** Before running these scripts, set up Apify and create your data collection tasks. See [Apify Setup Guide](./07_APIFY_SETUP_GUIDE.md).

---

##  Data Pipeline Flow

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

##  Script Structure

```
integration-scripts/
├── main.py                      # Main entry point
├── requirements.txt             # Dependencies
├── scripts/
│   ├── run_actor.py            # run an Apify actor and Fetch its results
│   ├── DButills.py             # Database utilities & filtering
│   ├── postTweets.py           # Upload tweets to db through the backend-api
│   ├── fetchingFromApifyDataset.py  # fetch data from an Apify dataset
│   ├── tweetsAssignments.py    # Assign tweets to taggers
│   ├── adding_dates_to_tweets_pool.py  # Date enrichment
│   └── [other utilities]
```

---

##  Setup & Prerequisites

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
```

---

## Main Scripts Explained

### 1. **run_actor.py** - Fetch Tweets from Apify

Purpose: fetch raw tweet data from Apify and apply initial filters.

Input:
- Apify dataset ID
- API token and dataset configuration

Output:
- raw tweet records
- filtered tweet list for further processing

### 2. **DButills.py** - Database utilities

Purpose: read and write tweet-related records and support filtering logic.

Input:
- tweet records or tweet IDs
- existing database tables (tweets, tweets_pool, x_users)

Output:
- saved tweet pool entries
- fetched existing tweet/user records
- scoring results for candidate tweets

### 3. **postTweets.py** - Upload to backend

Purpose: send processed tweets to the backend API in bulk.

Input:
- tweet payload list
- backend API base URL

Output:
- API response status
- confirmation of tweet upload to backend database

### 4. **tweetsAssignments.py** - Assign tweets to taggers

Purpose: create tag assignments and allocate tweets to users.

Input:
- tweet IDs
- tagger IDs
- assignment rules or counts

Output:
- assignment records in the backend
- summary of created tag slots

### 5. **fetchingFromApifyDataset.py** - Apify dataset helper

Purpose: configure and fetch Apify dataset records.

Input:
- Apify dataset URL or identifier
- Apify API token

Output:
- downloaded dataset entries
- raw JSON tweets ready for processing

---

**Last Updated:** June 2026