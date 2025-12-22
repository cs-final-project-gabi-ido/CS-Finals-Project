import pandas as pd
import requests
import os

BASE_URL = "https://cs-finals-project-production.up.railway.app"

def upload_tags_from_excel(file_path):
    file_name = os.path.basename(file_path)
    tagger_id = int(file_name.split('.')[0])
    
    df = pd.read_excel(file_path)
    
    df = df.dropna(subset=['tweet_id'])
    df['tweet_id'] = df['tweet_id'].astype(int)
    
    for index, row in df.iterrows(): 

        raw_tag = str(row['tag']).strip().lower()
        
        payload = {
            "tweet_id": int(row['tweet_id']),
            "first_tagger_id": tagger_id,
            "label_first_tagger": raw_tag,
            "second_tagger_id": None,
            "label_second_tagger": None
        }

        try:
            response = requests.post(f"{BASE_URL}/tags/", json=payload)
            if response.status_code in [201, 200]:
                print(f"Row {index}: Success (Tweet {row['tweet_id']})")
            else:
                print(f"Row {index}: Failed ({response.status_code}) - {response.text}")
        except Exception as e:
            print(f"Row {index}: Error connecting to server: {e}")