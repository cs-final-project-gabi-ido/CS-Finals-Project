from abc import ABC, abstractmethod
from ..domain.tweet import TweetPost

class TweetsFilter(ABC):
    @abstractmethod
    def filter_tweets(self, tweets: list[TweetPost]) -> list[TweetPost]:
        pass