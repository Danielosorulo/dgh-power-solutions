import { describe, it, expect } from "vitest";
import type { Quote, QuoteItem } from "../../types/quote";
import {
  generateFolio,
  generateId,
  todayISO,
  calculateTotals,
  groupItemsByBloque,
  validateQuote,
  exportQuoteCSV,
  ensureQuoteDefaults,
} from "../quoteUtils";

// ─── Fixtures ─────────────────────────────────────────────────
function makeItem(p: Partial<QuoteItem> = {}): QuoteItem {
  return {
    id: "i1",
    conceptoId: "c1",
    codigo: "X-1",
    descripcion: "Item",
    bloque: "Materiales",
    unidad: "pza",
    cantidad: 1,
    precioUnitario: 100,
    moneda: "MXN",
    ...p,
  };
}

function makeQuote(p: Partial<Quote> = {}): Quote {
  return {
    id: "q1",
    folio: "COT-0001",
    cliente: "Cliente A",
    proyecto: "Proyecto",
    fecha: "2026-04-27",
    observaciones: "",
    items: [],
    tension: "23 kV",
    tipoInstalacion: "Subterránea",
    kva: 500,
    tipoCambio: 20,
    indirectosPct: 0,
    ivaPct: 16,
    alcance: "",
    ecm: null,
    anticipoPct: 50,
    finiquitoPct: 50,
    diasHabiles: 15,
    vigenciaDias: 30,
    ...p,
  };
}

// ─── generateFolio ────────────────────────────────────────────
describe("generateFolio", () => {
  it("usa prefijo COT", () => {
    expect(generateFolio(0)).toBe("COT-0001");
    expect(generateFolio(9)).toBe("COT-0010");
  });

  it("padea a 4 dígitos incluso para números grandes", () => {
    expect(generateFolio(9999)).toBe("COT-10000");
  });
});

// ─── generateId ───────────────────────────────────────────────
describe("generateId", () => {
  it("devuelve un string no vacío", () => {
    const id = generateId();
    expect(typeof id).toBe("string");
    expect(id.length).toBeGreaterThan(0);
  });

  it("no produce colisiones en una ráfaga rápida", () => {
    // Antes (Date.now()) esto fallaba: dos calls en el mismo ms daban
    // el mismo ID. Con UUID nunca debería repetirse.
    const ids = new Set<string>();
    for (let i = 0; i < 1000; i++) ids.add(generateId());
    expect(ids.size).toBe(1000);
  });
});

// ─── todayISO ─────────────────────────────────────────────────
describe("todayISO", () => {
  it("devuelve formato YYYY-MM-DD", () => {
    expect(todayISO()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it("usa zona horaria local (no UTC)", () => {
    // Si esto cae a `toISOString().split("T")[0]`, romperá en zonas
    // negativas durante las primeras horas locales del día.
    const d = new Date();
    const expected = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    expect(todayISO()).toBe(expected);
  });
});

// ─── calculateTotals ──────────────────────────────────────────
describe("calculateTotals", () => {
  it("suma items en MXN sin conversión", () => {
    const q = makeQuote({
      items: [
        makeItem({ bloque: "Materiales", cantidad: 2, precioUnitario: 100 }),
        makeItem({ bloque: "Servicios", cantidad: 1, precioUnitario: 500 }),
      ],
    });
    const t = calculateTotals(q);
    expect(t.byBloque.Materiales).toBe(200);
    expect(t.byBloque.Servicios).toBe(500);
    expect(t.subtotal).toBe(700);
  });

  it("convierte equipos USD a MXN con tipo de cambio", () => {
    const q = makeQuote({
      tipoCambio: 20,
      items: [makeItem({ bloque: "Equipos", moneda: "USD", cantidad: 1, precioUnitario: 100 })],
    });
    const t = calculateTotals(q);
    expect(t.byBloque.Equipos).toBe(2000); // 100 USD × 20
  });

  it("aplica factor de utilidad multiplicativamente", () => {
    const q = makeQuote({
      factorUtilidad: 30,
      items: [makeItem({ cantidad: 1, precioUnitario: 100 })],
    });
    const t = calculateTotals(q);
    expect(t.byBloque.Materiales).toBeCloseTo(130);
  });

  it("calcula IVA sobre subtotal + indirectos", () => {
    const q = makeQuote({
      indirectosPct: 10,
      ivaPct: 16,
      items: [makeItem({ cantidad: 1, precioUnitario: 1000 })],
    });
    const t = calculateTotals(q);
    expect(t.subtotal).toBe(1000);
    expect(t.indirectos).toBe(100);
    expect(t.iva).toBeCloseTo(176); // 1100 × 0.16
    expect(t.total).toBeCloseTo(1276);
  });

  it("trata cotización sin items como total = 0", () => {
    const t = calculateTotals(makeQuote({ items: [] }));
    expect(t.subtotal).toBe(0);
    expect(t.total).toBe(0);
  });
});

// ─── groupItemsByBloque ───────────────────────────────────────
describe("groupItemsByBloque", () => {
  it("agrupa items por bloque", () => {
    const items = [
      makeItem({ id: "a", bloque: "Equipos" }),
      makeItem({ id: "b", bloque: "Materiales" }),
      makeItem({ id: "c", bloque: "Equipos" }),
    ];
    const groups = groupItemsByBloque(items);
    expect(groups["Equipos"]).toHaveLength(2);
    expect(groups["Materiales"]).toHaveLength(1);
  });

  it("devuelve objeto vacío si no hay items", () => {
    expect(groupItemsByBloque([])).toEqual({});
  });
});

// ─── validateQuote ────────────────────────────────────────────
describe("validateQuote", () => {
  it("acepta una cotización válida sin errores", () => {
    const q = makeQuote({
      proyecto: "Proyecto OK",
      items: [makeItem()],
    });
    expect(validateQuote(q)).toEqual([]);
  });

  it("requiere nombre de proyecto", () => {
    const q = makeQuote({ proyecto: "  " });
    expect(validateQuote(q)).toContain("Falta nombre del proyecto");
  });

  it("rechaza tipo de cambio <= 0", () => {
    const q = makeQuote({ tipoCambio: 0 });
    expect(validateQuote(q)).toContain("Tipo de cambio debe ser mayor a 0");
  });

  it("rechaza anticipo + finiquito ≠ 100", () => {
    const q = makeQuote({ anticipoPct: 40, finiquitoPct: 40 });
    expect(validateQuote(q).some((e) => e.includes("100%"))).toBe(true);
  });

  it("permite tolerancia de 0.01 en suma anticipo+finiquito", () => {
    // Por redondeo decimal pueden quedar como 33.33 + 66.67 = 100.00
    const q = makeQuote({ anticipoPct: 33.33, finiquitoPct: 66.67 });
    expect(validateQuote(q)).toEqual([]);
  });

  it("flagea cantidades o precios negativos en items", () => {
    const q = makeQuote({
      items: [makeItem({ cantidad: -1, descripcion: "Mal item" })],
    });
    expect(validateQuote(q).some((e) => e.includes("Cantidad negativa"))).toBe(true);
  });
});

// ─── exportQuoteCSV ───────────────────────────────────────────
describe("exportQuoteCSV", () => {
  it("incluye BOM UTF-8 al inicio (Excel lo necesita)", () => {
    const csv = exportQuoteCSV(makeQuote({ items: [makeItem()] }));
    expect(csv.charCodeAt(0)).toBe(0xfeff);
  });

  it("escapa comillas dobles en descripciones", () => {
    const csv = exportQuoteCSV(
      makeQuote({
        items: [makeItem({ descripcion: 'Cable 3/0 "THWN"' })],
      })
    );
    expect(csv).toContain('"Cable 3/0 ""THWN"""');
  });
});

// ─── ensureQuoteDefaults ──────────────────────────────────────
describe("ensureQuoteDefaults", () => {
  it("rellena valores T&C faltantes con defaults", () => {
    // Simulamos cotización vieja sin estos campos
    const old = { ...makeQuote(), anticipoPct: undefined, finiquitoPct: undefined } as unknown as Quote;
    const fixed = ensureQuoteDefaults(old);
    expect(fixed.anticipoPct).toBe(50);
    expect(fixed.finiquitoPct).toBe(50);
    expect(fixed.diasHabiles).toBe(15);
    expect(fixed.vigenciaDias).toBe(30);
  });

  it("respeta valores ya presentes", () => {
    const q = makeQuote({ anticipoPct: 70, finiquitoPct: 30 });
    const out = ensureQuoteDefaults(q);
    expect(out.anticipoPct).toBe(70);
    expect(out.finiquitoPct).toBe(30);
  });
});
