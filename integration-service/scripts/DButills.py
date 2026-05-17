import requests

# --------- CONFIG ---------
URL = "https://cs-finals-project-production.up.railway.app/"
# --------------------------

def fetch_tags():
  result = requests.get(f"{URL}/tags")
  tags = result.json()
  return tags

def fetch_tweets():
  result = requests.get(f"{URL}/tweets")
  tweets = result.json()
  return tweets

def fetch_taggers():
  result = requests.get(f'{URL}/taggers')
  taggers = result.json()
  return taggers

def fetch_x_users():
  result = requests.get(f'{URL}/x_users/users/')
  users = result.json()
  return users

def fetch_regular_taggers(taggers):
  return [tagger for tagger in taggers if not tagger["is_admin"]]

def fetch_tweets_pool():
  result = requests.get(f"{URL}/tweets_pool")
  tweets_pool = result.json()
  return tweets_pool

def put_tweet_pool(tweets: list[dict]):
    url = f"{URL}/tweets_pool/bulk_update"

    payload = [
        tweet for tweet in tweets
        if "tweet_id" in tweet
    ]

    response = requests.put(url, json=payload)

    if response.status_code != 200:
        raise Exception(f"Request failed: {response.status_code}, {response.text}")

    return response.json()

def get_scores(tweets_contents: list[str]):
    payload = {
        "content": tweets_contents
    }

    response = requests.post(f"{URL}/predict/", json=payload)

    response.raise_for_status()

    return response.json()
   


class TweetPoolEntry:
    def __init__(self, tweet_id, tweet_content, model_score, tweet_date=None):
        self.tweet_id = tweet_id
        self.tweet_content = tweet_content
        self.model_score = model_score
        self.tweet_date = tweet_date

def post_tweets_pool(tweets : list[TweetPoolEntry]):
  result = requests.post(f"{URL}/tweets_pool/bulk", json=[tweet.__dict__ for tweet in tweets])
  return result.json()

   