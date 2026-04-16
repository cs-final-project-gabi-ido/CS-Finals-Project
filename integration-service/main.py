from .infrastructure.apify.apify_tweets_source import apify_tweets_source
from .infrastructure.postgreSQL.postgreSQL_api_repository import postgreSQL_api_repository
from .constants.apify_constants import APIFY_DATASET_URL
from .constants.postgreSQL_api_constants import POSTGRESQL_API_URL
from .services.inject_tweets_to_repository.inject_tweets_to_repository import inject_tweets

def main():
    source = apify_tweets_source(APIFY_DATASET_URL.format(dataset_id="40b9GSd7dwYJQfE7K"))
    repository = postgreSQL_api_repository(POSTGRESQL_API_URL)
    tweets_integration = inject_tweets(source, repository, filters=[])
    results = tweets_integration.inject_tweets()
    # assign_service = assignments_service(repository)
    # assign_service.assign_tweets_to_users(filters=[Amount_Filter(10), Banned_Taggers_Filter("", "")])
    