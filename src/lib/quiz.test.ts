import { describe, expect, it } from "vitest";
import seed from "../../data/seed.json";
import {
  buildQuizPack,
  categoryLabel,
  formatDayLabel,
  quizDayKey,
  triviaRank,
  whoRank,
} from "./quiz";
import { recordString, teamRecord } from "./stats";
import type { SeedData } from "./types";

const data = seed as unknown as SeedData;

describe("categoryLabel", () => {
  it("muestra el nombre de la categoría y deja pasar las desconocidas", () => {
    expect(categoryLabel("goleo")).toBe("Goleo");
    expect(categoryLabel("rival")).toBe("Rivales");
    expect(categoryLabel("otra")).toBe("otra");
  });
});

describe("quizDayKey", () => {
  it("cambia de día a la medianoche de Montevideo, no a la de UTC", () => {
    expect(quizDayKey(new Date("2026-01-01T02:59:00Z"))).toBe("2025-12-31");
    expect(quizDayKey(new Date("2026-01-01T03:00:00Z"))).toBe("2026-01-01");
  });
});

describe("formatDayLabel", () => {
  it("formatea la fecha en español sin puntos", () => {
    expect(formatDayLabel("2026-03-05")).toBe("5 mar 2026");
  });

  it("devuelve el texto tal cual si no es una fecha", () => {
    expect(formatDayLabel("hoy")).toBe("hoy");
  });
});

describe("triviaRank", () => {
  it("asigna el rango según la proporción de aciertos", () => {
    expect(triviaRank(0, 0)).toBe("Sin datos");
    expect(triviaRank(8, 8)).toBe("Crack del plantel");
    expect(triviaRank(6, 8)).toBe("Titular");
    expect(triviaRank(4, 8)).toBe("Suplente");
    expect(triviaRank(2, 8)).toBe("En el banco");
    expect(triviaRank(1, 8)).toBe("Lesionado");
  });
});

describe("whoRank", () => {
  it("asigna el rango según los intentos", () => {
    expect(whoRank(1, false)).toBe("No estaba convocado");
    expect(whoRank(1, true)).toBe("Lo tenías claro");
    expect(whoRank(2, true)).toBe("Titular");
    expect(whoRank(3, true)).toBe("Entró en el segundo tiempo");
    expect(whoRank(4, true)).toBe("Pidió el cambio");
    expect(whoRank(6, true)).toBe("Sobre la hora");
  });
});

describe("buildQuizPack", () => {
  const dayKey = "2026-03-05";
  const pack = buildQuizPack(data, dayKey);

  it("es el mismo para el mismo día", () => {
    expect(buildQuizPack(data, dayKey)).toEqual(pack);
  });

  it("resume el récord del equipo", () => {
    const record = teamRecord(data.matches);
    expect(pack.dayKey).toBe(dayKey);
    expect(pack.dayLabel).toBe(formatDayLabel(dayKey));
    expect(pack.summary).toEqual({
      matches: data.matches.length,
      players: data.players.length,
      record: recordString(record.wins, record.draws, record.losses),
      goalsFor: record.goalsFor,
      goalsAgainst: record.goalsAgainst,
    });
  });

  it("trae ocho preguntas diarias distintas", () => {
    expect(pack.daily).toHaveLength(8);
    expect(new Set(pack.daily.map((q) => q.id)).size).toBe(8);
  });

  it("cada pregunta tiene opciones distintas y la respuesta apunta a una de ellas", () => {
    for (const question of [...pack.daily, ...pack.streak]) {
      expect(question.choices.length).toBeGreaterThanOrEqual(2);
      expect(new Set(question.choices).size).toBe(question.choices.length);
      expect(question.answer).toBeGreaterThanOrEqual(0);
      expect(question.answer).toBeLessThan(question.choices.length);
    }
  });

  it("la racha no repite preguntas y trae como mucho cuatro por categoría", () => {
    expect(new Set(pack.streak.map((q) => q.id)).size).toBe(pack.streak.length);
    const perCategory = new Map<string, number>();
    for (const question of pack.streak) {
      perCategory.set(question.category, (perCategory.get(question.category) ?? 0) + 1);
    }
    for (const count of perCategory.values()) {
      expect(count).toBeLessThanOrEqual(4);
    }
  });

  it("cada «¿quién es?» tiene cinco pistas y ninguna combinación se repite", () => {
    expect(pack.who.length).toBeGreaterThan(0);
    for (const puzzle of pack.who) {
      expect(puzzle.clues).toHaveLength(5);
    }
    const signatures = pack.who.map((puzzle) => puzzle.clues.join("\n"));
    expect(new Set(signatures).size).toBe(signatures.length);
  });

  it("el plantel va ordenado por nombre y trae a todos", () => {
    expect(pack.roster).toHaveLength(data.players.length);
    const names = pack.roster.map((player) => player.name);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, "es")));
  });
});
