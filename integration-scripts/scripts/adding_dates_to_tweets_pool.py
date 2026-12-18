from fetchingFromApifyDataset import fetch_apify_dataset
from db_utils import TweetPoolEntry, post_tweets_pool, fetch_tweets, fetch_tweets_pool ,get_scores, fetch_x_users,put_tweet_pool

def chunk_list(data, chunk_size):
    for i in range(0, len(data), chunk_size):
        yield data[i:i + chunk_size]

def main():
    tweets = fetch_tweets_pool()
    tweets_pool = [tweet for tweet in tweets if tweet["tweet_date"] is None]
    print(f"Fetched {len(tweets_pool)} tweets pool entries with non-null dates out of {len(tweets)} total entries.")
    datests_ids  = ['k44ESM0VrADbf9SEB','0vD5cWxKsLFt41npr', 'NJ7tbgkGaWRgs2Wcu', 'PkdK1jNRYMaYgVzbO', 'U0JzSFKPmC22ruZ4A', 'mpkX70nkZOfKcg7pG', 'cBRIxF7Mg1eheYaeS', 'tdU1QZVYA2eslJzlp', '1ol1OK8h6OfBDyo1m', 'xCa4LcZ8zxcCBgYdl', '4GpizPnBAR1hgkFbg', 'WCM8YlwzyIswdPyzE', 'ZDrhp4GdkiehgPNlL', 'aqaQpgOya6nyE1zhc', '4i9rV7LkJdLeGcBb5', 'OZ92uGSA1dZ5Yywhz' ]

    dataset_map = {}

    for dataset_id in datests_ids:
        dataset = fetch_apify_dataset(dataset_id)
        for item in dataset:
            dataset_map[item["id"]] = item["createdAt"]

    # =========================
    # 2. Build CLEAN new structure
    # =========================
    cleaned_tweets = []

    for tweet in tweets_pool:
        tweet_id = tweet["tweet_id"]

        cleaned_tweets.append({
            "tweet_id": tweet_id,
            "tweet_date": dataset_map.get(tweet_id)
        })

    print(f"Prepared {len(cleaned_tweets)} tweets with updated dates from {len(tweets_pool)} tweets pool entries.")

    # =========================
    # 3. Confirmation + batch update
    # =========================
    if input("do you want to update the tweets pool? (y/n) ") == "y":

        BATCH_SIZE = 500
        total_updated = 0
        total_batches = (len(cleaned_tweets) + BATCH_SIZE - 1) // BATCH_SIZE

        for i, batch in enumerate(chunk_list(cleaned_tweets, BATCH_SIZE), start=1):
            result = put_tweet_pool(batch)

            print(f"batch {i}/{total_batches} updated: {result}")

            if isinstance(result, dict):
                total_updated += result.get("updated", 0)

        print(f"done. total updated: {total_updated}")


if __name__ == "__main__":
    main()