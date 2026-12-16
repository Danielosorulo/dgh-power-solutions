// ═══════════════════════════════════════════════════════════════
// BackupPage — Respaldo y restauración de todo lo que vive en este
// navegador (cotizaciones, catálogo y contador de folios).
// ═══════════════════════════════════════════════════════════════

import { useRef, useState } from "react";
import type { Quote } from "../../types/quote";
import type { CatalogConcept } from "../../types/catalog";
import type { FolioCounter } from "../../utils/quoteUtils";
import {
  buildBackup,
  buildCatalogExport,
  parseBackup,
  parseCatalogFile,
  mergeQuotes,
  mergeCounters,
  downloadJSON,
  getLastBackupAt,
  setLastBackupAt,
  daysSinceBackup,
} from "../../utils/backup";
import { todayISO } from "../../utils/quoteUtils";

interface BackupPageProps {
  quotes: Quote[];
  setQuotes: (q: Quote[]) => void;
  catalog: CatalogConcept[];
  catalogCustomized: boolean;
  replaceCatalog: (c: CatalogConcept[]) => void;
  resetCatalog: () => void;
  folioCounter: FolioCounter;
  setFolioCounter: (c: FolioCounter) => void;
}

type Msg = { kind: "ok" | "error"; text: string } | null;

function readFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result ?? ""));
    r.onerror = () => reject(new Error("No se pudo leer el archivo."));
    r.readAsText(file);
  });
}

export function BackupPage({
  quotes,
  setQuotes,
  catalog,
  catalogCustomized,
  replaceCatalog,
  resetCatalog,
  folioCounter,
  setFolioCounter,
}: BackupPageProps) {
  const [msg, setMsg] = useState<Msg>(null);
  const [lastBackup, setLastBackup] = useState<string | null>(getLastBackupAt);
  const backupInput = useRef<HTMLInputElement>(null);
  const catalogInput = useRef<HTMLInputElement>(null);

  const dias = daysSinceBackup(lastBackup);

  const handleDownloadBackup = () => {
    const now = new Date();
    downloadJSON(`respaldo-cotizador-dgh-${todayISO()}.json`, buildBackup(quotes, catalog, folioCounter, now));
    setLastBackupAt(now.toISOString());
    setLastBackup(now.toISOString());
    setMsg({ kind: "ok", text: `Respaldo descargado: ${quotes.length} cotizaciones y ${catalog.length} conceptos.` });
  };

  const handleRestore = async (file: File | undefined) => {
    if (!file) return;
    try {
      const data = parseBackup(await readFile(file));
      const { merged, agregadas, omitidas } = mergeQuotes(quotes, data.cotizaciones);
      const replaceCat = confirm(
        `El respaldo trae ${data.cotizaciones.length} cotizaciones y ${data.catalogo.length} conceptos de catálogo.\n\n` +
          `• Se agregarán ${agregadas} cotizaciones nuevas; ${omitidas} ya existen y no se tocan.\n\n` +
          `¿También quieres REEMPLAZAR tu catálogo actual por el del respaldo?\n` +
          `(Aceptar = reemplazar catálogo · Cancelar = conservar tu catálogo actual)`
      );
      setQuotes(merged);
      setFolioCounter(mergeCounters(folioCounter, data.folios));
      if (replaceCat) replaceCatalog(data.catalogo);
      setMsg({
        kind: "ok",
        text: `Respaldo restaurado: ${agregadas} cotizaciones agregadas, ${omitidas} ya existían.${
          replaceCat ? " Catálogo reemplazado." : " Catálogo sin cambios."
        }`,
      });
    } catch (e) {
      setMsg({ kind: "error", text: (e as Error).message });
    } finally {
      if (backupInput.current) backupInput.current.value = "";
    }
  };

  const handleExportCatalog = () => {
    downloadJSON(`catalogo-dgh-${todayISO()}.json`, buildCatalogExport(catalog));
    setMsg({ kind: "ok", text: `Catálogo exportado (${catalog.length} conceptos).` });
  };

  const handleImportCatalog = async (file: File | undefined) => {
    if (!file) return;
    try {
      const concepts = parseCatalogFile(await readFile(file));
      if (
        confirm(
          `El archivo trae ${concepts.length} conceptos. Esto REEMPLAZA tu catálogo actual (${catalog.length} conceptos). ` +
            `Las cotizaciones ya guardadas no cambian. ¿Continuar?`
        )
      ) {
        replaceCatalog(concepts);
        setMsg({ kind: "ok", text: `Catálogo importado: ${concepts.length} conceptos.` });
      }
    } catch (e) {
      setMsg({ kind: "error", text: (e as Error).message });
    } finally {
      if (catalogInput.current) catalogInput.current.value = "";
    }
  };

  const handleResetCatalog = () => {
    if (
      confirm(
        "Esto descarta TODOS tus cambios al catálogo (precios, conceptos nuevos y desactivados) y vuelve al catálogo base. " +
          "Te recomiendo exportar el catálogo antes. ¿Continuar?"
      )
    ) {
      resetCatalog();
      setMsg({ kind: "ok", text: "Catálogo restablecido al catálogo base." });
    }
  };

  return (
    <div className="page">
      <div className="page-narrow" style={{ maxWidth: 820 }}>
        <div className="page-head">
          <div>
            <h1>Respaldo</h1>
            <p className="sub">
              Tus cotizaciones y tu catálogo viven solo en este navegador. Descarga un respaldo con
              frecuencia y guárdalo en tu Drive o tu correo.
            </p>
          </div>
        </div>

        {msg && (
          <div
            role="status"
            className="card card-pad"
            style={{
              marginBottom: 14,
              borderColor: msg.kind === "ok" ? "var(--success)" : "var(--error)",
              color: msg.kind === "ok" ? "var(--success)" : "var(--error)",
              fontSize: 13,
            }}
          >
            {msg.text}
          </div>
        )}

        <section className="card card-pad" style={{ marginBottom: 14 }}>
          <h3 style={{ margin: "0 0 4px", fontSize: 15 }}>Respaldo completo</h3>
          <p style={{ margin: "0 0 12px", fontSize: 13, color: "var(--fg-3)" }}>
            {quotes.length} cotizaciones · {catalog.length} conceptos de catálogo ·{" "}
            {lastBackup
              ? `último respaldo hace ${dias === 0 ? "menos de un día" : `${dias} día${dias === 1 ? "" : "s"}`}`
              : "nunca has descargado un respaldo en este navegador"}
          </p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button className="btn btn-primary" onClick={handleDownloadBackup}>
              Descargar respaldo
            </button>
            <button className="btn btn-secondary" onClick={() => backupInput.current?.click()}>
              Restaurar desde archivo…
            </button>
            <input
              ref={backupInput}
              type="file"
              accept="application/json,.json"
              hidden
              onChange={(e) => handleRestore(e.target.files?.[0])}
            />
          </div>
          <p style={{ margin: "10px 0 0", fontSize: 12, color: "var(--fg-3)" }}>
            Restaurar agrega las cotizaciones que falten y nunca borra las que ya tienes. Sirve también
            para pasar tus cotizaciones a otra computadora.
          </p>
        </section>

        <section className="card card-pad">
          <h3 style={{ margin: "0 0 4px", fontSize: 15 }}>Catálogo</h3>
          <p style={{ margin: "0 0 12px", fontSize: 13, color: "var(--fg-3)" }}>
            {catalogCustomized
              ? "Estás usando un catálogo con cambios propios (guardado en este navegador)."
              : "Estás usando el catálogo base, sin cambios."}
          </p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button className="btn btn-secondary" onClick={handleExportCatalog}>
              Exportar catálogo
            </button>
            <button className="btn btn-secondary" onClick={() => catalogInput.current?.click()}>
              Importar catálogo…
            </button>
            <input
              ref={catalogInput}
              type="file"
              accept="application/json,.json"
              hidden
              onChange={(e) => handleImportCatalog(e.target.files?.[0])}
            />
            {catalogCustomized && (
              <button className="btn btn-ghost btn-danger" onClick={handleResetCatalog}>
                Volver al catálogo base
              </button>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
