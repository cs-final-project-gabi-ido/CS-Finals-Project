import requests
from DButills import fetch_tweets
from fetchingFromApifyDataset import fetch_apify_dataset
from dataclasses import dataclass, asdict

# --------- CONFIG ---------
TWEETS_API_URL = "https://cs-finals-project-production.up.railway.app/tweets/bulk"
# --------------------------

from dataclasses import dataclass
import json

@dataclass
class TweetPost:
    tweet_id: str
    tweet_url: str
    tweet_author_id: int
    tweet_author_name: str
    tweet_content: str
    tweet_raw_jaon: str

def map_tweet(obj):
    return TweetPost(
        tweet_id=obj["id"],
        tweet_url=obj.get("url", ""),
        tweet_author_id=obj["author"]["id"],
        tweet_author_name=obj["author"]["userName"],
        tweet_content=obj["fullText"],
        tweet_raw_jaon=json.dumps(obj)
    )


def post_tweets(items: list[TweetPost]):
    payload = [asdict(item) for item in items]

    try:
        response = requests.post(
            TWEETS_API_URL,
            json=payload
        )

        print("Status code:", response.status_code)
        print("Response body:", response.text)

        response.raise_for_status()
        return response.json()

    except requests.exceptions.RequestException as e:
        print("Request failed:", e)
        raise

def remove_uploaded_tweets(new_tweets):
    # This function removes tweets that have already been uploaded to the database
    # It can be implemented by checking the tweet_id against the database and removing duplicates
    uploaded_tweets = fetch_tweets()
    uploaded_tweet_ids = set(tweet["tweet_id"] for tweet in uploaded_tweets)
    unique_tweets = [tweet for tweet in new_tweets if tweet.tweet_id not in uploaded_tweet_ids]
    return unique_tweets

def convert_data_to_tweet_posts(tweets):
    return [map_tweet(tweet) for tweet in tweets]

# --------- MAIN FUNCTION ---------
# This function post tweets to the tweets API
def post_tweets_from_apify(dataset_id):
    data = fetch_apify_dataset(dataset_id) 
    tweets = convert_data_to_tweet_posts(data)
    new_tweets = remove_uploaded_tweets(tweets) # Replace with your actual dataset ID
    print(f"Total tweets fetched from Apify: {len(tweets)}")
    print(f"Total new tweets to post: {len(new_tweets)}")
    selection = input("Press Enter to continue with posting the unique tweets to the database...")
    if selection == "":
        post_tweets(new_tweets)


if __name__ == "__main__":
    print("Fetching tweets from Apify dataset and posting to the database...")
    dataset_id = input("enter dataset id")
    post_tweets_from_apify(dataset_id)

