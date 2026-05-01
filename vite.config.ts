import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// ─────────────────────────────────────────────────────────────
// Configuración de build:
// - Dividimos las dependencias pesadas en chunks separados para
//   que el bundle inicial no cargue jspdf/html2canvas hasta que
//   el usuario realmente exporte un PDF (lazy-load en QuotePreview).
// - react/react-dom van a un chunk de "vendor" estable (mejor
//   cacheo entre releases).
// ─────────────────────────────────────────────────────────────
export default defineConfig({
  plugins: [react()],
  build: {
    // Sube el umbral solo para silenciar el warning sobre el chunk
    // de PDF, que ya queda separado y se carga bajo demanda.
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        manualChunks: {
          "react-vendor": ["react", "react-dom"],
          pdf: ["jspdf", "jspdf-autotable"],
        },
      },
    },
  },
});
