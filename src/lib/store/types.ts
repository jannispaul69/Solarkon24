import type {
  AuditLogRecord,
  EmailOutboxRecord,
  InstallationRequestRecord,
  LeadRecord,
  OrderRecord,
  PaymentEventRecord,
  StatusHistoryRecord,
} from "@/types/records";

/** Tabellen der Anwendungsdaten. Namen entsprechen supabase/migrations. */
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
