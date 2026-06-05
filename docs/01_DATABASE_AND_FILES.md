# Database & Files Structure Guide

## Overview

The CS-Finals-Project uses **Supabase PostgreSQL** for persistent data storage. All project data is organized into database tables (accessed via PostgreSQL) and CSV files stored in the `files/` folder for backups, analysis, and intermediate datasets.

---

## 📊 Database Schema (Supabase PostgreSQL)

### Core Tables
#### 1. **taggers** - Tagger Management
Stores information about all users who perform tagging work.

```
Columns:
  - id (UUID): Primary key
  - name (String): Tagger's name
  - is_admin (Boolean): Whether this user has admin privileges
  - created_at (Timestamp): When the tagger was created
  - is_active (Boolean): Whether the tagger can perform tagging
```

**Purpose:** Track all taggers, manage permissions, identify admin users

---

#### 2. **banned_taggers** - Access Control
Tracks taggers who are banned or excluded from certain activities.

```
Columns:
  - id (UUID): Primary key
  - tagger_id (UUID, FK): Reference to taggers table
  - reason (String): Reason for banning
  - banned_at (Timestamp): When the ban was applied
```

**Purpose:** Prevent certain taggers from tagging, training, or other activities; quality control

---

#### 3. **tweets** - Raw Tweet Data
Contains all imported tweets.

```
Columns:
  - id (UUID): Primary key
  - tweet_id (String, UNIQUE): X's original tweet ID
  - content (Text): Tweet text
  - author_id (String): X's original author ID
  - created_at (Timestamp): When tweet was posted on X
  - imported_at (Timestamp): When tweet was imported to system
```

**Purpose:** Store all raw tweet data for tagging and analysis

---

#### 4. **tweets_pool** - Candidate Pool
stores all the tweets we scraped after training the model, with the model "rellevant score".
```
Columns:
  - id (UUID): Primary key
  - tweet_id (String, FK): Reference to tweets.tweet_id
  - model_score (Float): Pre-computed prediction score (0-1)
  - tweet_date (Date): Tweet creation date
  - added_at (Timestamp): When tweet was added to pool
```

**Purpose:** Quick access to scored tweets; sampling by score

---

#### 5. **tags** - Tagging Slots & Labels
The central table for the tagging workflow - stores label slots for two taggers, conflict tracking, and expert adjudication.

```
Columns:
  - id (UUID): Primary key
  - tweet_id (String, FK): Reference to tweets.tweet_id
  - first_tagger_id (UUID, FK): First assigned tagger
  - second_tagger_id (UUID, FK): Second assigned tagger
  - label_first_tagger (String): First tagger's label (POSITIVE/NEGATIVE/UNSURE)
  - label_second_tagger (String): Second tagger's label (POSITIVE/NEGATIVE/UNSURE)
  - expert_tag (String): Final expert label (for conflict resolution)
  - created_at (Timestamp): When tag slot was created
  - updated_at (Timestamp): When tag was last updated
  - agreement (Boolean): Whether two taggers agreed
```

**Purpose:** Core tagging workflow; tracks both taggers, final labels, and conflicts

---

#### 6. **keywords** - Feature Vocabulary
Controlled vocabulary of keywords that POSITIVE tweets must be tagged with.

```
Columns:
  - id (UUID): Primary key
  - keyword (String): The keyword/feature text
  - category (String): Category (e.g., "Islamic Supremacy", "Sharia Law", "Fear")
  - created_at (Timestamp): When keyword was added
```

**Purpose:** Provide consistent, controlled features for POSITIVE labels



#### 7. **tags_logs** - Activity Log
Complete audit trail of all tagging activities.

```
Columns:
  - id (UUID): Primary key
  - tag_id (UUID, FK): Reference to tags table
  - tagger_id (UUID, FK): Which tagger performed action
  - action (String): Action type (created/updated/reviewed)
  - label_given (String): The label assigned (POSITIVE/NEGATIVE/UNSURE)
  - keywords_selected (JSON): Keywords selected (if POSITIVE)
  - created_at (Timestamp): When action occurred
```

**Purpose:** Track all changes for audit, analysis, and debugging



#### 8. **x_users** - Author Metadata
Metadata about X users (tweet authors).

```
Columns:
  - id (UUID): Primary key
  - user_name (String): X username
  - user_id (String, UNIQUE): X's original user ID
  - followers_count (Integer): Follower count at import time
  - verified (Boolean): Whether account is verified
  - created_at (Timestamp): When X account was created
  - fetched_at (Timestamp): When metadata was fetched
```

**Purpose:** Store author information for analysis and filtering

---

## 📁 Files Folder Structure

### Location: `files/`

The `files/` folder contains all CSV exports, raw data, and cached datasets.

```
files/
├── crawler_data/               # Raw data from Apify crawler
│   ├── 20k_tweets_after_model_1205.csv
│   ├── heavy_users_tweets_with_scores/
│   └── tweets_pool_after_elis_sampling.csv
│
├── DataBase_Files/             # Exports from PostgreSQL tables
│   ├── crawler_tweets/
│   │   └── crawler_tweets.csv           # All imported tweets
│   ├── keywords/
│   │   └── keywords.csv                 # Keyword vocabulary
│   ├── taggers/
│   │   └── taggers.csv                  # All tagger info
│   ├── tags/
│   │   ├── tags_taggers_logs.csv        # Tagging activity log
│   │   └── tags.csv                     # All tag assignments
│   ├── tweets/
│   │   └── tweets.csv                   # Tweet data
│   └── x_users/
│       └── x_users.csv                  # Author metadata
│
├── formats/                    # Data format conversions
│   └── twitter_users_from_taggers.csv
│
├── presentations and texts/    # Research outputs
│
└── Tagged_DataSet/             # Final labeled datasets
    ├── tagged_data_complete.csv         # All tagged tweets
    ├── augemnted_data.csv               # Data-augmented versions
    ├── negatives_examples_from_llm.csv  # LLM-generated negatives
    ├── tags round 1 - 3 everything.csv
    ├── tags round 1 - 3 only agreements.csv
    └── tags round 1 - 3 disagreements.csv
```

---

## 🔗 Database-to-Files Mapping

| CSV File | Source Table | Purpose |
|----------|--------------|---------|
| `crawler_tweets.csv` | tweets_pool | Backup of all imported tweets |
| `keywords.csv` | keywords | Feature vocabulary reference |
| `taggers.csv` | taggers | Tagger information |
| `tags.csv` | tags | All tag assignments with labels |
| `tags_taggers_logs.csv` | tags_logs | Complete activity audit trail |
| `tweets.csv` | tweets | Tweet data export |
| `x_users.csv` | x_users | Author metadata |

---

## 📊 Key Folders & Their Contents

### `crawler_data/`
**Purpose:** Raw data directly from Apify crawler
- **Content:** Tweet data before processing and filtering
- **Format:** CSV files and structured data
- **Use:** Data lineage, debugging import issues, raw metrics

**Key files:**
- `20k_tweets_after_model_1205.csv` - Specific dataset snapshot after model scoring
- `tweets_pool_after_elis_sampling.csv` - After filtering/sampling

### `DataBase_Files/`
**Purpose:** PostgreSQL table exports for backup and analysis
- **Content:** CSV exports of all main database tables
- **Format:** CSV (can be re-imported if needed)
- **Use:** Backups, archival, offline analysis, disaster recovery

**How to export:**
```bash
# Using PostgreSQL/Supabase CLI
psql -U username -d database_name -c "COPY tweets TO 'tweets.csv' CSV HEADER"
```

### `Tagged_DataSet/`
**Purpose:** Final, processed datasets ready for ML training and analysis
- **Content:** Tagged tweets with labels, augmented data, split by agreement
- **Format:** CSV with standardized columns

**Key files:**
- `tagged_data_complete.csv` - All tagged tweets with both tagger labels
- `augemnted_data.csv` - Augmented versions (back-translation, etc.)
- `tags round 1 - 3 only agreements.csv` - High-confidence labels (both taggers agreed)
- `tags round 1 - 3 disagreements.csv` - Conflicts requiring expert review
- `negatives_examples_from_llm.csv` - Synthetic negative examples

---

## 🔐 Database Connection (Supabase)

### Connection Details

```python
# Connection string format
DATABASE_URL = "postgresql://username:password@host:5432/database_name"

# Supabase specific
DATABASE_URL = "postgresql://postgres:[PASSWORD]@[HOST].supabase.co:5432/postgres"
```

### Python Connection Example

```python
import psycopg2

connection = psycopg2.connect(
    dbname="postgres",
    user="postgres",
    password="your_password",
    host="your-project.supabase.co",
    port=5432
)

cursor = connection.cursor()
cursor.execute("SELECT * FROM tags LIMIT 10")
results = cursor.fetchall()
```

---

## 📈 Data Flow Diagram

```
Apify Crawler
    ↓
crawler_tweets.csv (raw export)
    ↓
Integration Script (processing, filtering)
    ↓
Backend API /tweets/bulk endpoint
    ↓
tweets table (PostgreSQL)
    ↓
tweets_pool table (with scores)
    ↓
tweets assigned to taggers
    ↓
tags table (with two tagger labels)
    ↓
tags_logs (activity audit)
    ↓
Admin review conflicts → expert_reviews
    ↓
tagged_data_complete.csv (export for ML)
    ↓
ML training notebooks
    ↓
Trained model → Backend prediction endpoint
```

---


## 📚 Related Documentation

- **Backend API:** See [Backend Setup Guide](./03_BACKEND_SETUP.md)
- **Integration Pipeline:** See [Integration Scripts Guide](./02_INTEGRATION_SCRIPTS.md)
- **ML Training:** See [ML Models Guide](./05_ML_MODELS_AND_PREDICTION.md)

---

**Last Updated:** June 2026
