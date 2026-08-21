export interface Player {
  id: number;
  name: string;
  position: string;
  jersey_number: number;
  team_id: number;
  created_at: string;
}

export interface Team {
  id: number;
  name: string;
  city: string;
  coach: string;
  created_at: string;
  players: Player[];
}

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    let detail = res.statusText;
    try {
      const body = await res.json();
      detail = body.detail || detail;
    } catch {
      // ignore
    }
    throw new Error(detail);
  }
  if (res.status === 204) {
    return undefined as T;
  }
  return res.json() as Promise<T>;
}

export const api = {
  listTeams: () => request<Team[]>("/api/teams"),
  createTeam: (data: { name: string; city: string; coach: string }) =>
    request<Team>("/api/teams", { method: "POST", body: JSON.stringify(data) }),
  deleteTeam: (id: number) => request<void>(`/api/teams/${id}`, { method: "DELETE" }),
  createPlayer: (data: {
    name: string;
    position: string;
    jersey_number: number;
    team_id: number;
  }) => request<Player>("/api/players", { method: "POST", body: JSON.stringify(data) }),
  deletePlayer: (id: number) => request<void>(`/api/players/${id}`, { method: "DELETE" }),
};
