from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from . import models, schemas


def list_teams(db: Session) -> list[models.Team]:
    stmt = select(models.Team).options(selectinload(models.Team.players)).order_by(models.Team.name)
    return list(db.scalars(stmt).all())


def get_team(db: Session, team_id: int) -> models.Team | None:
    stmt = (
        select(models.Team)
        .options(selectinload(models.Team.players))
        .where(models.Team.id == team_id)
    )
    return db.scalars(stmt).first()


def get_team_by_name(db: Session, name: str) -> models.Team | None:
    stmt = select(models.Team).where(models.Team.name == name)
    return db.scalars(stmt).first()


def create_team(db: Session, team: schemas.TeamCreate) -> models.Team:
    db_team = models.Team(name=team.name, city=team.city, coach=team.coach)
    db.add(db_team)
    db.commit()
    db.refresh(db_team)
    return db_team


def update_team(db: Session, db_team: models.Team, team: schemas.TeamUpdate) -> models.Team:
    for field, value in team.model_dump(exclude_unset=True).items():
        setattr(db_team, field, value)
    db.commit()
    db.refresh(db_team)
    return db_team


def delete_team(db: Session, db_team: models.Team) -> None:
    db.delete(db_team)
    db.commit()


def get_player(db: Session, player_id: int) -> models.Player | None:
    return db.get(models.Player, player_id)


def create_player(db: Session, player: schemas.PlayerCreate) -> models.Player:
    db_player = models.Player(
        name=player.name,
        position=player.position,
        jersey_number=player.jersey_number,
        team_id=player.team_id,
    )
    db.add(db_player)
    db.commit()
    db.refresh(db_player)
    return db_player


def update_player(db: Session, db_player: models.Player, player: schemas.PlayerUpdate) -> models.Player:
    for field, value in player.model_dump(exclude_unset=True).items():
        setattr(db_player, field, value)
    db.commit()
    db.refresh(db_player)
    return db_player


def delete_player(db: Session, db_player: models.Player) -> None:
    db.delete(db_player)
    db.commit()
