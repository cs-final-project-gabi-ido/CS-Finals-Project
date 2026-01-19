import requests

# --------- CONFIG ---------
MY_DATASET_ID = "HmBNZsq46ptNqxwLu"
APIFY_DATASET_URL = f"https://api.apify.com/v2/datasets/{MY_DATASET_ID}/items"
TWEETS_API_URL = "https://cs-finals-project-production.up.railway.app/tweets/"
# --------------------------

def fetch_apify_items(datasetID):
    response = requests.get(f"https://api.apify.com/v2/datasets/{datasetID}/items", headers={})
    response.raise_for_status()
    return response.json()

def post_tweet(item):
    
    try:
        response = requests.post(TWEETS_API_URL, json=item)
        print(response.status_code)
        response.raise_for_status()
        return response.json()
        
    except requests.exceptions.RequestException as e:
        print(f"Error sending request: {e}")
        raise e

# --------- MAIN FUNCTION ---------
# This function fetches items from Apify, from a spesific datasetID and posts them to the tweets API
def main():
    datasetIDs = [ "KpdnoOrTc5Fu3gdtr", "48ALHACulSuqWssD2", "KrIcLvtbRHWarfavI", "6NbYffTm9KCdBTzhB", "taJDyuVDhYL2Y7Aqm", "p08hDbUPARiTRGAHU", "R8ILSxPSgfxuuOyd6", "ZviQzFP8xUMEqAFCe"]
    for dataset in datasetIDs:
        items = fetch_apify_items(dataset)
        print(f"Fetched {len(items)} items from Apify")
        for item in items:
          try: 
                raw = item.get("tweet_raw_jaon")
                if  raw.get("isRetweet") is True:
                    item["tweet_content"] = raw.get("retweet").get("text")
                result = post_tweet(item)
          except Exception as e:
                print("error:",e)


if __name__ == "__main__":
    main()
