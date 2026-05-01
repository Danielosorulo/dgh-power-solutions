import { describe, it, expect } from "vitest";
import {
  parseFloatSafe,
  parseIntSafe,
  parsePercent,
  parseNonNegative,
  parsePositiveInt,
} from "../validation";

describe("parseFloatSafe", () => {
  it("parsea strings numéricos normales", () => {
    expect(parseFloatSafe("12.5")).toBe(12.5);
    expect(parseFloatSafe("0")).toBe(0);
    expect(parseFloatSafe("-3.7")).toBe(-3.7);
  });

  it("usa fallback para strings vacíos o no numéricos", () => {
    expect(parseFloatSafe("")).toBe(0);
    expect(parseFloatSafe("abc")).toBe(0);
    expect(parseFloatSafe("", { fallback: 42 })).toBe(42);
    expect(parseFloatSafe("xyz", { fallback: -1 })).toBe(-1);
  });

  it("acepta number directamente", () => {
    expect(parseFloatSafe(7.5)).toBe(7.5);
    expect(parseFloatSafe(NaN)).toBe(0);
    expect(parseFloatSafe(Infinity)).toBe(0);
  });

  it("hace clamp con min/max", () => {
    expect(parseFloatSafe("150", { min: 0, max: 100 })).toBe(100);
    expect(parseFloatSafe("-5", { min: 0, max: 100 })).toBe(0);
    expect(parseFloatSafe("50", { min: 0, max: 100 })).toBe(50);
  });

  it("min y max funcionan independientemente", () => {
    expect(parseFloatSafe("999", { min: 0 })).toBe(999);
    expect(parseFloatSafe("-1", { max: 100 })).toBe(-1);
  });
});

describe("parseIntSafe", () => {
  it("trunca decimales", () => {
    expect(parseIntSafe("12.9")).toBe(12);
    expect(parseIntSafe(7.7)).toBe(7);
  });

  it("usa radix 10 (no hexadecimal accidental)", () => {
    expect(parseIntSafe("0x10")).toBe(0); // base 10, así que se queda en "0"
    expect(parseIntSafe("010")).toBe(10);
  });

  it("aplica fallback cuando no es número", () => {
    expect(parseIntSafe("", { fallback: 5 })).toBe(5);
    expect(parseIntSafe("abc", { fallback: -1 })).toBe(-1);
  });
});

describe("parsePercent", () => {
  it("clampa a 0-100", () => {
    expect(parsePercent("50")).toBe(50);
    expect(parsePercent("150")).toBe(100);
    expect(parsePercent("-10")).toBe(0);
  });

  it("usa fallback en input vacío", () => {
    expect(parsePercent("")).toBe(0);
    expect(parsePercent("", 30)).toBe(30);
  });
});

describe("parseNonNegative", () => {
  it("nunca devuelve negativo", () => {
    expect(parseNonNegative("-5")).toBe(0);
    expect(parseNonNegative("10")).toBe(10);
  });
});

describe("parsePositiveInt", () => {
  it("mínimo 1 por defecto", () => {
    expect(parsePositiveInt("0")).toBe(1);
    expect(parsePositiveInt("-3")).toBe(1);
    expect(parsePositiveInt("5")).toBe(5);
  });

  it("respeta fallback en string vacío", () => {
    expect(parsePositiveInt("", 10)).toBe(10);
  });
});
