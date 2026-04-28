from apify_client import ApifyClient
from DButills import TweetPoolEntry, post_tweets_pool

def map_tweet(obj, score: float):
    author = obj.get("author", {})
    return TweetPoolEntry(
        tweet_id=obj["id"],
        tweet_content=obj["fullText"],
        model_score=score
    )
def model_prediction(tweet_content : str) -> float:
    # Placeholder for your actual model prediction logic
    # For demonstration, we return a random score between 0 and 1
    import random
    return random.random()

# Initialize the ApifyClient with your API token
client = ApifyClient("apify_api_FbogXAvsukNZfhAnJQxwujiRG7gei63F0eAu")

# Run the Actor task and wait for it to finish
run = client.task("XCuPbVArTqMXcO7vM").call()

items = list(client.dataset(run["defaultDatasetId"]).iterate_items())

new_items = []
for item in items:
    predicted_score = model_prediction(item["fullText"])  # Replace with your actual model prediction function
    new_items.append(map_tweet(item, score=predicted_score))

result = post_tweets_pool(new_items[:5])

print(result)



# # Fetch and print Actor task results from the run's dataset (if there are any)
# for item in client.dataset(run["defaultDatasetId"]).iterate_items():
#     print(map_tweet(item))

#     tweets_for_csv = []
#     is_exist(tweet_id)


#     if not is_exist(tweet_id):
#         tweets_for_csv.append(map_tweet(item))

# pd.DataFrame(tweets_for_csv)


        
