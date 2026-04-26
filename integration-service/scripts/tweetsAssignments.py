import requests
from DButills import fetch_tags, fetch_tweets, fetch_taggers, fetch_regular_taggers
import heapq
from typing import List, Dict, Tuple, Any
from collections import Counter


# --------- CONFIG ---------
URL = "https://cs-finals-project-production.up.railway.app/"
# --------------------------
# This file is responsible for:
# 1) Fetching tweets, tags and taggers from the DB
# 2) Finding tweets that are not assigned to any tagger yet
# 3) Dividing the unassigned tweets between the taggers, while trying to be as fair as possible regard to the intrest of the post, prioritized by the keywords in the tweet content.
# 4) Post the assignments to the DB (in the tags table)

def get_unassigned_tweets(tweets, tags):
  tweet_ids_in_tags = [tag["tweet_id"] for tag in tags]
  tweets_dont_appear_in_tags = []
  for tweet in tweets:
    if tweet["tweet_id"] not in tweet_ids_in_tags:
      tweets_dont_appear_in_tags.append(tweet)
  return tweets_dont_appear_in_tags
    
def get_taggers_devision(taggers, tweets_for_division):
#   regulaized_taggers = set()
#   regular_taggers = [t for t in taggers if t not in regulaized_taggers]
  tweets_number = len(tweets_for_division) * 2
  taggers_number = len(taggers)
  tweets_per_tagger_number = tweets_number // taggers_number
  extra_tweets = tweets_number % taggers_number
  print(f"tweets_per_tagger_number: {tweets_per_tagger_number}")
  print(f"extra_tweets: {extra_tweets}")
  taggers_devision = {tagger["tagger_id"]: tweets_per_tagger_number for tagger in taggers}
  
  counter = 0
  for tagger in taggers:
    if counter == extra_tweets:
      break
    tagger_id = tagger["tagger_id"]
    if taggers_devision[tagger_id]  == tweets_per_tagger_number:
      taggers_devision[tagger_id] += 1
      counter += 1
      
  return taggers_devision

def tweets_contain_keywords(words, tweets):
    tweets_with_words = []

    words_lower = [w.lower() for w in words]

    for tweet in tweets:
        text = tweet["tweet_content"].lower()

        for word in words_lower:
            if word in text:
                tweets_with_words.append(tweet)
                break

    other_tweets = [t for t in tweets if t not in tweets_with_words]
    return tweets_with_words, other_tweets

def tweets_devision(
    tweets_with_words: List[Dict[str, Any]],
    tweets_without_words: List[Dict[str, Any]],
    taggers: List[Dict[str, Any]],
    taggers_devision_dic: Dict[Any, int],
) -> List[Dict[str, Any]]:
    """
    Returns: list of dicts:
    { "tweet_id": ..., "first_tagger_id": ..., "second_tagger_id": ... }
    """

    # Extract tagger_ids from taggers list (expects dict with "tagger_id")
    tagger_ids = [t["tagger_id"] for t in taggers]

    # Build a heap of ( -remaining_quota, tagger_id ) for taggers with quota > 0
    heap: List[Tuple[int, Any]] = []
    for tid in tagger_ids:
        remaining = int(taggers_devision_dic.get(tid, 0))
        if remaining > 0:
            heap.append((-remaining, tid))
    heapq.heapify(heap)

    assignments: List[Dict[str, Any]] = []

    def assign_two_taggers(tweet: Dict[str, Any]) -> None:
        nonlocal heap

        if len(heap) < 2:
            raise ValueError("Not enough taggers with remaining quota to assign two distinct taggers.")

        # pick best 2 taggers (largest remaining)
        neg_r1, t1 = heapq.heappop(heap)
        neg_r2, t2 = heapq.heappop(heap)

        # They will be distinct because heap elements are per tagger_id
        # (Assuming no duplicates in heap)
        tweet_id = tweet.get("tweet_id") or tweet.get("Tweet_id")
        if tweet_id is None:
            raise KeyError("Tweet object must contain tweet_id (or Tweet_id / id).")

        assignments.append({
            "tweet_id": tweet_id,
            "first_tagger_id": t1,
            "second_tagger_id": t2,
        })

        # decrement remaining quotas (neg_r is negative)
        r1 = -neg_r1 - 1
        r2 = -neg_r2 - 1

        # update dict as well (optional but nice)
        taggers_devision_dic[t1] = r1
        taggers_devision_dic[t2] = r2

        # push back if still has quota
        if r1 > 0:
            heapq.heappush(heap, (-r1, t1))
        if r2 > 0:
            heapq.heappush(heap, (-r2, t2))

    # 1) First distribute tweets WITH words
    for tw in tweets_with_words:
        assign_two_taggers(tw)

    # 2) Then distribute tweets WITHOUT words using remaining quotas
    for tw in tweets_without_words:
        assign_two_taggers(tw)

    return assignments
 


def post_assignments_to_tags(assignments):
    url = f"{URL}/tags/"
    results = []
    payload = [{
            "tweet_id": a["tweet_id"],
            "first_tagger_id": a["first_tagger_id"],
            "second_tagger_id": a["second_tagger_id"],
            "label_first_tagger": None,
            "label_second_tagger": None,
            "expert_tag": None
        } for a in assignments]
    try:
            res = requests.post(f"{URL}/tags/assign-bulk", json=payload, timeout=15)
            res.raise_for_status()

    except requests.RequestException as e:
            results.append({
                "tweet_id": a.get("tweet_id"),
                "status": "failed",
                "error": str(e),
                "response_text": getattr(res, "text", None) if "res" in locals() else None
            })

    


def analyze_assignments(assignments):
    # 1) בדיקה כמה ציוצים יש וכמה ייחודיים
    tweet_ids = [a["tweet_id"] for a in assignments]
    total_assignments = len(assignments)
    unique_tweets = len(set(tweet_ids))
    duplicates = [tid for tid, c in Counter(tweet_ids).items() if c > 1]

    # 2) בדיקה שאין first==second
    same_tagger = [a for a in assignments if a["first_tagger_id"] == a["second_tagger_id"]]

    # 3) ספירת כמות העבודה לכל מתייג (first+second ביחד)
    tagger_counts = Counter()
    for a in assignments:
        tagger_counts[a["first_tagger_id"]] += 1
        tagger_counts[a["second_tagger_id"]] += 1

    # 4) סטטיסטיקה על השוויוניות
    counts = list(tagger_counts.values())
    min_count = min(counts) if counts else 0
    max_count = max(counts) if counts else 0

    print("========== SUMMARY ==========")
    print("Total assignments:", total_assignments)
    print("Unique tweet_ids:", unique_tweets)

    if unique_tweets == total_assignments:
        print("✅ All tweets are unique (no duplicates).")
    else:
        print("❌ There are duplicates!")
        print("Duplicate tweet_ids:", duplicates)

    if not same_tagger:
        print("✅ No tweet assigned to the same tagger twice.")
    else:
        print("❌ Some tweets have first_tagger_id == second_tagger_id")
        print("Examples:", same_tagger[:5])

    print("\n========== TAGGER LOAD ==========")
    for tid, c in tagger_counts.most_common():
        print(f"tagger {tid}: {c}")

    print("\n========== FAIRNESS CHECK ==========")
    print("Min tags assigned to a tagger:", min_count)
    print("Max tags assigned to a tagger:", max_count)
    print("Gap (max-min):", max_count - min_count)

    # סך כל התיוגים אמור להיות 2 לכל ציוץ
    expected_total_tags = total_assignments * 2
    actual_total_tags = sum(tagger_counts.values())

    print("\nExpected total tag assignments:", expected_total_tags)
    print("Actual total tag assignments:", actual_total_tags)

    if actual_total_tags == expected_total_tags:
        print("✅ Total tag count matches: each tweet got exactly 2 taggers.")
    else:
        print("❌ Total tag count mismatch!")

    return {
        "total_assignments": total_assignments,
        "unique_tweets": unique_tweets,
        "duplicates": duplicates,
        "same_tagger_count": len(same_tagger),
        "tagger_counts": dict(tagger_counts),
        "min_count": min_count,
        "max_count": max_count,
        "gap": max_count - min_count,
    }


def assign_tweets():
    tags = fetch_tags()
    tweets = fetch_tweets()
    taggers = fetch_taggers()
    unassigned_tweets = get_unassigned_tweets(tweets, tags)
    ##### tweets filter #####
    print (f"Total tweets: {len(tweets)}")
    print (f"Unassigned tweets: {len(unassigned_tweets)}")
    print("choose amount of tweets for division...")
    amount_for_division = int(input("amount: "))
    while amount_for_division > len(unassigned_tweets) or amount_for_division <= 0:
        print("Invalid amount. Please enter a number between 1 and", len(unassigned_tweets))
        amount_for_division = int(input("amount: "))    
    tweets_for_division = unassigned_tweets[:amount_for_division]  

    ##### taggers filter #####
    chosen_taggers = []
    print("choose taggers for division...")
    for tagger in taggers:
            print(f"tagger_id: {tagger['tagger_id']}, name: {tagger['tagger_name'][::-1]}")
            if input("include this tagger? (y/n) ") == "y":
                chosen_taggers.append(tagger)
    print (f"amount Chosen taggers: {len(chosen_taggers)}")
    print("names:")
    for tagger in chosen_taggers:
        print(f" - {tagger['tagger_name'][::-1]}")   
    
    ##### execute devision #####
    taggers_devision_dic = get_taggers_devision(chosen_taggers, tweets_for_division)
    print(taggers_devision_dic)


    ##### assign taggers #####
    tweets_with_words, other_tweets = tweets_contain_keywords(["islam", "Muslim", "sharia"], tweets_for_division)
    assignments = tweets_devision(tweets_with_words, other_tweets, chosen_taggers, taggers_devision_dic)

    taggers_dict = {}
    for assignment in assignments:
        taggers_dict[assignment["first_tagger_id"]] = taggers_dict.get(assignment["first_tagger_id"], 0) + 1
        taggers_dict[assignment["second_tagger_id"]] = taggers_dict.get(assignment["second_tagger_id"], 0) + 1
    
    analyze_assignments(assignments)


    print("would you like to post the assignments to the DB? (y/n)")
    if input() == "y":
        results = post_assignments_to_tags(assignments)
        print("\n========== POST RESULTS ==========")
        print(results)
    else:
        print("Aborting assignment.")

if __name__ == "__main__":  
    assign_tweets()



