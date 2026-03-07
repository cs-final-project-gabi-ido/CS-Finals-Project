from activateActors import activate_actors
from postTweets import post_tweets
from tweetsAssignments import assign_tweets

def main():
    # Activate the Apify actors to scrape tweets
    print("--Activating Apify actors to scrape tweets...--")
    scraped_data = activate_actors()
    # Extract tweets from the scraped data
    tweets = scraped_data
    # Post the scraped tweets to the database
    post_tweets(tweets)
    # Assign tweets to taggers and post the assignments to the database in tags table
    assign_tweets()


if __name__ == "__main__":
    main()