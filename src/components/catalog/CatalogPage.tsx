// ═══════════════════════════════════════════════════════════════
// CatalogPage — Página contenedora del catálogo
// ═══════════════════════════════════════════════════════════════

import { useState } from "react";
import type { CatalogConcept, CatalogBlock, TensionUI, TipoInstalacion } from "../../types/catalog";
import { filterCatalog } from "../../utils/catalogUtils";
import { generateId } from "../../utils/quoteUtils";
import { CatalogTable } from "./CatalogTable";
import { ConceptEditorModal } from "./ConceptEditorModal";

interface CatalogPageProps {
  catalog: CatalogConcept[];
  onUpdateConcept: (c: CatalogConcept) => void;
  onToggleActive: (id: string) => void;
  onAddConcept: (c: CatalogConcept) => void;
  onRemoveConcept: (id: string) => void;
}

const EMPTY_CONCEPT: CatalogConcept = {
  id: "",
  codigo: "",
  rubroInterno: "",
  catalogoOriginal: "",
  rubroExterno: "",
  descripcion: "",
  unidad: "pza",
  bloque: "Materiales",
  precioUnitario: 0,
  moneda: "MXN",
  aplica13_8kv: true,
  aplica23kv: true,
  aplica34_5kv: true,
  aplicaAereo: true,
  aplicaSubterraneo: true,
  activo: true,
  origen: "usuario",
};

export function CatalogPage({
  catalog,
  onUpdateConcept,
  onToggleActive,
  onAddConcept,
  onRemoveConcept,
}: CatalogPageProps) {
  const [editing, setEditing] = useState<CatalogConcept | null>(null);
  const [creating, setCreating] = useState(false);
  const [search, setSearch] = useState("");
  const [filterBloque, setFilterBloque] = useState<string>("Todos");
  const [filterTension, setFilterTension] = useState<string>("Todos");
  const [filterInst, setFilterInst] = useState<string>("Todos");

  const filtered = filterCatalog(catalog, {
    search,
    bloque: filterBloque as CatalogBlock | "Todos",
    tension: filterTension as TensionUI | "Todos",
    instalacion: filterInst as TipoInstalacion | "Todos",
    soloActivos: false,
  });

  // Modo edición
  if (editing) {
    return (
      <ConceptEditorModal
        concept={editing}
        isNew={false}
        onSave={(updated) => {
          onUpdateConcept(updated);
          setEditing(null);
        }}
        onCancel={() => setEditing(null)}
      />
    );
  }

  // Modo creación
  if (creating) {
    const newId = `U-${generateId()}`;
    return (
      <ConceptEditorModal
        concept={{ ...EMPTY_CONCEPT, id: newId }}
        isNew={true}
        onSave={(newConcept) => {
          onAddConcept(newConcept);
          setCreating(false);
        }}
        onCancel={() => setCreating(false)}
      />
    );
  }

  return (
    <CatalogTable
      filtered={filtered}
      search={search}
      setSearch={setSearch}
      filterBloque={filterBloque}
      setFilterBloque={setFilterBloque}
      filterTension={filterTension}
      setFilterTension={setFilterTension}
      filterInst={filterInst}
      setFilterInst={setFilterInst}
      onToggleActive={onToggleActive}
      onEdit={setEditing}
      onDelete={onRemoveConcept}
      onNewConcept={() => setCreating(true)}
    />
  );
}
