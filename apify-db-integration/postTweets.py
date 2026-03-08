import requests

# --------- CONFIG ---------
TWEETS_API_URL = "https://cs-finals-project-production.up.railway.app/tweets/"
# --------------------------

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
# This function post tweets to the tweets API
def post_tweets(tweets = []):
    
    for tweet in tweets:
        post_tweet(tweet)
    print (f"Total tweets to post: {len(tweets)}")

