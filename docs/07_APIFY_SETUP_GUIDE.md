# Apify Setup Guide - Scraping X Posts

Learn how to set up Apify for scraping tweets and collecting data for this project.

---

##  What is Apify?

[Apify](https://apify.com) is a web scraping and automation platform that uses **Actors** (pre-built or custom scraping scripts) to extract data from various online platforms. In this project, we use Apify to scrape tweets from X (formerly Twitter).

### Why Apify?
- Easy-to-configure actors for scraping X posts
- Built-in filtering by keywords, language, post type, etc.
- Reliable data collection at scale
- Can run tasks on a schedule or on-demand
- API integration with our backend

---

##  Prerequisites

1. **Apify Account** - Create a free account at https://apify.com
2. **API Token** - Get your API token from your Apify account settings
3. **Credit** - The starter plan allows for scraping, but for large-scale collection, consider purchasing credits
4. **Python Environment** - The integration scripts in this project use the Apify API

---

##  Getting Started with Apify

### Step 1: Create an Apify Account

1. Go to https://apify.com
2. Sign up for a free account
3. Verify your email
4. Configure billing information (needed for data extraction)

### Step 2: Get Your API Token

1. Log in to your Apify account
2. Go to **Account Settings** → **Integrations & API**
3. Copy your **API Token**
4. Store it securely (add to your `.env` file as `APIFY_API_TOKEN`)

### Step 3: Choose an Actor

We use the **Twitter Scraper Lite** actor: `apidojo/twitter-scraper-lite`

- Navigate to https://apify.com/apidojo/twitter-scraper-lite
- Review the actor's documentation and parameters
- This actor is designed to scrape tweets with advanced filtering options

---

##  Setting Up Your First Task

A **Task** is a saved configuration for an Actor that you can run repeatedly with the same settings.

### Example Task: "Islam From UK_2"

This is an example task used in this project. Here's how to create a similar one:

#### Step 1: Create a New Task

1. Go to the Twitter Scraper Lite actor page
2. Click **Create task**
3. Name it (e.g., "Islam From UK_2")

![alt text](image.png)

#### Step 2: Configure Query Parameters

Set the following parameters to filter tweets:

- **Search Queries** - Keywords to search for (e.g., "Islam", "Muslim", "Sharia")
- **Hashtags** - Specific hashtags (e.g., "#IslamicLaw")
- **Language** - Filter by language (e.g., English: "en")
- **Location** - Geographic filters (e.g., UK-based users)
- **Tweet Type** - Original tweets only, no retweets
- **Date Range** - Start and end dates for collection

#### Step 3: Advanced Filtering

The Twitter Scraper Lite actor supports many filtering options:

```
Search Query: (fear of Islam) OR (Muslim supremacy) OR (Sharia law)
Hashtags: #IslamicLaw, #ShariahLaw
Language: en
Location: UK
```

See the full actor documentation on Apify for all available parameters.

---

##  Running a Task and Collecting Data

### Option 1: Run via Apify Dashboard

1. Go to your saved Task
2. Click **Run**
3. Wait for completion (progress shown in real-time)
4. Click **Export** to download results in JSON or CSV format
5. Save the file in `files/crawler_data/`

### Option 2: Run via API (Programmatic)

Use the integration scripts in the project:

```bash
cd integration-scripts
python run_actor.py --dataset-id YOUR_DATASET_ID --apify-token YOUR_API_TOKEN
```

The script will fetch results and upload them to the backend API.

---

##  Understanding Apify Results

Each tweet result contains:

- **url** - Link to the original tweet
- **id** - Tweet ID
- **text** - Tweet content
- **author** - Tweet author username
- **createdAt** - Tweet creation date
- **likeCount** - Number of likes
- **replyCount** - Number of replies
- **retweetCount** - Number of retweets
- **language** - Detected language

---

##  Integration with the Project

### Step 1: Store Dataset in Apify

1. After running your Task, note the **Dataset ID** from the URL or the Apify dashboard
2. Dataset URL format: `https://api.apify.com/v2/datasets/{DATASET_ID}/items`

### Step 2: Use Integration Scripts

Configure environment variables in `.env`:

```
APIFY_API_TOKEN=your_api_token_here
APIFY_DATASET_ID=your_dataset_id_here
```

### Step 3: Run the Pipeline

```bash
cd integration-scripts
python run_actor.py
```

This will:
1. Fetch tweets from the Apify dataset
2. Map them to the internal schema
3. Upload to the backend API
4. Store in Supabase PostgreSQL
5. Assign to taggers for labeling

---

##  Troubleshooting

### "API Token Invalid"
- Verify your token is copied correctly
- Check that it's set in your `.env` file
- Regenerate the token in Apify settings if needed

### "No Results Found"
- Check your search queries are correct
- Verify the date range is set properly
- Ensure the language filter matches your data
- Twitter/X may have rate limits; wait and retry

### "Dataset Not Found"
- Verify the dataset ID is correct
- Check that the Task has completed successfully
- Ensure you have permission to access the dataset

### "Rate Limit Exceeded"
- Apify has rate limits on free accounts
- Wait before running the next task
- Consider upgrading to a paid plan for higher limits

---

##  Additional Resources

- **Apify Documentation** - https://docs.apify.com
- **Twitter Scraper Lite** - https://apify.com/apidojo/twitter-scraper-lite
- **Apify API Reference** - https://docs.apify.com/api/v2
- **Project Integration Scripts** - See [Integration Scripts Guide](./02_INTEGRATION_SCRIPTS.md)

---

##  Security Notes

- Never commit your `APIFY_API_TOKEN` to version control
- Always use `.env` files and add them to `.gitignore`
- Rotate your API token regularly
- Use environment variables for sensitive data

---

##  Next Steps

1. Set up your Apify account and API token
2. Create your first Task for tweet collection
3. Run the task and verify results
4. Follow [Integration Scripts Guide](./02_INTEGRATION_SCRIPTS.md) to ingest data into the backend
5. Check the database to confirm tweets are stored