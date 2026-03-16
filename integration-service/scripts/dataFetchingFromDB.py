import requests

URL = "https://cs-finals-project-production.up.railway.app/"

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
  result = requests.get(f'{URL}/x_users/users')
  x_users = result.json()
  return x_users
  