from apify_client import ApifyClient
from DButills import TweetPoolEntry, post_tweets_pool, fetch_tweets, fetch_tweets_pool ,get_scores, fetch_x_users

def map_tweet(obj, score: float):
    author = obj.get("author", {})
    return TweetPoolEntry(
        tweet_id=obj["id"],
        tweet_content=obj["fullText"],
        model_score=score,
        tweet_date=obj.get("createdAt", None)
    )

def model_prediction(tweets_content : list[str]) -> float:
    scores = get_scores(tweets_content)
    return scores["predictions"]

def filter_non_exist_tweets(tweets=[]):
    tweets_table = fetch_tweets()
    tweets_pool_table = fetch_tweets_pool()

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

def filter_existed_users(tweets=[]):
    x_users = fetch_x_users()
    x_users_names = set(user["user_name"] for user in x_users)
    filtered_items = []
    for item in tweets:
        author = item.get("author", {})
        if author["userName"] not in x_users_names:
            filtered_items.append(item)
    return filtered_items
    
def get_results_from_actor():
    # Initialize the ApifyClient with your API token
    client = ApifyClient("apify_api_FbogXAvsukNZfhAnJQxwujiRG7gei63F0eAu")

    # Run the Actor task and wait for it to finish
    run = client.task("3xjsaKayebIi96HqJ").call()

    items = list(client.dataset(run["defaultDatasetId"]).iterate_items())
    return items


def main():
    actor_items = get_results_from_actor()
    print(f"got {len(actor_items)} items from the actor")
    if input("do u want to continue? press y") == "y":
        items = filter_non_exist_tweets(actor_items)
        filtered_items = filter_existed_users(items)
        predicted_scores = model_prediction([item["fullText"] for item in filtered_items])

        high_scored_items = [pred for pred in predicted_scores if pred >= 0.5]
        print(f"len of predicted scores is {len(predicted_scores)} and len of filtered items is {len(filtered_items)}")
        print(f"len of high scored items is {len(high_scored_items)}")


        items_with_prediction = [
            map_tweet(item, score)
            for item, score in zip(filtered_items, predicted_scores)
        ]

        print(f"do u wanna post all of the tweets? {len(items_with_prediction)}? press y")
        if input() == "y":
            result = post_tweets_pool(items_with_prediction)
            print(result)
        else:
            print("abort")


if __name__ == "__main__":
    main()
            
