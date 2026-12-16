import initSqlJs from 'sql.js'
import type { BindParams, Database } from 'sql.js'
import wasmUrl from 'sql.js/dist/sql-wasm.wasm?url'

/**
 * SQLite no navegador (sql.js/WebAssembly).
 *
 * O banco guarda o cadastro local, endereços, favoritos, pedidos, buscas e
 * interações usadas para recomendar produtos. O arquivo binário é exportado
 * como base64 em `localStorage`, então o app continua 100% frontend e o
 * `localStorage.clear()` dos testes/capturas também zera o banco.
 */
export const SQLITE_STORAGE_KEY = 'hdf.sqlite.v1'
const SCHEMA_VERSION = '1'
const SAVE_DELAY_MS = 250

let db: Database | null = null
let initPromise: Promise<void> | null = null
let saveTimer: number | undefined

function bytesToBase64(bytes: Uint8Array): string {
  let binary = ''
  const chunkSize = 0x8000
  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    binary += String.fromCharCode(...Array.from(bytes.subarray(offset, offset + chunkSize)))
  }
  return btoa(binary)
}

function base64ToBytes(value: string): Uint8Array {
  const binary = atob(value)
  const bytes = new Uint8Array(binary.length)
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index)
  }
  return bytes
}

function readSnapshot(): Uint8Array | null {
  try {
    const raw = localStorage.getItem(SQLITE_STORAGE_KEY)
    if (!raw) return null
    const bytes = base64ToBytes(raw)
    // Um arquivo SQLite começa com "SQLite format 3\0".
    const header = String.fromCharCode(...bytes.subarray(0, 15))
    return header === 'SQLite format 3' ? bytes : null
  } catch {
    return null
  }
}

function createSchema(database: Database) {
  database.run(`
    CREATE TABLE IF NOT EXISTS meta (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      role TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS addresses (
      user_id TEXT NOT NULL,
      id TEXT NOT NULL,
      label TEXT NOT NULL,
      cep TEXT NOT NULL DEFAULT '',
      street TEXT NOT NULL DEFAULT '',
      number TEXT NOT NULL DEFAULT '',
      complement TEXT NOT NULL DEFAULT '',
      city TEXT NOT NULL DEFAULT '',
      state TEXT NOT NULL DEFAULT '',
      is_default INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (user_id, id)
    );
    CREATE TABLE IF NOT EXISTS favorites (
      user_id TEXT NOT NULL,
      product_id TEXT NOT NULL,
      category TEXT NOT NULL,
      producer_id TEXT NOT NULL,
      created_at TEXT NOT NULL,
      PRIMARY KEY (user_id, product_id)
    );
    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      total REAL NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS order_items (
      order_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      product_id TEXT NOT NULL,
      category TEXT NOT NULL,
      producer_id TEXT NOT NULL,
      qty INTEGER NOT NULL DEFAULT 1,
      price REAL NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      PRIMARY KEY (order_id, product_id)
    );
    CREATE TABLE IF NOT EXISTS searches (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL,
      term TEXT NOT NULL,
      results INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL,
      kind TEXT NOT NULL,
      product_id TEXT NOT NULL,
      category TEXT NOT NULL,
      producer_id TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_events_user ON events (user_id, kind);
    CREATE INDEX IF NOT EXISTS idx_events_product ON events (product_id);
    CREATE INDEX IF NOT EXISTS idx_order_items_user ON order_items (user_id);
    CREATE INDEX IF NOT EXISTS idx_favorites_user ON favorites (user_id);
    CREATE INDEX IF NOT EXISTS idx_searches_user ON searches (user_id);
  `)
  database.run('INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)', [
    'schema_version',
    SCHEMA_VERSION,
  ])
}

export function isSqliteReady(): boolean {
  return db !== null
}

export function initSqlite(): Promise<void> {
  if (initPromise) return initPromise
  initPromise = (async () => {
    const SQL = await initSqlJs({ locateFile: () => wasmUrl })
    const snapshot = readSnapshot()
    const database = snapshot ? new SQL.Database(snapshot) : new SQL.Database()
    createSchema(database)
    db = database

    // Ajuda a inspecionar o banco pelo console durante o desenvolvimento.
    if (import.meta.env.DEV) {
      ;(window as Window & { __hdfDb?: Database }).__hdfDb = database
    }

    window.addEventListener('pagehide', persistNow)
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') persistNow()
    })
  })()
  return initPromise
}

function requireDatabase(): Database {
  if (!db) throw new Error('O banco SQLite ainda não foi inicializado.')
  return db
}

/** Executa uma consulta e devolve as linhas como objetos. */
export function queryAll<T>(sql: string, params: BindParams = []): T[] {
  const statement = requireDatabase().prepare(sql)
  try {
    statement.bind(params)
    const rows: T[] = []
    while (statement.step()) rows.push(statement.getAsObject() as T)
    return rows
  } finally {
    statement.free()
  }
}

/** Executa uma escrita e agenda a persistência do arquivo. */
export function run(sql: string, params: BindParams = []): void {
  requireDatabase().run(sql, params)
  schedulePersist()
}

export function schedulePersist(): void {
  if (!db) return
  if (saveTimer !== undefined) window.clearTimeout(saveTimer)
  saveTimer = window.setTimeout(() => {
    saveTimer = undefined
    persistNow()
  }, SAVE_DELAY_MS)
}

export function persistNow(): void {
  if (!db) return
  try {
    localStorage.setItem(SQLITE_STORAGE_KEY, bytesToBase64(db.export()))
  } catch {
    /* quota cheia ou storage bloqueado: segue em memória */
  }
}
