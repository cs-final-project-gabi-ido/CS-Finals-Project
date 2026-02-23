from dataFetchingFromDB import *

tags = fetch_tags()
x_users = fetch_x_users()
tweets = fetch_tweets()

valuable_users = []
for x_user in x_users:
    username = x_user["user_name"]
    user_tweets = [tweet["tweet_id"] for tweet in tweets if tweet["tweet_author_name"] == username]
    user_tweets_tags = [tag for tag in tags if tag["tweet_id"] in user_tweets]

    is_user_valuable = any(((tag["label_first_tagger"] == "POSITIVE" and tag["label_second_tagger"] == "POSITIVE") or tag["expert_tag"]=="POSITIVE") for tag in user_tweets_tags)

    if is_user_valuable:
        valuable = "valuable"
        valuable_users.append(username)

    else:
        valuable = "not valuable"

print(valuable_users)
print("there are:", len(valuable_users), "valuable users")
    
    


