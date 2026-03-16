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

def fetch_regular_taggers(taggers):
  return [tagger for tagger in taggers if not tagger["is_admin"]]
  