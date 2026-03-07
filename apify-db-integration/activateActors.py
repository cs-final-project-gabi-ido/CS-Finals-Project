import requests

# --------- CONFIG ---------
APIFY_ACTORS_URL = "https://api.apify.com/v2/acts/apidojo~tweet-scraper/run-sync-get-dataset-items?token=apify_api_FbogXAvsukNZfhAnJQxwujiRG7gei63F0eAu"
# --------------------------

def activate_actors():
    try:
        response = requests.post(APIFY_ACTORS_URL, json={})
        response.raise_for_status()
        return response.json()
    except requests.exceptions.RequestException as e:
        print(f"Error sending request: {e}")
        raise e    
    