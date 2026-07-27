import "server-only";
import { promises as fs } from "fs";
import path from "path";
import type {
  AuditLogRecord,
  EmailOutboxRecord,
  InstallationRequestRecord,
  LeadRecord,
  OrderRecord,
  PaymentEventRecord,
  StatusHistoryRecord,
} from "@/types/records";

/**
 * Minimal data-store abstraction.
 *
 * Development (no Supabase env): JSON files under .data/ (gitignored) so the
 * whole flow works locally without external services.
 * Production: swap in the Supabase-backed implementation — table and column
 * names match supabase/migrations 1:1 (see docs/architecture.md, "Data layer").
 */

export interface TableMap {
  installation_requests: InstallationRequestRecord;
  installation_request_status_history: StatusHistoryRecord;
  leads: LeadRecord;
  orders: OrderRecord;
  payment_events: PaymentEventRecord;
  audit_logs: AuditLogRecord;
  email_outbox: EmailOutboxRecord;
}

export type TableName = keyof TableMap;

export interface DataStore {
  insert<T extends TableName>(table: T, row: TableMap[T]): Promise<void>;
  list<T extends TableName>(table: T): Promise<TableMap[T][]>;
  getById<T extends TableName>(table: T, id: string): Promise<TableMap[T] | null>;
  update<T extends TableName>(
    table: T,
    id: string,
    patch: Partial<TableMap[T]>,
  ): Promise<TableMap[T] | null>;
}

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
    // TODO (Phase 2): return a Supabase-backed store when
    // NEXT_PUBLIC_SUPABASE_URL + SUPABASE_SECRET_KEY are configured.
    store = new FileStore();
  }
  return store;
}

export function newId(prefix: string): string {
  return `${prefix}_${crypto.randomUUID()}`;
}

export function nowIso(): string {
  return new Date().toISOString();
}
