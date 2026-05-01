// ═══════════════════════════════════════════════════════════════
// Wrapper sobre localStorage con:
//   • Versionado: cada clave guarda { version, data }, lo que permite
//     evolucionar el schema sin romper datos existentes.
//   • Migraciones: por clave, una cadena de `migrators` que toma
//     `(rawData, prevVersion)` y devuelve la forma actualizada.
//   • Manejo de cuota llena (QuotaExceededError): notifica al
//     consumidor en lugar de fallar en silencio.
// ═══════════════════════════════════════════════════════════════

export interface StorageEnvelope<T> {
  version: number;
  data: T;
}

export type Migrator<T> = (rawData: unknown, fromVersion: number) => T;

export interface StorageOptions<T> {
  /** Versión actual del schema. Súbela cuando cambies la forma. */
  version: number;
  /**
   * Migraciones encadenadas. La key es la versión de DESTINO; recibe
   * el `data` crudo de la versión anterior (o sin envoltura si es
   * dato legacy sin `version`). Ejemplo:
   *
   *   migrations: {
   *     2: (raw) => raw.map(q => ({ ...q, vigenciaDias: q.vigenciaDias ?? 30 })),
   *   }
   */
  migrations?: Record<number, Migrator<unknown>>;
  /**
   * Validador opcional. Si devuelve false, los datos se descartan y
   * se usa `defaultValue`. Útil para detectar JSON corrupto sin
   * tirar la app.
   */
  validate?: (value: unknown) => boolean;
}

// ─── Detección de cuota llena ──────────────────────────────────
function isQuotaError(err: unknown): boolean {
  if (!(err instanceof Error)) return false;
  // Diferentes navegadores usan códigos/nombres distintos
  return (
    err.name === "QuotaExceededError" ||
    err.name === "NS_ERROR_DOM_QUOTA_REACHED" ||
    // Edge legado
    (err as DOMException).code === 22 ||
    (err as DOMException).code === 1014
  );
}

// ─── Sistema de notificaciones (suscripción simple) ────────────
export type StorageErrorReason = "quota_exceeded" | "unavailable" | "unknown";

export interface StorageErrorEvent {
  key: string;
  reason: StorageErrorReason;
  error: unknown;
}

type Listener = (e: StorageErrorEvent) => void;
const listeners = new Set<Listener>();

/** Suscribe a errores de escritura. Devuelve función para desuscribirse. */
export function onStorageError(fn: Listener): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

function emitError(e: StorageErrorEvent): void {
  listeners.forEach((fn) => {
    try {
      fn(e);
    } catch {
      // Un listener roto no debe tirar otros listeners
    }
  });
}

// ─── Lectura con migración ─────────────────────────────────────
export function loadStorage<T>(
  key: string,
  defaultValue: T,
  opts: StorageOptions<T>
): T {
  if (typeof localStorage === "undefined") return defaultValue;

  let raw: string | null;
  try {
    raw = localStorage.getItem(key);
  } catch (err) {
    emitError({ key, reason: "unavailable", error: err });
    return defaultValue;
  }

  if (raw === null) return defaultValue;

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    console.warn(`[storage] JSON corrupto en "${key}", usando valor por defecto`, err);
    emitError({ key, reason: "unknown", error: err });
    return defaultValue;
  }

  // Detectar formato: con envoltura {version, data} o legacy (array/objeto pelado)
  let storedVersion = 0;
  let data: unknown = parsed;
  if (
    parsed &&
    typeof parsed === "object" &&
    "version" in parsed &&
    "data" in parsed &&
    typeof (parsed as { version: unknown }).version === "number"
  ) {
    storedVersion = (parsed as { version: number }).version;
    data = (parsed as { data: unknown }).data;
  }

  // Migrar paso a paso si la versión almacenada es menor a la actual
  if (storedVersion < opts.version && opts.migrations) {
    for (let v = storedVersion + 1; v <= opts.version; v++) {
      const migrator = opts.migrations[v];
      if (migrator) {
        try {
          data = migrator(data, v - 1);
        } catch (err) {
          console.error(`[storage] Falló migración ${v - 1}→${v} en "${key}"`, err);
          emitError({ key, reason: "unknown", error: err });
          return defaultValue;
        }
      }
    }
  }

  if (opts.validate && !opts.validate(data)) {
    console.warn(`[storage] Validación falló en "${key}", usando valor por defecto`);
    return defaultValue;
  }

  return data as T;
}

// ─── Escritura con manejo de cuota ─────────────────────────────
export function saveStorage<T>(
  key: string,
  data: T,
  opts: { version: number }
): boolean {
  if (typeof localStorage === "undefined") {
    emitError({ key, reason: "unavailable", error: null });
    return false;
  }

  const envelope: StorageEnvelope<T> = { version: opts.version, data };
  try {
    localStorage.setItem(key, JSON.stringify(envelope));
    return true;
  } catch (err) {
    if (isQuotaError(err)) {
      emitError({ key, reason: "quota_exceeded", error: err });
    } else {
      emitError({ key, reason: "unknown", error: err });
    }
    return false;
  }
}

/** Calcula tamaño aproximado en bytes que ocupa una clave. */
export function getStorageSize(key: string): number {
  if (typeof localStorage === "undefined") return 0;
  const raw = localStorage.getItem(key);
  if (raw === null) return 0;
  // 2 bytes por carácter (UTF-16) — aproximación suficiente para mostrar al usuario
  return raw.length * 2;
}
