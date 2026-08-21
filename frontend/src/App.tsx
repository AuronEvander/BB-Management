import { useEffect, useMemo, useState } from "react";
import { api, type Team } from "./api";

export default function App() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedTeamId, setSelectedTeamId] = useState<number | null>(null);

  const [teamName, setTeamName] = useState("");
  const [teamCity, setTeamCity] = useState("");
  const [teamCoach, setTeamCoach] = useState("");

  const [playerName, setPlayerName] = useState("");
  const [playerPosition, setPlayerPosition] = useState("PG");
  const [playerNumber, setPlayerNumber] = useState(0);

  const selectedTeam = useMemo(
    () => teams.find((t) => t.id === selectedTeamId) ?? null,
    [teams, selectedTeamId]
  );

  async function refresh(keepSelection = true) {
    try {
      setError(null);
      const data = await api.listTeams();
      setTeams(data);
      if (!keepSelection || selectedTeamId === null) {
        setSelectedTeamId(data.length ? data[0].id : null);
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleAddTeam(e: React.FormEvent) {
    e.preventDefault();
    if (!teamName.trim()) return;
    try {
      const created = await api.createTeam({ name: teamName, city: teamCity, coach: teamCoach });
      setTeamName("");
      setTeamCity("");
      setTeamCoach("");
      await refresh();
      setSelectedTeamId(created.id);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function handleAddPlayer(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedTeam || !playerName.trim()) return;
    try {
      await api.createPlayer({
        name: playerName,
        position: playerPosition,
        jersey_number: Number(playerNumber),
        team_id: selectedTeam.id,
      });
      setPlayerName("");
      setPlayerNumber(0);
      await refresh();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function handleDeleteTeam(id: number) {
    try {
      await api.deleteTeam(id);
      await refresh(false);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function handleDeletePlayer(id: number) {
    try {
      await api.deletePlayer(id);
      await refresh();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  const totalPlayers = teams.reduce((sum, t) => sum + t.players.length, 0);

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="logo">BB</span>
          <div>
            <h1>BB-Management</h1>
            <p>Basketball team &amp; roster manager</p>
          </div>
        </div>
        <div className="stats">
          <div className="stat">
            <strong>{teams.length}</strong>
            <span>Teams</span>
          </div>
          <div className="stat">
            <strong>{totalPlayers}</strong>
            <span>Players</span>
          </div>
        </div>
      </header>

      {error && <div className="banner error">{error}</div>}

      <main className="layout">
        <section className="panel">
          <h2>Teams</h2>
          <ul className="team-list">
            {teams.map((team) => (
              <li
                key={team.id}
                className={team.id === selectedTeamId ? "team active" : "team"}
                onClick={() => setSelectedTeamId(team.id)}
              >
                <div>
                  <strong>{team.name}</strong>
                  <span className="muted">{team.city || "—"}</span>
                </div>
                <div className="team-meta">
                  <span className="pill">{team.players.length} players</span>
                  <button
                    className="icon-btn"
                    title="Delete team"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteTeam(team.id);
                    }}
                  >
                    ×
                  </button>
                </div>
              </li>
            ))}
            {!loading && teams.length === 0 && <li className="muted">No teams yet.</li>}
          </ul>

          <form className="form" onSubmit={handleAddTeam}>
            <h3>Add team</h3>
            <input
              placeholder="Team name"
              value={teamName}
              onChange={(e) => setTeamName(e.target.value)}
              required
            />
            <input
              placeholder="City"
              value={teamCity}
              onChange={(e) => setTeamCity(e.target.value)}
            />
            <input
              placeholder="Coach"
              value={teamCoach}
              onChange={(e) => setTeamCoach(e.target.value)}
            />
            <button type="submit" className="primary">
              Add team
            </button>
          </form>
        </section>

        <section className="panel wide">
          {selectedTeam ? (
            <>
              <div className="panel-head">
                <div>
                  <h2>{selectedTeam.name}</h2>
                  <p className="muted">
                    {selectedTeam.city || "Unknown city"} · Coach: {selectedTeam.coach || "—"}
                  </p>
                </div>
              </div>

              <table className="roster">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Name</th>
                    <th>Position</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {selectedTeam.players.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <span className="jersey">{p.jersey_number}</span>
                      </td>
                      <td>{p.name}</td>
                      <td>{p.position || "—"}</td>
                      <td>
                        <button className="icon-btn" onClick={() => handleDeletePlayer(p.id)}>
                          ×
                        </button>
                      </td>
                    </tr>
                  ))}
                  {selectedTeam.players.length === 0 && (
                    <tr>
                      <td colSpan={4} className="muted">
                        No players on this roster yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>

              <form className="form row" onSubmit={handleAddPlayer}>
                <h3>Add player</h3>
                <input
                  placeholder="Player name"
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  required
                />
                <select value={playerPosition} onChange={(e) => setPlayerPosition(e.target.value)}>
                  {["PG", "SG", "SF", "PF", "C"].map((pos) => (
                    <option key={pos} value={pos}>
                      {pos}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min={0}
                  max={99}
                  value={playerNumber}
                  onChange={(e) => setPlayerNumber(Number(e.target.value))}
                  className="num"
                />
                <button type="submit" className="primary">
                  Add player
                </button>
              </form>
            </>
          ) : (
            <p className="muted">Select or create a team to manage its roster.</p>
          )}
        </section>
      </main>
    </div>
  );
}
