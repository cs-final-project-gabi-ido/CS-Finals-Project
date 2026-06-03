from .infrastructure.apify.apify_tweets_source import apify_tweets_source
from .infrastructure.postgreSQL.postgreSQL_api_repository import postgreSQL_api_repository
from .constants.apify_constants import APIFY_DATASET_URL
from .constants.postgreSQL_api_constants import POSTGRESQL_API_URL
from .services.inject_tweets_to_repository.inject_tweets_to_repository import inject_tweets

def main():
    print("Starting the integration service...")
    print("would you like to activate the integration? (y/n)")
    response = input().lower()
    if response == "y":
        dataset_id = input("Enter the Apify dataset ID: ")
        source = apify_tweets_source(APIFY_DATASET_URL.format(dataset_id=dataset_id))
        repository = postgreSQL_api_repository(POSTGRESQL_API_URL)
        tweets_integration = inject_tweets(source, repository, filters=[])
        tweets_integration.inject_tweets()

    print("Injecting tweets to the repository finished.")
    print("would you like to assign tweets to taggers? (y/n)")
    response = input().lower()
    if response == "y":
        # assign_service = assignments_service(repository)
        # assign_service.assign_tweets_to_users(filters=[Amount_Filter(10), Banned_Taggers_Filter("", "")])
        print("Assigning tweets to taggers finished.")

        # i need from the assign service: get from user the rellevant taggers and the amount of tweets to assign to each tagger, 
        # get the tweets from the repository, filter the taggers and the tweets that have not been assigned, and then assign the tweets to the taggers in the repository.
