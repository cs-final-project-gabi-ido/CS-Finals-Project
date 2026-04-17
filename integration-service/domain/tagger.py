from dataclasses import dataclass, asdict

@dataclass
class Tagger:
    tagger_id: str
    tagger_name: str
    is_admin: bool
    tagger_email: str
    tagger_phone_number: str
