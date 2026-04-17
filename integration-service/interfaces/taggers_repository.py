from abc import ABC, abstractmethod
from ..domain.tagger import Tagger

class TaggersRepository(ABC):
    @abstractmethod
    def getTaggers(self) -> list[Tagger]:
        pass

    @abstractmethod 
    def assignTweetsToTaggers(self, assignments: list[dict]) -> None:
        pass
