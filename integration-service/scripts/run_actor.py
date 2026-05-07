from apify_client import ApifyClient
from DButills import TweetPoolEntry, post_tweets_pool, fetch_tweets, fetch_pool_tweets ,get_scores

def map_tweet(obj, score: float):
    author = obj.get("author", {})
    return TweetPoolEntry(
        tweet_id=obj["id"],
        tweet_content=obj["fullText"],
        model_score=score
    )

def model_prediction(tweets_content : list[str]) -> float:
    scores = get_scores(tweets_content)
    return scores

def filter_non_exist_tweets(tweets=[]):
    tweets_table = fetch_tweets()
    tweets_pool_table = fetch_pool_tweets()

    existing_ids = set()

    for t in tweets_table:
        existing_ids.add(t["tweet_id"])

    for t in tweets_pool_table:
        existing_ids.add(t["tweet_id"])

    filtered_tweets = []
    for tweet in tweets:
        if tweet["id"] not in existing_ids:
            filtered_tweets.append(tweet)

    return filtered_tweets

def get_results_from_actor():
    # Initialize the ApifyClient with your API token
    client = ApifyClient("apify_api_FbogXAvsukNZfhAnJQxwujiRG7gei63F0eAu")

    # Run the Actor task and wait for it to finish
    run = client.task("XCuPbVArTqMXcO7vM").call()

    items = list(client.dataset(run["defaultDatasetId"]).iterate_items())
    return items

    


actor_items = get_results_from_actor()
filtered_items = filter_non_exist_tweets(actor_items)

items_with_prediction = []
for item in filtered_items:
    predicted_score = model_prediction(item["fullText"])  # Replace with your actual model prediction function
    items_with_prediction.append(map_tweet(item, score=predicted_score))

print(f"do u wanna post all of the tweets? {len(items_with_prediction)}? press y")
if input() == "y":
    result = post_tweets_pool(items_with_prediction)
    print(result)
else:
    print("abort")





        
