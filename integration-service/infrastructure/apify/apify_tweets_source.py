import requests
from ...interfaces import TweetsSource
from ...domain.tweet import TweetPost
import json

class ApifyTweetsSource(TweetsSource):
    def __init__(self, api_url: str):
        self.api_url = api_url
    
    def fetch_raw_tweets(self, dataset_id : str) -> list[dict]:
        try:
            response = requests.get(self.api_url.format(dataset_id=dataset_id))
            response.raise_for_status()
            return response.json()
        except requests.exceptions.RequestException as e:
            print(f"Error fetching dataset number {dataset_id}: {e}")
            raise e
    
    def _map_tweet(self, obj: dict) -> TweetPost:
        return TweetPost(
        tweet_id=obj["id"],
        tweet_url=obj.get("url", ""),
        tweet_author_id=obj["author"]["id"],
        tweet_author_name=obj["author"]["userName"],
        tweet_content=obj["fullText"],
        tweet_raw_jaon=json.dumps(obj)
        )    
    