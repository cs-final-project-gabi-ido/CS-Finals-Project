from dataclasses import dataclass

@dataclass
class TweetPost:
    tweet_id: str
    tweet_url: str
    tweet_author_id: int
    tweet_author_name: str
    tweet_content: str
    tweet_raw_jaon: str