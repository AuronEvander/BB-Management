from sqlalchemy import select
from sqlalchemy.orm import Session

from . import models

SEED_TEAMS = [
    {
        "name": "Chicago Bulls",
        "city": "Chicago",
        "coach": "Billy Donovan",
        "players": [
            {"name": "Coby White", "position": "PG", "jersey_number": 0},
            {"name": "Zach LaVine", "position": "SG", "jersey_number": 8},
            {"name": "Nikola Vucevic", "position": "C", "jersey_number": 9},
        ],
    },
    {
        "name": "Golden State Warriors",
        "city": "San Francisco",
        "coach": "Steve Kerr",
        "players": [
            {"name": "Stephen Curry", "position": "PG", "jersey_number": 30},
            {"name": "Draymond Green", "position": "PF", "jersey_number": 23},
        ],
    },
]


def seed_if_empty(db: Session) -> None:
    existing = db.scalars(select(models.Team).limit(1)).first()
    if existing is not None:
        return

    for team_data in SEED_TEAMS:
        players = team_data.pop("players", [])
        team = models.Team(**team_data)
        for player_data in players:
            team.players.append(models.Player(**player_data))
        db.add(team)
    db.commit()
