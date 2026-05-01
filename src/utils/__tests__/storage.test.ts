import { describe, it, expect, beforeEach, vi } from "vitest";
import { loadStorage, saveStorage, onStorageError } from "../storage";

// jsdom no está cargado por defecto en vitest sin config — montamos un
// localStorage fake en globalThis para ejecutar estos tests en Node puro.
class MemoryStorage {
  private store = new Map<string, string>();
  private quotaBytes: number | null = null;

  setQuota(bytes: number | null): void {
    this.quotaBytes = bytes;
  }
  reset(): void {
    this.store.clear();
    this.quotaBytes = null;
  }
  getItem(k: string): string | null {
    return this.store.get(k) ?? null;
  }
  setItem(k: string, v: string): void {
    if (this.quotaBytes !== null && v.length * 2 > this.quotaBytes) {
      const err = new Error("quota") as Error;
      err.name = "QuotaExceededError";
      throw err;
    }
    this.store.set(k, v);
  }
  removeItem(k: string): void {
    this.store.delete(k);
  }
  clear(): void {
    this.store.clear();
  }
  key(): string | null {
    return null;
  }
  get length(): number {
    return this.store.size;
  }
}

const memStorage = new MemoryStorage();
// Inyectamos en globalThis para que `localStorage` esté visible en Node.
(globalThis as unknown as { localStorage: MemoryStorage }).localStorage = memStorage;

beforeEach(() => {
  memStorage.reset();
});

describe("saveStorage / loadStorage round-trip", () => {
  it("guarda y lee con envoltura de versión", () => {
    saveStorage("k", { a: 1 }, { version: 1 });
    const raw = memStorage.getItem("k");
    expect(raw).toContain('"version":1');
    expect(raw).toContain('"data"');

    const loaded = loadStorage("k", { a: 0 }, { version: 1 });
    expect(loaded).toEqual({ a: 1 });
  });

  it("devuelve default cuando la clave no existe", () => {
    expect(loadStorage("missing", "default", { version: 1 })).toBe("default");
  });

  it("devuelve default cuando el JSON está corrupto", () => {
    memStorage.setItem("bad", "{not json");
    const result = loadStorage("bad", [], { version: 1, validate: Array.isArray });
    expect(result).toEqual([]);
  });
});

describe("Migraciones encadenadas", () => {
  it("migra de v1 a v3 paso a paso", () => {
    saveStorage("evolve", { name: "x" }, { version: 1 });

    const result = loadStorage<{ name: string; age?: number; tag?: string }>(
      "evolve",
      { name: "" },
      {
        version: 3,
        migrations: {
          2: (raw) => ({ ...(raw as object), age: 0 }),
          3: (raw) => ({ ...(raw as object), tag: "default" }),
        },
      }
    );
    expect(result).toEqual({ name: "x", age: 0, tag: "default" });
  });

  it("trata datos legacy (sin envoltura) como version 0", () => {
    // Simular formato antiguo: array pelado, no envuelto
    memStorage.setItem("legacy", JSON.stringify([1, 2, 3]));
    const result = loadStorage<number[]>("legacy", [], {
      version: 1,
      migrations: {
        1: (raw) => (raw as number[]).map((n) => n * 10),
      },
    });
    expect(result).toEqual([10, 20, 30]);
  });
});

describe("Manejo de cuota llena", () => {
  it("emite evento storage error y no tira la app", () => {
    const errors: string[] = [];
    const off = onStorageError((e) => errors.push(e.reason));

    memStorage.setQuota(10); // ridículamente pequeño
    const ok = saveStorage("big", "x".repeat(1000), { version: 1 });

    expect(ok).toBe(false);
    expect(errors).toContain("quota_exceeded");
    off();
  });

  it("escribe normalmente cuando la cuota lo permite", () => {
    const off = onStorageError(() => {
      throw new Error("no debería emitirse");
    });
    expect(saveStorage("ok", { hello: "world" }, { version: 1 })).toBe(true);
    off();
  });
});

describe("Validación", () => {
  it("descarta datos que no pasan validate()", () => {
    saveStorage("v", "no-array", { version: 1 });
    const r = loadStorage<string[]>("v", ["default"], {
      version: 1,
      validate: Array.isArray,
    });
    expect(r).toEqual(["default"]);
  });
});

describe("onStorageError", () => {
  it("permite desuscribirse", () => {
    const calls = vi.fn();
    const off = onStorageError(calls);
    off();
    memStorage.setQuota(5);
    saveStorage("k", "xxxxxxxxx", { version: 1 });
    expect(calls).not.toHaveBeenCalled();
  });
});
