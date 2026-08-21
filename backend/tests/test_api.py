import os
import tempfile

import pytest
from fastapi.testclient import TestClient


@pytest.fixture()
def client(monkeypatch):
    tmp_dir = tempfile.mkdtemp()
    db_path = os.path.join(tmp_dir, "test.db")
    monkeypatch.setenv("BB_DATABASE_URL", f"sqlite:///{db_path}")

    import importlib

    from app import crud, database, main, models, seed

    # Reload in dependency order so ORM models re-register their tables
    # against the freshly-configured engine/metadata for the temp database.
    importlib.reload(database)
    importlib.reload(models)
    importlib.reload(crud)
    importlib.reload(seed)
    importlib.reload(main)

    with TestClient(main.app) as c:
        yield c


def test_health(client):
    resp = client.get("/api/health")
    assert resp.status_code == 200
    assert resp.json() == {"status": "ok"}


def test_seed_data_present(client):
    resp = client.get("/api/teams")
    assert resp.status_code == 200
    teams = resp.json()
    assert len(teams) >= 2
    names = {t["name"] for t in teams}
    assert "Chicago Bulls" in names


def test_create_team_and_player(client):
    resp = client.post(
        "/api/teams",
        json={"name": "Test Team", "city": "Testville", "coach": "Coach Test"},
    )
    assert resp.status_code == 201
    team = resp.json()
    team_id = team["id"]

    resp = client.post(
        "/api/players",
        json={"name": "Test Player", "position": "SF", "jersey_number": 42, "team_id": team_id},
    )
    assert resp.status_code == 201

    resp = client.get(f"/api/teams/{team_id}")
    assert resp.status_code == 200
    assert len(resp.json()["players"]) == 1
    assert resp.json()["players"][0]["name"] == "Test Player"


def test_duplicate_team_rejected(client):
    payload = {"name": "Dupe Team", "city": "X", "coach": "Y"}
    assert client.post("/api/teams", json=payload).status_code == 201
    assert client.post("/api/teams", json=payload).status_code == 409


def test_delete_team(client):
    resp = client.post("/api/teams", json={"name": "Temp Team", "city": "", "coach": ""})
    team_id = resp.json()["id"]
    assert client.delete(f"/api/teams/{team_id}").status_code == 204
    assert client.get(f"/api/teams/{team_id}").status_code == 404
