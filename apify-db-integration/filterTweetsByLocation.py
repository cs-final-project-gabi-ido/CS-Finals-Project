
from fetchingFromApifyDataset import fetch_apify_dataset
from constanst import uk_locations_from_dataset_Fw3gEuY8uJv7fvZaY, uk_locations_from_dataset_Ez6x1H8qoiAH4FJRn, uk_locations

def available_locations(dataset_id):
    tweets = fetch_apify_dataset(dataset_id)
    locations = {
    tweet.get('author', {}).get('location').strip()
    for tweet in tweets
    if tweet.get('author', {}).get('location')
    }
    return locations

def filter_by_location(dataset_id, locations = []):
    # This function filters tweets by location
    tweets = fetch_apify_dataset(dataset_id)
    print(f"Total tweets fetched: {len(tweets)}")
    filtered_tweets = []
    for tweet in tweets:
        if tweet.get('author', {}).get('location'):
            tweet_location = tweet.get('author', {}).get('location', '').strip()
            if tweet_location in locations:
                filtered_tweets.append(tweet)
    return filtered_tweets

# this main function is taking all of the tweets we got from the dark search of apify by only terms and filter all the tweets that their authors located in uk.
if __name__ == "__main__":
    dataset_id = "Fw3gEuY8uJv7fvZaY"  # Replace with your actual dataset ID
    available_locations_in_dataset = available_locations(dataset_id)
    print(f"Available locations in the dataset: {available_locations_in_dataset}")
    filtered_tweets=filter_by_location(dataset_id, uk_locations)
    print(f"Number of tweets from the specified locations: {len(filtered_tweets)}")
    