from abc import ABC, abstractmethod
from ..domain.tweet import TweetPost

# this interface defined the job of the tweets source class:
# to get tweets from a source and return them as a list of dictionaries

class TweetsSource(ABC):
    @abstractmethod
    def fetch_raw_tweets(self) -> list[dict]:
        pass

    def fetch_tweets(self) -> list[TweetPost]:
        raw_tweets = self.fetch_raw_tweets()
        return [self._map_tweet(tweet) for tweet in raw_tweets]
    
    @abstractmethod
    def _map_tweet(self, obj: dict) -> TweetPost:
        pass