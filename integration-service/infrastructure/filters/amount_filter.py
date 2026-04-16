from ...interfaces import TweetsFilter
from ...domain.tweet import TweetPost

class Amount_Filter(TweetsFilter):
    def __init__(self, amount: int):
        self.amount = amount

    def filter_tweets(self, tweets: list[TweetPost]) -> list[TweetPost]:
        return tweets[:self.amount]