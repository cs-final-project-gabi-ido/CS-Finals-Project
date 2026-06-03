import requests


def fetch_apify_dataset(dataset_id : str):
    APIFY_DATASET_URL = f"https://api.apify.com/v2/datasets/{dataset_id}/items"
    try:
        response = requests.get(APIFY_DATASET_URL)
        response.raise_for_status()
        return response.json()
    except requests.exceptions.RequestException as e:
        print(f"Error fetching dataset: {e}")
        raise e
    




