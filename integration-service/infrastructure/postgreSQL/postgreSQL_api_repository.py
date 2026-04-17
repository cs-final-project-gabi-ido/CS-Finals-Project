from dataclasses import asdict
from ...interfaces import TweetsRepository, TaggersRepository
import requests
from ...domain.tweet import TweetPost
from ...domain.tag import Tags

class PostgreSQLRepository(TweetsRepository, TaggersRepository):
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

    def getTaggers(self) -> list:
        result = requests.get(f"{self.connection_string}/taggers")
        taggers = result.json()
        return taggers
    
    def assignTweetsToTaggers(self, assignments: list[Tags]) -> None:
        try:
            response = requests.post(
                f"{self.connection_string}/tags/assign-bulk",
                json=assignments
            )
            print("Status code:", response.status_code)
            print("Response body:", response.text)
            response.raise_for_status()
            return response.json()

        except requests.exceptions.RequestException as e:
            print("Request failed:", e)
            raise