from abc import ABC, abstractmethod
from ..domain.tagger import Tagger
from ..domain.tag import Tag

class TaggersRepository(ABC):
    @abstractmethod
    def getTaggers(self) -> list[Tagger]:
        pass

    @abstractmethod 
    def assignTweetsToTaggers(self, assignments: list[dict]) -> None:
        pass

    @abstractmethod
    def getAssignedTweets(self) -> list[Tag]:
        pass
    
    @abstractmethod
    def assignTweetToTagger(self, tweet_id: list[str], tagger_id: list[str]) -> None:
        pass

    
