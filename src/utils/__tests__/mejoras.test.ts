import { describe, it, expect } from "vitest";
import type { CatalogConcept } from "../../types/catalog";
import type { Quote } from "../../types/quote";
import {
  nextFolio,
  bumpFolioCounter,
  parseFolio,
  csvCell,
} from "../quoteUtils";
import { toMXN } from "../currencyUtils";
import { mergeCatalogWithBase } from "../catalogUtils";
import {
  mergeQuotes,
  mergeCounters,
  parseBackup,
  parseCatalogFile,
  buildBackup,
  buildCatalogExport,
  daysSinceBackup,
} from "../backup";
import { INITIAL_CATALOG } from "../../data/catalogData";

function concept(id: string, p: Partial<CatalogConcept> = {}): CatalogConcept {
  return {
    id,
    codigo: `C-${id}`,
    rubroInterno: "",
    catalogoOriginal: "",
    rubroExterno: "",
    descripcion: `Concepto ${id}`,
    unidad: "Pieza",
    bloque: "Materiales",
    precioUnitario: 10,
    moneda: "MXN",
    aplica13_8kv: true,
    aplica23kv: true,
    aplica34_5kv: true,
    aplicaAereo: true,
    aplicaSubterraneo: true,
    activo: true,
    ...p,
  };
}

function quote(id: string, folio = "DGH-2026-0001"): Quote {
  return {
    id,
    folio,
    cliente: "Cliente",
    proyecto: "Proyecto",
    fecha: "2026-12-16",
    observaciones: "",
    items: [],
    tension: "23 kV",
    tipoInstalacion: "Subterránea",
    kva: "",
    tipoCambio: 18,
    indirectosPct: 0,
    ivaPct: 16,
    alcance: "",
    ecm: null,
    anticipoPct: 50,
    finiquitoPct: 50,
    diasHabiles: 15,
    vigenciaDias: 30,
  } as Quote;
}

describe("folio DGH-AAAA-NNNN", () => {
  it("empieza en 0001 para un año nuevo", () => {
    expect(nextFolio([], {}, 2026)).toBe("DGH-2026-0001");
  });

  it("toma el mayor entre el contador y los folios existentes", () => {
    expect(nextFolio(["DGH-2026-0004", "COT-0099"], { "2026": 2 }, 2026)).toBe("DGH-2026-0005");
    expect(nextFolio(["DGH-2026-0004"], { "2026": 9 }, 2026)).toBe("DGH-2026-0010");
  });

  it("no repite un folio después de borrar la última cotización", () => {
    let counter = bumpFolioCounter({}, "DGH-2026-0003");
    expect(nextFolio([], counter, 2026)).toBe("DGH-2026-0004");
    counter = bumpFolioCounter(counter, "DGH-2026-0001");
    expect(counter["2026"]).toBe(3);
  });

  it("reinicia la numeración en otro año", () => {
    expect(nextFolio(["DGH-2026-0007"], { "2026": 7 }, 2027)).toBe("DGH-2027-0001");
  });

  it("parseFolio ignora folios viejos", () => {
    expect(parseFolio("COT-0001")).toBeNull();
    expect(parseFolio("DGH-2026-0012")).toEqual({ anio: 2026, numero: 12 });
  });
});

describe("toMXN por moneda del concepto", () => {
  it("convierte USD y deja MXN igual", () => {
    expect(toMXN(10, "USD", 18)).toBe(180);
    expect(toMXN(10, "MXN", 18)).toBe(10);
  });
});

describe("csvCell", () => {
  it("encierra en comillas y duplica comillas internas", () => {
    expect(csvCell('Cable "THW", 10 m')).toBe('"Cable ""THW"", 10 m"');
  });
  it("neutraliza textos que Excel tomaría como fórmula", () => {
    expect(csvCell("=SUMA(A1)")).toBe("\"'=SUMA(A1)\"");
  });
  it("deja los números como están", () => {
    expect(csvCell(-5)).toBe('"-5"');
  });
});

describe("mergeCatalogWithBase", () => {
  const base = [concept("1"), concept("2"), concept("3")];

  it("usa el catálogo base si nunca se personalizó", () => {
    const r = mergeCatalogWithBase({ concepts: [], removedIds: [], customized: false }, base);
    expect(r.concepts.map((c) => c.id)).toEqual(["1", "2", "3"]);
  });

  it("respeta cambios, no revive borrados y agrega conceptos base nuevos", () => {
    const stored = {
      concepts: [concept("1", { precioUnitario: 99 }), concept("x")],
      removedIds: ["2"],
      customized: true,
    };
    const r = mergeCatalogWithBase(stored, base);
    expect(r.concepts.map((c) => c.id)).toEqual(["1", "x", "3"]);
    expect(r.concepts[0]?.precioUnitario).toBe(99);
  });
});

describe("respaldo", () => {
  it("al restaurar agrega cotizaciones nuevas sin borrar ni pisar las existentes", () => {
    const existentes = [quote("a"), quote("b")];
    const delRespaldo = [quote("b", "DGH-2026-0099"), quote("c")];
    const r = mergeQuotes(existentes, delRespaldo);
    expect(r.merged.map((q) => q.id)).toEqual(["a", "b", "c"]);
    expect(r.merged[1]?.folio).toBe("DGH-2026-0001");
    expect(r.agregadas).toBe(1);
    expect(r.omitidas).toBe(1);
  });

  it("une contadores tomando el mayor por año", () => {
    expect(mergeCounters({ "2026": 3 }, { "2026": 5, "2025": 2 })).toEqual({ "2026": 5, "2025": 2 });
  });

  it("un respaldo generado se puede volver a leer", () => {
    const b = buildBackup([quote("a")], [concept("1")], { "2026": 1 });
    const parsed = parseBackup(JSON.stringify(b));
    expect(parsed.cotizaciones).toHaveLength(1);
    expect(parsed.catalogo).toHaveLength(1);
    expect(parsed.folios).toEqual({ "2026": 1 });
  });

  it("rechaza archivos que no son respaldos", () => {
    expect(() => parseBackup("{}")).toThrow();
    expect(() => parseBackup("no es json")).toThrow();
  });

  it("lee un catálogo exportado o el catálogo de un respaldo", () => {
    const exp = buildCatalogExport([concept("1"), concept("2")]);
    expect(parseCatalogFile(JSON.stringify(exp))).toHaveLength(2);
    const b = buildBackup([], [concept("1")], {});
    expect(parseCatalogFile(JSON.stringify(b))).toHaveLength(1);
  });

  it("calcula días desde el último respaldo", () => {
    expect(daysSinceBackup(null)).toBeNull();
    expect(daysSinceBackup("2026-12-01T00:00:00Z", new Date("2026-12-16T00:00:00Z"))).toBe(15);
  });
});

describe("catálogo base", () => {
  it("los servicios nuevos llegan inactivos y sin precio inventado", () => {
    const srv = INITIAL_CATALOG.filter((c) => c.id.startsWith("srv-"));
    expect(srv.length).toBeGreaterThanOrEqual(7);
    for (const c of srv) {
      expect(c.activo).toBe(false);
      expect(c.precioUnitario).toBe(0);
    }
  });

  it("no tiene ids repetidos", () => {
    const ids = INITIAL_CATALOG.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
