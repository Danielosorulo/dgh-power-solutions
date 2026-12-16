// ═══════════════════════════════════════════════════════════════
// Generador de PDF profesional para cotizaciones
// Usa jsPDF + jspdf-autotable
// ═══════════════════════════════════════════════════════════════

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import type { Quote } from "../types/quote";
import { CATALOG_BLOCKS } from "../types/catalog";
import { fmtUSD, fmtMXN, toMXN } from "./currencyUtils";
import { calculateTotals, groupItemsByBloque, buildQuoteTerms } from "./quoteUtils";
import { LOGO_DGH_BASE64 } from "../assets/logoBase64";
import { EMPRESA, emisorLines } from "../data/companyData";

// Colores corporativos
// Marca DGH (igual que dghpowersolutions.com): negro ink + ámbar.
const COLOR_DARK = "#08090B";
const COLOR_AMBER = "#F4B400";
const COLOR_GRAY = "#5A6069";

// Colores por bloque
// Encabezados de tabla en negro de la marca (antes un color por bloque).
const BLOCK_HEADER_COLORS: Record<string, [number, number, number]> = {
  Equipos: [21, 23, 27],
  Materiales: [21, 23, 27],
  Servicios: [21, 23, 27],
  "Mano de obra": [21, 23, 27],
};

function hexToRgb(hex: string): [number, number, number] {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return [r, g, b];
}

/**
 * Genera y descarga un PDF profesional de la cotización
 */
export function generateQuotePDF(quote: Quote): void {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "letter",
  });

  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 15;
  const contentW = pageW - margin * 2;
  let y = margin;

  const totals = calculateTotals(quote);
  const itemsByBloque = groupItemsByBloque(quote.items);
  const factorMult = 1 + (quote.factorUtilidad ?? 0) / 100;

  // ── Helper: check page break ─────────────────────────────
  function checkPageBreak(needed: number) {
    if (y + needed > pageH - 20) {
      doc.addPage();
      y = margin;
    }
  }

  // ══════════════════════════════════════════════════════════
  // HEADER CON LOGO
  // ══════════════════════════════════════════════════════════
  try {
    // Logo cuadrado (1:1) — DGH Power Solutions
    doc.addImage(LOGO_DGH_BASE64, "PNG", margin, y, 22, 22);
  } catch {
    // Fallback text if logo fails
    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(8, 9, 11);
    doc.text("DGH", margin, y + 12);
  }

  // Datos del emisor (junto al logo)
  {
    const ex = margin + 26;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(...hexToRgb(COLOR_DARK));
    doc.text(EMPRESA.nombre, ex, y + 5);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(...hexToRgb(COLOR_GRAY));
    emisorLines().forEach((line, i) => {
      doc.text(line, ex, y + 9.5 + i * 3.6);
    });
  }

  // Title right-aligned
  doc.setFontSize(18);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...hexToRgb(COLOR_DARK));
  doc.text(`COTIZACIÓN`, pageW - margin, y + 7, { align: "right" });
  doc.setFontSize(14);
  doc.text(quote.folio, pageW - margin, y + 14, { align: "right" });

  y += 22;

  // Línea separadora en ámbar de la marca
  doc.setDrawColor(...hexToRgb(COLOR_AMBER));
  doc.setLineWidth(1.2);
  doc.line(margin, y, pageW - margin, y);
  y += 2;

  // ══════════════════════════════════════════════════════════
  // SUBTÍTULO Y DATOS DEL PROYECTO
  // ══════════════════════════════════════════════════════════
  // Subtítulo
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...hexToRgb(COLOR_GRAY));
  doc.text("Cotización", margin, y + 4);
  y += 8;

  // Datos del proyecto: caja gris con altura dinámica.
  const hasAtencion = !!quote.atencion;
  const hasLugar = !!quote.lugar;

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");

  const col1 = margin + 4;
  const col2 = margin + contentW / 2 + 4;
  const labelW = 25;
  const halfW = contentW / 2;
  const cellMaxW = halfW - labelW - 4;
  const lineH = 4.5;
  const rowGap = 1.5;
  const padTop = 5;
  const padBottom = 3;

  const clienteLines = doc.splitTextToSize(quote.cliente || "Por definir", cellMaxW);
  const proyectoLines = doc.splitTextToSize(quote.proyecto, cellMaxW);
  const atencionLines = hasAtencion
    ? doc.splitTextToSize(quote.atencion!, cellMaxW)
    : [];
  const lugarLines = hasLugar
    ? doc.splitTextToSize(quote.lugar!, cellMaxW)
    : [];

  // Layout: Fila 1 = Cliente / Proyecto, Fila 2 (opc) = Atención / Ubicación,
  // Fila 3 = Tensión / Fecha
  const row1H = Math.max(clienteLines.length, proyectoLines.length) * lineH;
  const row2H =
    hasAtencion || hasLugar
      ? Math.max(
          hasAtencion ? atencionLines.length : 1,
          hasLugar ? lugarLines.length : 1
        ) * lineH + rowGap
      : 0;
  const row3H = lineH + rowGap; // Tensión / Fecha
  const boxH = padTop + row1H + row2H + row3H + padBottom;

  doc.setFillColor(246, 246, 247);
  doc.roundedRect(margin, y, contentW, boxH, 2, 2, "F");

  doc.setTextColor(...hexToRgb(COLOR_DARK));

  // Fila 1: Cliente / Proyecto
  let textY = y + padTop;
  doc.setFont("helvetica", "bold");
  doc.text("Cliente:", col1, textY);
  doc.text("Proyecto:", col2, textY);
  doc.setFont("helvetica", "normal");
  doc.text(clienteLines, col1 + labelW, textY);
  doc.text(proyectoLines, col2 + labelW, textY);

  // Fila 2 opcional: Atención / Ubicación
  if (hasAtencion || hasLugar) {
    textY += row1H + rowGap;
    if (hasAtencion) {
      doc.setFont("helvetica", "bold");
      doc.text("Atención:", col1, textY);
      doc.setFont("helvetica", "normal");
      doc.text(atencionLines, col1 + labelW, textY);
    }
    if (hasLugar) {
      doc.setFont("helvetica", "bold");
      doc.text("Ubicación:", col2, textY);
      doc.setFont("helvetica", "normal");
      doc.text(lugarLines, col2 + labelW, textY);
    }
    textY +=
      Math.max(
        hasAtencion ? atencionLines.length : 1,
        hasLugar ? lugarLines.length : 1
      ) * lineH;
  } else {
    textY += row1H;
  }

  // Fila 3: Tensión / Fecha
  textY += rowGap;
  doc.setFont("helvetica", "bold");
  doc.text("Tensión:", col1, textY);
  doc.text("Fecha:", col2, textY);
  doc.setFont("helvetica", "normal");
  doc.text(quote.tension, col1 + labelW, textY);
  doc.text(quote.fecha, col2 + labelW, textY);

  y += boxH;

  y += 4;

  // Alcance
  if (quote.alcance) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.text("Alcance:", col1, y);
    doc.setFont("helvetica", "normal");
    const alcanceLines = doc.splitTextToSize(quote.alcance, contentW - 30);
    doc.text(alcanceLines, col1 + 25, y);
    y += alcanceLines.length * 4 + 4;
  }

  // ══════════════════════════════════════════════════════════
  // TABLAS POR BLOQUE
  // ══════════════════════════════════════════════════════════
  CATALOG_BLOCKS.forEach((bloque) => {
    const items = itemsByBloque[bloque] || [];
    if (items.length === 0) return;

    checkPageBreak(30);

    const headerColor = BLOCK_HEADER_COLORS[bloque] || [30, 41, 59];
    const monedas = new Set(items.map((it) => it.moneda));
    const puLabel = monedas.size === 1 ? `P.U. (${[...monedas][0]})` : "P.U.";

    const tableBody = items.map((it, idx) => {
      // Show factored P.U. — factor is transparent to client.
      const basePU = it.precioUnitario * factorMult;
      const displayPU = it.moneda === "USD" ? fmtUSD(basePU) : fmtMXN(basePU);
      const importeMXN =
        toMXN(it.cantidad * it.precioUnitario, it.moneda, quote.tipoCambio) *
        factorMult;
      return [
        String(idx + 1),
        it.descripcion + (it.autoGenerado ? " [ECM]" : ""),
        it.unidad,
        String(it.cantidad),
        displayPU,
        fmtMXN(importeMXN),
      ];
    });

    // Fila subtotal
    tableBody.push([
      "",
      "",
      "",
      "",
      { content: `Subtotal ${bloque}:`, styles: { fontStyle: "bold" as const, halign: "right" as const } } as any,
      {
        content: fmtMXN(totals.byBloque[bloque]),
        styles: { fontStyle: "bold" as const, halign: "right" as const },
      } as any,
    ]);

    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      head: [["#", bloque.toUpperCase(), "Unidad", "Cant.", puLabel, "Importe (MXN)"]],
      body: tableBody,
      headStyles: {
        fillColor: headerColor,
        textColor: [255, 255, 255],
        fontStyle: "bold",
        fontSize: 8,
        halign: "center",
      },
      columnStyles: {
        0: { cellWidth: 8, halign: "center" },
        1: { cellWidth: "auto" },
        2: { cellWidth: 18, halign: "center" },
        3: { cellWidth: 14, halign: "center" },
        4: { cellWidth: 30, halign: "right", font: "courier" },
        5: { cellWidth: 35, halign: "right", font: "courier" },
      },
      styles: {
        fontSize: 8,
        cellPadding: 2,
        lineColor: [228, 230, 234],
        lineWidth: 0.2,
      },
      alternateRowStyles: {
        fillColor: [248, 248, 249],
      },
      didParseCell: (data) => {
        // Style the last row (subtotal) differently
        if (data.row.index === tableBody.length - 1) {
          data.cell.styles.fillColor = [255, 247, 219];
          data.cell.styles.fontStyle = "bold";
        }
      },
    });

    y = (doc as any).lastAutoTable.finalY + 6;
  });

  // ══════════════════════════════════════════════════════════
  // RESUMEN ECONÓMICO (4 bloques + Subtotal General + Indirectos + IVA + TOTAL)
  // ══════════════════════════════════════════════════════════
  checkPageBreak(82); // alto completo del resumen, para no chocar con el pie

  const summaryX = pageW - margin - 90;
  const summaryW = 90;

  // Header del resumen
  doc.setFillColor(...hexToRgb(COLOR_DARK));
  doc.roundedRect(summaryX, y, summaryW, 8, 1.5, 1.5, "F");
  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(255, 255, 255);
  doc.text("RESUMEN ECONÓMICO (MXN)", summaryX + 3, y + 5.5);
  y += 13;

  doc.setTextColor(...hexToRgb(COLOR_DARK));
  doc.setFontSize(9);

  // Subtotales por bloque
  CATALOG_BLOCKS.forEach((b) => {
    doc.setFont("helvetica", "normal");
    doc.text(b, summaryX + 3, y);
    doc.text(fmtMXN(totals.byBloque[b]), summaryX + summaryW - 3, y, {
      align: "right",
    });
    y += 6;
  });

  // Línea separadora
  y += 1;
  doc.setDrawColor(228, 230, 234);
  doc.line(summaryX + 2, y, summaryX + summaryW - 2, y);
  y += 5;

  // Subtotal General
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text("Subtotal General", summaryX + 3, y);
  doc.text(fmtMXN(totals.subtotal), summaryX + summaryW - 3, y, {
    align: "right",
  });
  y += 6;

  // Indirectos
  if (quote.indirectosPct > 0) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.text(
      `Indirectos / Utilidad (${quote.indirectosPct}%)`,
      summaryX + 3,
      y
    );
    doc.text(fmtMXN(totals.indirectos), summaryX + summaryW - 3, y, {
      align: "right",
    });
    y += 6;
  }

  // IVA
  if (quote.ivaPct > 0) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.text(`IVA (${quote.ivaPct}%)`, summaryX + 3, y);
    doc.text(fmtMXN(totals.iva), summaryX + summaryW - 3, y, {
      align: "right",
    });
    y += 6;
  }

  // Línea antes del total, en ámbar
  y += 1;
  doc.setDrawColor(...hexToRgb(COLOR_AMBER));
  doc.setLineWidth(1);
  doc.line(summaryX + 2, y, summaryX + summaryW - 2, y);
  y += 6;

  // TOTAL FINAL
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text("TOTAL FINAL", summaryX + 3, y);
  const totalFinal = totals.total;
  doc.text(fmtMXN(totalFinal), summaryX + summaryW - 3, y, {
    align: "right",
  });
  y += 12;

  // ══════════════════════════════════════════════════════════
  // TÉRMINOS Y CONDICIONES
  // ══════════════════════════════════════════════════════════
  checkPageBreak(50);

  doc.setDrawColor(...hexToRgb(COLOR_AMBER));
  doc.setLineWidth(0.6);
  doc.line(margin, y, pageW - margin, y);
  y += 6;

  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...hexToRgb(COLOR_DARK));
  doc.text("TÉRMINOS Y CONDICIONES", margin, y);
  y += 7;

  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(55, 65, 81);

  const terms = buildQuoteTerms(quote, totalFinal);

  terms.forEach((term, idx) => {
    checkPageBreak(16);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...hexToRgb(COLOR_DARK));
    doc.text(`${idx + 1}. ${term.title}`, margin + 2, y);
    y += 5;
    doc.setFont("helvetica", "normal");
    doc.setTextColor(55, 65, 81);
    const lines = doc.splitTextToSize(term.text, contentW - 8);
    doc.text(lines, margin + 6, y);
    y += lines.length * 4 + 4;
  });

  // ══════════════════════════════════════════════════════════
  // OBSERVACIONES
  // ══════════════════════════════════════════════════════════
  if (quote.observaciones) {
    checkPageBreak(20);
    y += 2;
    doc.setFillColor(255, 250, 235);
    const obsLines = doc.splitTextToSize(quote.observaciones, contentW - 12);
    const obsH = obsLines.length * 4 + 10;
    doc.roundedRect(margin, y, contentW, obsH, 2, 2, "F");
    doc.setDrawColor(251, 231, 161);
    doc.roundedRect(margin, y, contentW, obsH, 2, 2, "S");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(...hexToRgb(COLOR_DARK));
    doc.text("Observaciones:", margin + 4, y + 5);
    doc.setFont("helvetica", "normal");
    doc.text(obsLines, margin + 4, y + 10);
    y += obsH + 4;
  }

  // ══════════════════════════════════════════════════════════
  // FIRMAS
  // ══════════════════════════════════════════════════════════
  checkPageBreak(35);
  y += 10;

  const firmaW = contentW / 2 - 10;
  const firmaY = y + 20;

  // Línea firma izquierda
  doc.setDrawColor(200, 200, 200);
  doc.setLineWidth(0.3);
  doc.line(margin + 10, firmaY, margin + 10 + firmaW, firmaY);
  doc.setFontSize(8);
  doc.setTextColor(...hexToRgb(COLOR_GRAY));
  doc.text(`Elaboró: ${EMPRESA.nombre}`, margin + 10 + firmaW / 2, firmaY + 5, {
    align: "center",
  });

  // Línea firma derecha
  doc.line(pageW - margin - 10 - firmaW, firmaY, pageW - margin - 10, firmaY);
  doc.text("Acepta: Cliente", pageW - margin - 10 - firmaW / 2, firmaY + 5, {
    align: "center",
  });

  // Pie de página en TODAS las páginas (antes solo salía en algunas,
  // porque los saltos de página de las tablas no lo agregaban).
  const totalPages = (doc as any).internal.getNumberOfPages() as number;
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    const footerY = pageH - 10;
    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(...hexToRgb(COLOR_GRAY));
    doc.text(
      `Cotización ${quote.folio} — ${EMPRESA.nombre} · Tel. ${EMPRESA.telefono} · ${EMPRESA.email}`,
      margin,
      footerY
    );
    doc.text(`Página ${p} de ${totalPages}`, pageW - margin, footerY, { align: "right" });
  }

  // ══════════════════════════════════════════════════════════
  // GUARDAR PDF
  // ══════════════════════════════════════════════════════════
  doc.save(`${quote.folio}_${quote.proyecto.replace(/\s+/g, "_")}.pdf`);
}
