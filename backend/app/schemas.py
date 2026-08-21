from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class PlayerBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=120)
    position: str = Field(default="", max_length=40)
    jersey_number: int = Field(default=0, ge=0, le=99)


class PlayerCreate(PlayerBase):
    team_id: int


class PlayerUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=120)
    position: str | None = Field(default=None, max_length=40)
    jersey_number: int | None = Field(default=None, ge=0, le=99)
    team_id: int | None = None


class Player(PlayerBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    team_id: int
    created_at: datetime


class TeamBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=120)
    city: str = Field(default="", max_length=120)
    coach: str = Field(default="", max_length=120)


class TeamCreate(TeamBase):
    pass


class TeamUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=120)
    city: str | None = Field(default=None, max_length=120)
    coach: str | None = Field(default=None, max_length=120)


class Team(TeamBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
    players: list[Player] = []
