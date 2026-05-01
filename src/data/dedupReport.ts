// ═══════════════════════════════════════════════════════════════
// Reporte de Depuración del Catálogo (para referencia / auditoría)
// ═══════════════════════════════════════════════════════════════

export const DEDUP_REPORT = {
  total_originales: 70,
  total_depurados: 47,
  eliminados_total: 23,
  exactos: [
    { desc: "Gabinete de medición para 2 bases de medición", conservado: { id: 5, p: 20306 }, eliminado: [{ id: 7, p: 20306 }], razon: "Duplicado exacto (misma descripción, mismo precio)" },
    { desc: "Retiro y desmantelamiento de gabinete de medición", conservado: { id: 10, p: 2600.74 }, eliminado: [{ id: 12, p: 2600.74 }], razon: "Duplicado exacto" },
    { desc: "Fijación de gabinete de medición", conservado: { id: 22, p: 1239.57 }, eliminado: [{ id: 23, p: 1239.57 }], razon: "Duplicado exacto" },
    { desc: "Instalación de gabinete de medición", conservado: { id: 24, p: 4334.56 }, eliminado: [{ id: 25, p: 4334.56 }], razon: "Duplicado exacto" },
    { desc: "Estructura de protección ECM 23 kV", conservado: { id: 43, p: 21405.12 }, eliminado: [{ id: 44, p: 21405.12 }], razon: "Duplicado exacto" },
    { desc: "Sistema de tierra física para ECM pedestal", conservado: { id: 53, p: 8908.44 }, eliminado: [{ id: 54, p: 8908.44 }], razon: "Duplicado exacto" },
  ],
  semanticos: [
    { desc: "Materiales para ensamble de gabinete de medición", conservado: { id: 9, p: 7463.58 }, eliminado: [{ id: 8, p: 6407.91 }], razon: "#8 'gabinete o nicho' ≈ #9 'gabinete de medición'; #9 descripción más completa y precio mayor" },
    { desc: "Estructura para terminales contráctiles", conservado: { id: 46, p: 13052.98 }, eliminado: [{ id: 47, p: 11411.16 }, { id: 41, p: 6934.03 }, { id: 45, p: 6934.03 }], razon: "Misma descripción normalizada; #46 tiene el precio más alto" },
    { desc: "Alimentador de control para señales corriente/voltaje", conservado: { id: 51, p: 17458.12 }, eliminado: [{ id: 52, p: 17458.12 }, { id: 42, p: 16076.9 }, { id: 50, p: 15212.69 }, { id: 49, p: 4717.27 }], razon: "#51 desc más completa ('desde ECM hasta gabinete'); precio máximo" },
    { desc: "Retiro y/o desmantelamiento de gabinete", conservado: { id: 10, p: 2600.74 }, eliminado: [{ id: 11, p: 1083.64 }], razon: "'retiro y desmantelamiento' ≈ 'retiro o desmantelamiento'; #10 precio mayor" },
    { desc: "Obra civil adecuación de barda a límite de predio", conservado: { id: 14, p: 6361.03 }, eliminado: [{ id: 13, p: 6087.64 }], razon: "Mismo concepto ('equipo' ≈ 'gabinete' de medición); #14 precio mayor" },
    { desc: "Construcción de base para ECM", conservado: { id: 16, p: 38128.36 }, eliminado: [{ id: 17, p: 30814.56 }], razon: "Duplicado semántico; #16 precio mayor" },
    { desc: "Obra civil para canalización de cable MT", conservado: { id: 55, p: 6095.02 }, eliminado: [{ id: 56, p: 4528.62 }], razon: "Misma descripción normalizada; #55 precio mayor" },
  ],
  sospechosos: [
    { desc: "Envío de equipos a sitio o CFE", items: [{ id: 110, detalle: "transporte dedicado", p: 4275.44 }, { id: 111, detalle: "transporte dedicado (eliminado)", p: 12510.67 }], razon: "Se conserva solo ID 110. ID 111 eliminado en v2." },
    { desc: "Estructuras para postes 23 kV", items: [{ id: 102, detalle: "genérico", p: 9869.84 }, { id: 101, detalle: "sin retenida (eliminado)", p: 10065.09 }], razon: "Se conserva solo ID 102. ID 101 eliminado en v2." },
  ],
  eliminados_ids: {
    por_regla_v2: [32, 34, 35, 58, 101, 111],
    descripcion: "IDs eliminados en v2: 32/34/35 (TC 100:5), 58 (retiro TC BT duplicado), 101 (poste sin retenida duplicado), 111 (envío duplicado)",
  },
};
