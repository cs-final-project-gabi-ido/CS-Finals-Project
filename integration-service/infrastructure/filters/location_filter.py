from ...interfaces import TweetsFilter
from ...domain.tweet import TweetPost

class location_filter(TweetsFilter):
    def __init__(self, locations: list[str] = []):
        self.locations = locations

    def add_location_using_gemini(self, raw_tweets: list[TweetPost]) -> None:
        raw_locations = [tweet.tweet_raw_json.get('author', {}).get('location', '').strip() for tweet in raw_tweets]
        # now we need gemini to classify the raw locations into our predefined locations and update the tweets accordingly

    def filter_tweets(self, tweets: list[TweetPost]) -> list[TweetPost]:
        filtered_tweets = []
        for tweet in tweets:
            tweet_raw_json = tweet.tweet_raw_json
            if tweet_raw_json.get('author', {}).get('location'):
                tweet_location = tweet_raw_json.get('author', {}).get('location', '').strip()
                if tweet_location in self.locations:
                    filtered_tweets.append(tweet)
        return filtered_tweets