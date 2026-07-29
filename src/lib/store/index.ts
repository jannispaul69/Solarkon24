import "server-only";
import { promises as fs } from "fs";
import path from "path";
import type { DataStore, TableMap, TableName } from "@/lib/store/types";
import { isSupabaseConfigured, SupabaseStore } from "@/lib/store/supabase-store";

export type { DataStore, TableMap, TableName };

/**
 * Datenhaltungs-Abstraktion.
 *
 * Sind NEXT_PUBLIC_SUPABASE_URL und SUPABASE_SERVICE_ROLE_KEY gesetzt, läuft
 * alles über Supabase (src/lib/store/supabase-store.ts). Andernfalls greift
 * ein Dateispeicher unter .data/ (gitignored), damit die Anwendung ohne
 * externe Dienste lauffähig bleibt.
 */

const DATA_DIR = path.join(process.cwd(), ".data");

class FileStore implements DataStore {
  private filePath(table: TableName): string {
    return path.join(DATA_DIR, `${table}.json`);
  }

  private async read<T extends TableName>(table: T): Promise<TableMap[T][]> {
    try {
      const raw = await fs.readFile(this.filePath(table), "utf8");
      return JSON.parse(raw) as TableMap[T][];
    } catch {
      return [];
    }
  }

  private async write<T extends TableName>(
    table: T,
    rows: TableMap[T][],
  ): Promise<void> {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(
      this.filePath(table),
      JSON.stringify(rows, null, 2),
      "utf8",
    );
  }

  async insert<T extends TableName>(table: T, row: TableMap[T]): Promise<void> {
    const rows = await this.read(table);
    rows.push(row);
    await this.write(table, rows);
  }

  async list<T extends TableName>(table: T): Promise<TableMap[T][]> {
    return this.read(table);
  }

  async getById<T extends TableName>(
    table: T,
    id: string,
  ): Promise<TableMap[T] | null> {
    const rows = await this.read(table);
    return rows.find((r) => (r as { id: string }).id === id) ?? null;
  }

  async update<T extends TableName>(
    table: T,
    id: string,
    patch: Partial<TableMap[T]>,
  ): Promise<TableMap[T] | null> {
    const rows = await this.read(table);
    const idx = rows.findIndex((r) => (r as { id: string }).id === id);
    if (idx === -1) return null;
    rows[idx] = { ...rows[idx], ...patch };
    await this.write(table, rows);
    return rows[idx];
  }
}

let store: DataStore | null = null;

export function getStore(): DataStore {
  if (!store) {
    if (isSupabaseConfigured()) {
      store = new SupabaseStore();
    } else {
      // Der Dateispeicher ist eine reine Entwicklungshilfe. In der Produktion
      // (z. B. auf Vercel) gibt es kein beschreibbares Dateisystem — dort
      // würde er still scheitern und Bestellungen verlieren.
      if (process.env.NODE_ENV === "production") {
        throw new Error(
          "SUPABASE_SERVICE_ROLE_KEY fehlt. In der Produktion ist der lokale " +
            "Dateispeicher nicht verfügbar; Bestellungen und Anfragen könnten " +
            "sonst verloren gehen. Bitte die Supabase-Variablen setzen.",
        );
      }
      store = new FileStore();
    }
  }
  return store;
}

/** Welche Datenhaltung aktiv ist — für Anzeige im Adminbereich. */
export function getStoreKind(): "supabase" | "datei" {
  return isSupabaseConfigured() ? "supabase" : "datei";
}

/**
 * Erzeugt die fachliche ID eines Datensatzes.
 *
 * Bewusst eine reine UUID: Sie ist zugleich der Primärschlüssel in Supabase,
 * sodass Datei- und Datenbankspeicher dieselbe Identität verwenden und ein
 * späteres getById() den Datensatz auch wiederfindet.
 */
export function newId(): string {
  return crypto.randomUUID();
}

export function nowIso(): string {
  return new Date().toISOString();
}
