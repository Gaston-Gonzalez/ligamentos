import { describe, expect, it } from "vitest";
import {
  absenceBreakdown,
  attendanceForMatch,
  attendanceTimeline,
  computePlayerStats,
  duoConnections,
  formatPct,
  goalsForMatch,
  longestPresenceStreak,
  recordString,
  resultLabel,
  statusLabel,
  teamRecord,
  topAssists,
  topConnections,
  topScorers,
} from "./stats";
import type { SeedData } from "./types";

// Plantel y partidos inventados: cuatro partidos en dos campeonatos.
const data: SeedData = {
  championships: [
    { name: "Apertura 2025", slug: "apertura-2025" },
    { name: "Clausura 2025", slug: "clausura-2025" },
  ],
  players: [
    { name: "Bruno Díaz", slug: "bruno-diaz", aliases: ["Bruno"] },
    { name: "Carlos Ruiz", slug: "carlos-ruiz" },
    { name: "Diego Sosa", slug: "diego-sosa" },
  ],
  matches: [
    { index: 1, rival: "Rival A", championship: "Apertura 2025", pitch: 1, result: "W", goalsFor: 3, goalsAgainst: 1, date: "2025-03-01" },
    { index: 2, rival: "Rival B", championship: "Apertura 2025", pitch: 2, result: "D", goalsFor: 1, goalsAgainst: 1, date: "2025-03-08" },
    { index: 3, rival: "Rival A", championship: "Clausura 2025", pitch: 1, result: "L", goalsFor: 0, goalsAgainst: 2, date: "2025-08-02" },
    { index: 4, rival: "Rival C", championship: "Clausura 2025", pitch: null, result: "W", goalsFor: 2, goalsAgainst: 0, date: null },
  ],
  attendances: [
    { matchIndex: 1, player: "Diego Sosa", status: "not_registered" },
    { matchIndex: 2, player: "Diego Sosa", status: "absent" },
    { matchIndex: 3, player: "Diego Sosa", status: "present" },
    { matchIndex: 4, player: "Diego Sosa", status: "present" },
    { matchIndex: 1, player: "Bruno Díaz", status: "present" },
    { matchIndex: 2, player: "Bruno Díaz", status: "present" },
    { matchIndex: 3, player: "Bruno Díaz", status: "injury" },
    { matchIndex: 4, player: "Bruno", status: "present" },
    { matchIndex: 1, player: "Carlos Ruiz", status: "present" },
    { matchIndex: 2, player: "Carlos Ruiz", status: "travel" },
    { matchIndex: 3, player: "Carlos Ruiz", status: "present" },
    { matchIndex: 4, player: "Carlos Ruiz", status: "not_registered" },
    { matchIndex: 2, player: "Invitado", status: "absent" },
  ],
  goals: [
    { matchIndex: 1, player: "Bruno Díaz", isOwnGoal: false, assistPlayer: "Carlos Ruiz" },
    { matchIndex: 1, player: "Carlos Ruiz", isOwnGoal: false, assistPlayer: "Bruno Díaz" },
    { matchIndex: 1, player: null, isOwnGoal: true },
    { matchIndex: 2, player: "Bruno Díaz", isOwnGoal: false, assistPlayer: "Carlos Ruiz" },
    { matchIndex: 4, player: "Diego Sosa", isOwnGoal: false, assistPlayer: "Bruno" },
    { matchIndex: 4, player: "Diego Sosa", isOwnGoal: false },
  ],
};

describe("etiquetas", () => {
  it("traduce los estados de asistencia y deja pasar los desconocidos", () => {
    expect(statusLabel("present")).toBe("Presente");
    expect(statusLabel("absent")).toBe("Ausente");
    expect(statusLabel("injury")).toBe("Lesión");
    expect(statusLabel("travel")).toBe("Viaje");
    expect(statusLabel("not_registered")).toBe("No fichado");
    expect(statusLabel("otro")).toBe("otro");
  });

  it("traduce los resultados y usa una raya sin resultado", () => {
    expect(resultLabel("W")).toBe("Victoria");
    expect(resultLabel("D")).toBe("Empate");
    expect(resultLabel("L")).toBe("Derrota");
    expect(resultLabel(null)).toBe("—");
    expect(resultLabel(undefined)).toBe("—");
  });

  it("formatea porcentajes y récords", () => {
    expect(formatPct(0)).toBe("0%");
    expect(formatPct(2 / 3)).toBe("67%");
    expect(formatPct(1)).toBe("100%");
    expect(recordString(5, 2, 1)).toBe("5-2-1");
  });
});

describe("teamRecord", () => {
  it("suma partidos, goles y puntos (3 por victoria, 1 por empate)", () => {
    expect(teamRecord(data.matches)).toEqual({
      played: 4,
      wins: 2,
      draws: 1,
      losses: 1,
      goalsFor: 6,
      goalsAgainst: 4,
      points: 7,
    });
  });

  it("devuelve todo en cero sin partidos", () => {
    expect(teamRecord([])).toEqual({
      played: 0,
      wins: 0,
      draws: 0,
      losses: 0,
      goalsFor: 0,
      goalsAgainst: 0,
      points: 0,
    });
  });
});

describe("longestPresenceStreak", () => {
  it("no corta la racha con un partido sin fichar, sí con una falta", () => {
    expect(
      longestPresenceStreak(["present", "not_registered", "present", "absent", "present"]),
    ).toBe(2);
  });

  it("corta la racha con lesión o viaje", () => {
    expect(longestPresenceStreak(["present", "injury", "present", "travel", "present"])).toBe(1);
  });

  it("es cero sin presencias", () => {
    expect(longestPresenceStreak([])).toBe(0);
    expect(longestPresenceStreak(["absent", "not_registered"])).toBe(0);
  });
});

describe("computePlayerStats", () => {
  const bySlug = (championshipSlug?: string) =>
    new Map(computePlayerStats(data, championshipSlug).map((s) => [s.playerSlug, s]));

  it("calcula presencias, récord, goles, asistencias y racha de todo el historial", () => {
    const stats = bySlug();
    expect(stats.get("bruno-diaz")).toEqual({
      playerSlug: "bruno-diaz",
      playerName: "Bruno Díaz",
      played: 3,
      eligible: 4,
      attendancePct: 0.75,
      justifiedPct: 1,
      wins: 2,
      draws: 1,
      losses: 0,
      winRate: 2 / 3,
      goals: 2,
      assists: 2,
      longestStreak: 2,
    });
  });

  it("no cuenta como elegible un partido sin fichar y justifica lesión y viaje", () => {
    const carlos = bySlug().get("carlos-ruiz")!;
    expect(carlos.eligible).toBe(3);
    expect(carlos.played).toBe(2);
    expect(carlos.justifiedPct).toBe(1);
    expect(carlos.longestStreak).toBe(1);

    const diego = bySlug().get("diego-sosa")!;
    expect(diego.eligible).toBe(3);
    expect(diego.justifiedPct).toBe(2 / 3);
    expect(diego.goals).toBe(2);
  });

  it("filtra por campeonato", () => {
    const bruno = bySlug("clausura-2025").get("bruno-diaz")!;
    expect(bruno.eligible).toBe(2);
    expect(bruno.played).toBe(1);
    expect(bruno.wins).toBe(1);
    expect(bruno.goals).toBe(0);
    expect(bruno.assists).toBe(1);
  });

  it("devuelve una fila por jugador del plantel, con ceros si no tiene datos", () => {
    const stats = computePlayerStats({ ...data, attendances: [], goals: [] });
    expect(stats.map((s) => s.playerSlug)).toEqual(["bruno-diaz", "carlos-ruiz", "diego-sosa"]);
    for (const s of stats) {
      expect(s.attendancePct).toBe(0);
      expect(s.winRate).toBe(0);
      expect(s.longestStreak).toBe(0);
    }
  });
});

describe("goleadores y asistidores", () => {
  const rows = <T extends { player: { slug: string } }>(list: T[], key: keyof T) =>
    list.map((row) => [row.player.slug, row[key]]);

  it("ordena goleadores y no cuenta goles en contra", () => {
    expect(rows(topScorers(data), "goals")).toEqual([
      ["bruno-diaz", 2],
      ["diego-sosa", 2],
      ["carlos-ruiz", 1],
    ]);
  });

  it("respeta el campeonato y el límite", () => {
    expect(rows(topScorers(data, "clausura-2025"), "goals")).toEqual([["diego-sosa", 2]]);
    expect(topScorers(data, undefined, 1)).toHaveLength(1);
  });

  it("junta las asistencias dadas con un alias bajo el mismo jugador", () => {
    expect(rows(topAssists(data), "assists")).toEqual([
      ["carlos-ruiz", 2],
      ["bruno-diaz", 2],
    ]);
  });
});

describe("goalsForMatch y attendanceForMatch", () => {
  it("devuelve los goles de un partido, incluido el gol en contra", () => {
    expect(goalsForMatch(data, 1)).toHaveLength(3);
    expect(goalsForMatch(data, 3)).toEqual([]);
  });

  it("ordena la asistencia de un partido por nombre", () => {
    expect(attendanceForMatch(data, 2).map((a) => a.player)).toEqual([
      "Bruno Díaz",
      "Carlos Ruiz",
      "Diego Sosa",
      "Invitado",
    ]);
  });
});

describe("conexiones", () => {
  it("cuenta parejas goleador + asistente en un solo sentido", () => {
    expect(
      topConnections(data).map((c) => [c.scorer.slug, c.assister.slug, c.goals]),
    ).toEqual([
      ["bruno-diaz", "carlos-ruiz", 2],
      ["carlos-ruiz", "bruno-diaz", 1],
      ["diego-sosa", "bruno-diaz", 1],
    ]);
  });

  it("suma la dupla en ambos sentidos y separa goles y asistencias de cada uno", () => {
    const [first, second] = duoConnections(data);
    expect(first).toMatchObject({
      playerA: { slug: "bruno-diaz" },
      playerB: { slug: "carlos-ruiz" },
      goals: 3,
      goalsA: 2,
      assistsA: 1,
      goalsB: 1,
      assistsB: 2,
    });
    expect(second).toMatchObject({
      playerA: { slug: "bruno-diaz" },
      playerB: { slug: "diego-sosa" },
      goals: 1,
      goalsA: 0,
      assistsA: 1,
      goalsB: 1,
      assistsB: 0,
    });
  });
});

describe("attendanceTimeline", () => {
  it("cuenta presentes, lesiones y viajes por partido con fecha, en orden cronológico", () => {
    const expected = [
      { matchIndex: 1, date: "2025-03-01", rival: "Rival A", championship: "Apertura 2025", present: 2, injury: 0, travel: 0 },
      { matchIndex: 2, date: "2025-03-08", rival: "Rival B", championship: "Apertura 2025", present: 1, injury: 0, travel: 1 },
      { matchIndex: 3, date: "2025-08-02", rival: "Rival A", championship: "Clausura 2025", present: 2, injury: 1, travel: 0 },
    ];
    expect(attendanceTimeline(data)).toEqual(expected);
    expect(attendanceTimeline({ ...data, matches: [...data.matches].reverse() })).toEqual(expected);
  });
});

describe("absenceBreakdown", () => {
  it("cuenta lesiones, viajes y faltas e ignora a quien no está en el plantel", () => {
    const breakdown = absenceBreakdown(data);
    expect(breakdown).toMatchObject({
      injuries: 1,
      travels: 1,
      absent: 1,
      playersInjured: 1,
      playersTraveling: 1,
      playersAbsent: 1,
    });
    expect(breakdown.byInjury.map((row) => row.player.slug)).toEqual(["bruno-diaz"]);
    expect(breakdown.byTravel.map((row) => row.player.slug)).toEqual(["carlos-ruiz"]);
    expect(breakdown.byAbsent.map((row) => row.player.slug)).toEqual(["diego-sosa"]);
  });
});
