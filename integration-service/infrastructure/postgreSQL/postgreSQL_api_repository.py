from dataclasses import asdict

from ...interfaces import TweetsRepository
import requests
from ...domain.tweet import TweetPost

class PostgreSQLRepository(TweetsRepository):
    def __init__(self, connection_string: str):
        self.connection_string = connection_string

    def getTweets(self) -> list[TweetPost]:
        result = requests.get(f"{self.connection_string}/tweets")
        tweets = result.json()
        return tweets
    
    def saveTweets(self, tweets: list[TweetPost]) -> None:
        payload = [asdict(tweet) for tweet in tweets]
        try:
            response = requests.post(
                f"{self.connection_string}/tweets/bulk",
                json=payload
            )
            print("Status code:", response.status_code)
            print("Response body:", response.text)
            response.raise_for_status()
            return response.json()

        except requests.exceptions.RequestException as e:
            print("Request failed:", e)
            raise