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
    datasetIDs = [
    "WgTdkIBclTITP80uz",
    "8utEqrkooBlJHr99Q",
    "rPL4HlIbn3EQZ3jpy",
    "MBSwCQUdN1BoqfCwv",
    "F419eCOYWrGLJTLBM",
    "dpvBagKZVAeL2L1Dk",
    "So0hCahc34edvG33E",
    "ckjZKSCD0VkEcI07V",
    "OzueEmVZ84qkzxNSK",
    "LUQJNhMu8st44ZyNd",
    "0iOPb5f0etjUA1ehU",
    "CYLXBPY3h4aWyxYoP",
    "Baj359avT346jshgO",
    "BzF6t58t5Ot8FmlaL",
    "iHkZyeggzQbOjZTAz",
    "eRUrAgYYeTFJ72JpM",
    "WtbogKHZFPso7vZCN",
    "EOIWx9doTK01O1gCS",
]
    tweets = []
    for dataset in datasetIDs:
        items = fetch_apify_items(dataset)
        tweets.extend(items)
        print(f"Fetched {len(items)} items from Apify")
    for tweet in tweets:
        post_tweet(tweet)
    print (f"Total tweets to post: {len(tweets)}")


if __name__ == "__main__":
    main()
