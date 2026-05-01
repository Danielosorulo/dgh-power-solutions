// ═══════════════════════════════════════════════════════════════
// CatalogTable — Tabla del catálogo CDC con buscador y filtros.
// Rediseñada con tokens CSS minimalistas. API intacta.
// ═══════════════════════════════════════════════════════════════

import { useState } from "react";
import type { CatalogConcept } from "../../types/catalog";
import { CATALOG_BLOCKS } from "../../types/catalog";
import { fmtUSD, fmtMXN } from "../../utils/currencyUtils";
import { IcoPlus, IcoEdit, IcoSearch } from "../shared/Icons";

interface CatalogTableProps {
  filtered: CatalogConcept[];
  search: string;
  setSearch: (s: string) => void;
  filterBloque: string;
  setFilterBloque: (b: string) => void;
  filterTension: string;
  setFilterTension: (t: string) => void;
  filterInst: string;
  setFilterInst: (i: string) => void;
  onToggleActive: (id: string) => void;
  onEdit: (concept: CatalogConcept) => void;
  onDelete: (id: string) => void;
  onNewConcept: () => void;
}

const BLOCK_TINT_CLASS: Record<string, string> = {
  Equipos: "cat-eq",
  Materiales: "cat-mat",
  Servicios: "cat-srv",
  "Mano de obra": "cat-mo",
};

export function CatalogTable({
  filtered,
  search,
  setSearch,
  filterBloque,
  setFilterBloque,
  filterTension,
  setFilterTension,
  filterInst,
  setFilterInst,
  onToggleActive,
  onEdit,
  onDelete,
  onNewConcept,
}: CatalogTableProps) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const activos = filtered.filter((c) => c.activo).length;

  return (
    <div className="page">
      <div className="page-narrow">
        {/* Header */}
        <div className="page-head">
          <div>
            <h1>Catálogo</h1>
            <p className="sub">
              {filtered.length} conceptos · {activos} activos
            </p>
          </div>
          <div className="page-head-actions">
            <button className="btn btn-primary" onClick={onNewConcept}>
              <IcoPlus size={14} /> Nuevo concepto
            </button>
          </div>
        </div>

        {/* Filtros */}
        <div
          className="card"
          style={{
            padding: 12,
            marginBottom: 14,
            display: "flex",
            gap: 8,
            alignItems: "center",
            flexWrap: "wrap",
          }}
        >
          <div className="search-input">
            <IcoSearch size={14} />
            <input
              placeholder="Buscar por descripción, código o rubro…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="select-input"
            value={filterBloque}
            onChange={(e) => setFilterBloque(e.target.value)}
            aria-label="Filtrar por bloque"
          >
            <option>Todos</option>
            {CATALOG_BLOCKS.map((b) => (
              <option key={b}>{b}</option>
            ))}
          </select>

          <select
            className="select-input"
            value={filterTension}
            onChange={(e) => setFilterTension(e.target.value)}
            aria-label="Filtrar por tensión"
          >
            <option>Todos</option>
            <option>13 kV</option>
            <option>23 kV</option>
            <option>33 kV</option>
          </select>

          <select
            className="select-input"
            value={filterInst}
            onChange={(e) => setFilterInst(e.target.value)}
            aria-label="Filtrar por instalación"
          >
            <option>Todos</option>
            <option>Aérea</option>
            <option>Subterránea</option>
          </select>
        </div>

        {/* Tabla */}
        <div className="card" style={{ overflow: "hidden" }}>
          {filtered.length === 0 ? (
            <div
              style={{
                padding: 48,
                textAlign: "center",
                color: "var(--fg-3)",
                fontSize: 13,
              }}
            >
              No hay conceptos que coincidan con los filtros.
            </div>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table className="tbl">
                <thead>
                  <tr>
                    <th style={{ width: 80 }}>Clave</th>
                    <th style={{ width: 110 }}>Bloque</th>
                    <th>Descripción</th>
                    <th style={{ width: 70 }}>U.M.</th>
                    <th className="num" style={{ width: 110 }}>P.U.</th>
                    <th style={{ width: 110 }}>Tensión</th>
                    <th style={{ width: 110 }}>Instalación</th>
                    <th style={{ width: 90 }}>Estado</th>
                    <th style={{ width: 110 }} />
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((c) => {
                    const tint = BLOCK_TINT_CLASS[c.bloque] || "";
                    return (
                      <tr
                        key={c.id}
                        className={tint}
                        style={{ opacity: c.activo ? 1 : 0.5 }}
                      >
                        <td className="mono" style={{ fontSize: 12 }}>{c.id}</td>
                        <td>
                          <span className="cat-tag">{c.bloque}</span>
                        </td>
                        <td>
                          <div style={{ fontSize: 13 }}>{c.descripcion}</div>
                          {c.rubroInterno && (
                            <div style={{ fontSize: 11, color: "var(--fg-3)" }}>
                              {c.rubroInterno}
                            </div>
                          )}
                        </td>
                        <td style={{ color: "var(--fg-3)" }}>{c.unidad}</td>
                        <td className="num mono">
                          {c.bloque === "Equipos"
                            ? fmtUSD(c.precioUnitario).replace("US$", "$")
                            : fmtMXN(c.precioUnitario).replace(" MXN", "")}
                        </td>
                        <td>
                          <div style={{ display: "flex", gap: 3 }}>
                            {c.aplica13_8kv && <span className="kv-tag">13</span>}
                            {c.aplica23kv && <span className="kv-tag">23</span>}
                            {c.aplica34_5kv && <span className="kv-tag">33</span>}
                          </div>
                        </td>
                        <td>
                          <div style={{ display: "flex", gap: 3 }}>
                            {c.aplicaAereo && <span className="kv-tag">AE</span>}
                            {c.aplicaSubterraneo && <span className="kv-tag">SB</span>}
                          </div>
                        </td>
                        <td>
                          <button
                            onClick={() => onToggleActive(c.id)}
                            className={`badge ${c.activo ? "success" : "error"}`}
                            style={{ cursor: "pointer", border: "1px solid" }}
                            title={c.activo ? "Click para desactivar" : "Click para activar"}
                          >
                            <span className="dot" />
                            {c.activo ? "Activo" : "Inactivo"}
                          </button>
                        </td>
                        <td>
                          <div style={{ display: "flex", gap: 2, justifyContent: "flex-end" }}>
                            <button
                              className="iconbtn"
                              onClick={() => onEdit(c)}
                              title="Editar"
                              aria-label="Editar"
                            >
                              <IcoEdit size={14} />
                            </button>
                            {confirmDeleteId === c.id ? (
                              <>
                                <button
                                  className="btn btn-sm"
                                  onClick={() => {
                                    onDelete(c.id);
                                    setConfirmDeleteId(null);
                                  }}
                                  style={{
                                    background: "var(--error)",
                                    color: "#fff",
                                    borderColor: "var(--error)",
                                  }}
                                >
                                  Sí
                                </button>
                                <button
                                  className="btn btn-secondary btn-sm"
                                  onClick={() => setConfirmDeleteId(null)}
                                >
                                  No
                                </button>
                              </>
                            ) : (
                              <button
                                className="iconbtn"
                                onClick={() => setConfirmDeleteId(c.id)}
                                title="Eliminar"
                                aria-label="Eliminar"
                                style={{ color: "var(--error)" }}
                              >
                                <DeleteIcon />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function DeleteIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
      <path d="M10 11v6M14 11v6" />
    </svg>
  );
}
