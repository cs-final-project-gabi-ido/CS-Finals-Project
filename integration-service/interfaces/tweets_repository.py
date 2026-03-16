from abc import ABC, abstractmethod
from ..domain.tweet import TweetPost

class TweetsRepository(ABC):
    @abstractmethod
    def getTweets(self) -> list[TweetPost]:
        pass

    @abstractmethod
    def saveTweets(self, tweets: list[TweetPost]) -> None:
        pass