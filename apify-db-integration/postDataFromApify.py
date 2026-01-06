import requests

# --------- CONFIG ---------
MY_DATASET_ID = "HmBNZsq46ptNqxwLu"
APIFY_DATASET_URL = f"https://api.apify.com/v2/datasets/{MY_DATASET_ID}/items"
TWEETS_API_URL = "https://cs-finals-project-production.up.railway.app/tweets"
# --------------------------

def fetch_apify_items():
    response = requests.get(APIFY_DATASET_URL, headers={})
    response.raise_for_status()
    return response.json()

def post_tweet(item):
    
    try:
        response = requests.post(TWEETS_API_URL, json=item)
        response.raise_for_status()
        return response.json()
        
    except requests.exceptions.RequestException as e:
        print(f"Error sending request: {e}")
        raise e

# --------- MAIN FUNCTION ---------
# This function fetches items from Apify, from a spesific datasetID and posts them to the tweets API
def main():
    items = fetch_apify_items()
    print(f"Fetched {len(items)} items from Apify")

    for item in items:
      try:
            result = post_tweet(item)
      except Exception as e:
            print("Failed to insert item:", item)
            print(e)


if __name__ == "__main__":
    main()
