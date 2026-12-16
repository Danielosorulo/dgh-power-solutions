// ═══════════════════════════════════════════════════════════════
// Función serverless de Vercel: tipo de cambio FIX de Banxico.
// GET /api/tipo-cambio → { tipoCambio: number, fecha: "dd/mm/aaaa" }
//
// Requiere la variable de entorno BANXICO_TOKEN en Vercel
// (token gratuito del SIE de Banxico:
//  https://www.banxico.org.mx/SieAPIRest/service/v1/token).
// Sin token responde 503 y el cotizador sigue usando el tipo de cambio
// capturado a mano.
// ═══════════════════════════════════════════════════════════════

declare const process: { env: Record<string, string | undefined> };

const SERIE_FIX = "SF43718"; // Tipo de cambio pesos por dólar, FIX

function json(body: unknown, status = 200, extraHeaders: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...extraHeaders },
  });
}

export async function GET(): Promise<Response> {
  const token = process.env.BANXICO_TOKEN;
  if (!token) {
    return json(
      { error: "Falta configurar el token de Banxico (BANXICO_TOKEN) en Vercel. Captura el tipo de cambio a mano." },
      503
    );
  }

  try {
    const res = await fetch(
      `https://www.banxico.org.mx/SieAPIRest/service/v1/series/${SERIE_FIX}/datos/oportuno`,
      { headers: { "Bmx-Token": token, Accept: "application/json" } }
    );
    if (!res.ok) {
      return json({ error: `Banxico respondió con error ${res.status}.` }, 502);
    }
    const data = (await res.json()) as {
      bmx?: { series?: Array<{ datos?: Array<{ fecha?: string; dato?: string }> }> };
    };
    const dato = data.bmx?.series?.[0]?.datos?.[0];
    const tipoCambio = dato?.dato ? parseFloat(dato.dato.replace(/,/g, "")) : NaN;
    if (!Number.isFinite(tipoCambio) || tipoCambio <= 0) {
      return json({ error: "Banxico no devolvió un tipo de cambio válido." }, 502);
    }
    return json(
      { tipoCambio, fecha: dato?.fecha ?? "" },
      200,
      // Banxico publica el FIX una vez al día: cachear 1 h en el CDN.
      { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" }
    );
  } catch {
    return json({ error: "No se pudo consultar a Banxico." }, 502);
  }
}
