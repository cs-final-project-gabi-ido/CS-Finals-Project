from typing import List, Dict, Any
from ...interfaces import TweetsSource, TweetsRepository, TweetsFilter
from ...domain.tweet import TweetPost

class inject_tweets:
    def __init__(self, source : TweetsSource, repository : TweetsRepository, filters : List[TweetsFilter]):
        self.source = source
        self.repository = repository
        self.filters = filters

    def inject_tweets(self):
        tweets = self.source.fetch_tweets()
        for tweet_filter in self.filters:
            tweets = tweet_filter.filter_tweets(tweets)
        self.repository.saveTweets(tweets)