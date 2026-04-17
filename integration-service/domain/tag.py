from dataclasses import dataclass
@dataclass
class Tag:
    tweet_id: str
    first_tagger_id: str
    second_tagger_id: str
    label_first_tagger: str
    label_second_tagger: str
    expert_tag: str
    key_words_tagger_1: list[str]
    key_words_tagger_2: list[str]
    key_words_expert: list[str]
