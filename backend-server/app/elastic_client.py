import os
from elasticsearch import AsyncElasticsearch

ELASTIC_URL = os.getenv("ELASTIC_URL")
ELASTIC_USER = os.getenv("ELASTIC_USER", "elastic")
ELASTIC_PASS = os.getenv("ELASTIC_PASSWORD")

async def connect_to_elastic():
    if not ELASTIC_URL:
        print("ELASTIC_URL not set, skipping Elastic connection.")
        return None

    print(f"Connecting to Elasticsearch at {ELASTIC_URL}...")
    try:
        client = AsyncElasticsearch(
            ELASTIC_URL,
            basic_auth=(ELASTIC_USER, ELASTIC_PASS)
        )
        info = await client.info()
        print(f"Connected to Elastic! Version: {info['version']['number']}")
        return client
    except Exception as e:
        print(f"Error connecting to Elastic: {e}")
        return None

async def close_elastic_connection(client: AsyncElasticsearch | None):
    if client:
        print("Closing Elasticsearch connection...")
        await client.close()