import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { DataStore, TableMap, TableName } from "@/lib/store/types";
import type {
  InstallationRequestRecord,
  LeadRecord,
  OrderRecord,
} from "@/types/records";

/**
 * Supabase-Adapter für die DataStore-Abstraktion.
 *
 * Der Adapter übersetzt zwischen den TypeScript-Records der Anwendung und dem
 * normalisierten Schema (supabase/migrations). Die drei nicht-trivialen
 * Abbildungen:
 *
 *  - orders.items          → Tabelle order_items
 *  - *.consent_*           → Tabelle consent_records (Einwilligungsnachweis)
 *  - installation.photos   → Tabelle installation_request_files
 *
 * Schreibzugriffe laufen über den Service-Role-Key und damit an RLS vorbei;
 * der Key wird ausschließlich serverseitig verwendet.
 */

let client: SupabaseClient | null = null;

function getClient(): SupabaseClient {
  if (client) return client;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error("Supabase ist nicht vollständig konfiguriert.");
  }
  client = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return client;
}

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY,
  );
}

/** Tabellen, die 1:1 auf eine Supabase-Tabelle abgebildet werden. */
const directTables: Partial<Record<TableName, string>> = {
  payment_events: "payment_events",
  installation_request_status_history: "installation_request_status_history",
};

async function writeConsent(
  supabase: SupabaseClient,
  params: {
    email: string;
    key: string;
    consent: { version: string; text: string; granted_at: string; purpose: string; data_categories: string[] } | null;
    requestId?: string | null;
    leadId?: string | null;
  },
): Promise<void> {
  if (!params.consent) return;
  await supabase.from("consent_records").insert({
    subject_email: params.email,
    request_id: params.requestId ?? null,
    lead_id: params.leadId ?? null,
    consent_key: params.key,
    consent_version: params.consent.version,
    consent_text: params.consent.text,
    purpose: params.consent.purpose,
    data_categories: params.consent.data_categories,
    granted_at: params.consent.granted_at,
  });
}

export class SupabaseStore implements DataStore {
  async insert<T extends TableName>(table: T, row: TableMap[T]): Promise<void> {
    const supabase = getClient();

    if (table === "orders") {
      const o = row as OrderRecord;
      const { data, error } = await supabase
        .from("orders")
        .insert({
          id: o.id,
          order_number: o.order_number,
          user_id: o.user_id,
          email: o.email,
          status: o.status,
          payment_status: o.payment_status,
          payment_provider: o.payment_provider,
          stripe_session_id: o.stripe_session_id,
          currency: o.currency,
          subtotal_cents: o.subtotal_cents,
          shipping_cents: o.shipping_cents,
          discount_cents: o.discount_cents,
          total_cents: o.total_cents,
          coupon_code: o.coupon_code,
          is_demo: o.is_demo,
        })
        .select("id")
        .single();
      if (error) throw new Error(`orders insert: ${error.message}`);

      if (o.items.length > 0) {
        const { error: itemsError } = await supabase.from("order_items").insert(
          o.items.map((i) => ({
            order_id: data.id,
            name: i.name,
            quantity: i.quantity,
            unit_price_cents: i.unit_price_cents,
          })),
        );
        if (itemsError) throw new Error(`order_items insert: ${itemsError.message}`);
      }
      // Fachliche ID der Anwendung ist die Bestellnummer; die UUID bleibt intern.
      return;
    }

    if (table === "installation_requests") {
      const r = row as InstallationRequestRecord;
      const { data, error } = await supabase
        .from("installation_requests")
        .insert({
          id: r.id,
          first_name: r.first_name,
          last_name: r.last_name,
          email: r.email,
          phone: r.phone,
          street: r.street,
          plz: r.plz,
          city: r.city,
          object_type: r.object_type,
          ownership: r.ownership,
          placement: r.placement,
          desired_system: r.desired_system,
          ordered_product: r.ordered_product,
          order_number: r.order_number,
          existing_components: r.existing_components,
          railing_type: r.railing_type,
          mounting_height: r.mounting_height,
          power_outlet: r.power_outlet,
          preferred_period: r.preferred_period,
          contact_preference: r.contact_preference,
          message: r.message,
          status: r.status,
          plz_check_status: r.plz_check_status,
          is_demo: r.is_demo,
        })
        .select("id")
        .single();
      if (error) throw new Error(`installation_requests insert: ${error.message}`);

      await writeConsent(supabase, {
        email: r.email,
        key: "contact",
        consent: r.consent_contact,
        requestId: data.id,
      });
      await writeConsent(supabase, {
        email: r.email,
        key: "partner_referral",
        consent: r.consent_partner_referral,
        requestId: data.id,
      });

      if (r.photo_names.length > 0) {
        await supabase.from("installation_request_files").insert(
          r.photo_names.map((p) => ({
            request_id: data.id,
            category: p.category,
            storage_path: `local/.data/uploads/${r.id}/${p.filename}`,
            original_filename: p.filename,
          })),
        );
      }
      return;
    }

    if (table === "leads") {
      const l = row as LeadRecord;
      const { data, error } = await supabase
        .from("leads")
        .insert({
          id: l.id,
          lead_type: l.type,
          name: l.name,
          email: l.email,
          phone: l.phone,
          message: l.message,
          source: l.source,
          status: l.status,
          internal_notes: l.internal_notes,
          is_demo: l.is_demo,
        })
        .select("id")
        .single();
      if (error) throw new Error(`leads insert: ${error.message}`);

      await writeConsent(supabase, {
        email: l.email,
        key: "contact",
        consent: l.consent_contact,
        leadId: data.id,
      });
      return;
    }

    if (table === "audit_logs") {
      const a = row as TableMap["audit_logs"];
      const { error } = await supabase.from("audit_logs").insert({
        id: a.id,
        actor: a.actor,
        action: a.action,
        entity: a.entity,
        entity_id: a.entity_id,
        details: a.details ? { note: a.details } : null,
      });
      if (error) throw new Error(`audit_logs insert: ${error.message}`);
      return;
    }

    if (table === "email_outbox") {
      const m = row as TableMap["email_outbox"];
      const { error } = await supabase.from("email_outbox").insert({
        id: m.id,
        recipient: m.to,
        subject: m.subject,
        body: m.body,
        template: m.template,
        sent: m.sent,
      });
      if (error) throw new Error(`email_outbox insert: ${error.message}`);
      return;
    }

    const target = directTables[table];
    if (!target) throw new Error(`Kein Supabase-Mapping für Tabelle ${table}.`);
    const { error } = await supabase.from(target).insert(row);
    if (error) throw new Error(`${target} insert: ${error.message}`);
  }

  async list<T extends TableName>(table: T): Promise<TableMap[T][]> {
    const supabase = getClient();

    if (table === "orders") {
      const { data, error } = await supabase
        .from("orders")
        .select("*, order_items(*)")
        .order("created_at", { ascending: true });
      if (error) throw new Error(`orders select: ${error.message}`);
      return (data ?? []).map(mapOrderRow) as TableMap[T][];
    }

    if (table === "leads") {
      const { data, error } = await supabase
        .from("leads")
        .select("*")
        .order("created_at", { ascending: true });
      if (error) throw new Error(`leads select: ${error.message}`);
      return (data ?? []).map(mapLeadRow) as TableMap[T][];
    }

    if (table === "installation_requests") {
      const { data, error } = await supabase
        .from("installation_requests")
        .select("*, installation_request_files(*)")
        .order("created_at", { ascending: true });
      if (error) throw new Error(`installation_requests select: ${error.message}`);
      return (data ?? []).map(mapRequestRow) as TableMap[T][];
    }

    if (table === "email_outbox") {
      const { data, error } = await supabase
        .from("email_outbox")
        .select("*")
        .order("created_at", { ascending: true });
      if (error) throw new Error(`email_outbox select: ${error.message}`);
      return (data ?? []).map((m) => ({
        id: m.id,
        created_at: m.created_at,
        to: m.recipient,
        subject: m.subject,
        body: m.body,
        template: m.template,
        sent: m.sent,
      })) as TableMap[T][];
    }

    if (table === "audit_logs") {
      const { data, error } = await supabase
        .from("audit_logs")
        .select("*")
        .order("created_at", { ascending: true });
      if (error) throw new Error(`audit_logs select: ${error.message}`);
      return (data ?? []).map((a) => ({
        id: a.id,
        created_at: a.created_at,
        actor: a.actor,
        action: a.action,
        entity: a.entity,
        entity_id: a.entity_id ?? "",
        details: a.details?.note ?? null,
      })) as TableMap[T][];
    }

    const target = directTables[table];
    if (!target) throw new Error(`Kein Supabase-Mapping für Tabelle ${table}.`);
    const { data, error } = await supabase.from(target).select("*");
    if (error) throw new Error(`${target} select: ${error.message}`);
    return (data ?? []) as TableMap[T][];
  }

  async getById<T extends TableName>(
    table: T,
    id: string,
  ): Promise<TableMap[T] | null> {
    const rows = await this.list(table);
    return rows.find((r) => (r as { id: string }).id === id) ?? null;
  }

  async update<T extends TableName>(
    table: T,
    id: string,
    patch: Partial<TableMap[T]>,
  ): Promise<TableMap[T] | null> {
    const supabase = getClient();
    const target = table === "orders" ? "orders" : (directTables[table] ?? table);

    // Felder, die es in der Datenbank nicht als Spalte gibt, werden verworfen.
    const { items: _items, ...columns } = patch as Record<string, unknown>;
    const { error } = await supabase.from(target).update(columns).eq("id", id);
    if (error) throw new Error(`${target} update: ${error.message}`);
    return this.getById(table, id);
  }
}

interface OrderItemRow {
  product_id: string | null;
  variant_id: string | null;
  name: string;
  quantity: number;
  unit_price_cents: number;
}

function mapOrderRow(o: Record<string, unknown>): OrderRecord {
  const items = (o.order_items as OrderItemRow[] | null) ?? [];
  return {
    id: o.id as string,
    created_at: o.created_at as string,
    order_number: o.order_number as string,
    user_id: (o.user_id as string | null) ?? null,
    email: (o.email as string | null) ?? null,
    payment_provider: o.payment_provider as OrderRecord["payment_provider"],
    stripe_session_id: (o.stripe_session_id as string | null) ?? null,
    payment_status: o.payment_status as OrderRecord["payment_status"],
    status: o.status as OrderRecord["status"],
    currency: "eur",
    items: items.map((i) => ({
      product_id: i.product_id ?? "",
      variant_id: i.variant_id,
      name: i.name,
      quantity: i.quantity,
      unit_price_cents: i.unit_price_cents,
    })),
    subtotal_cents: o.subtotal_cents as number,
    shipping_cents: o.shipping_cents as number,
    discount_cents: o.discount_cents as number,
    total_cents: o.total_cents as number,
    coupon_code: (o.coupon_code as string | null) ?? null,
    is_demo: o.is_demo as boolean,
  };
}

function mapLeadRow(l: Record<string, unknown>): LeadRecord {
  return {
    id: l.id as string,
    created_at: l.created_at as string,
    type: l.lead_type as LeadRecord["type"],
    name: l.name as string,
    email: l.email as string,
    phone: (l.phone as string | null) ?? null,
    message: (l.message as string | null) ?? null,
    source: (l.source as string | null) ?? "",
    product_id: (l.product_id as string | null) ?? null,
    configurator_summary: null,
    consent_contact: null,
    status: l.status as LeadRecord["status"],
    internal_notes: (l.internal_notes as string | null) ?? null,
    assignee: (l.assignee as string | null) ?? null,
    is_demo: l.is_demo as boolean,
  };
}

interface RequestFileRow {
  category: string;
  original_filename: string | null;
}

function mapRequestRow(r: Record<string, unknown>): InstallationRequestRecord {
  const files = (r.installation_request_files as RequestFileRow[] | null) ?? [];
  return {
    id: r.id as string,
    created_at: r.created_at as string,
    updated_at: r.updated_at as string,
    first_name: r.first_name as string,
    last_name: r.last_name as string,
    email: r.email as string,
    phone: r.phone as string,
    street: r.street as string,
    plz: r.plz as string,
    city: r.city as string,
    object_type: r.object_type as string,
    ownership: r.ownership as string,
    placement: r.placement as string,
    desired_system: r.desired_system as string,
    ordered_product: (r.ordered_product as string | null) ?? null,
    order_number: (r.order_number as string | null) ?? null,
    existing_components: (r.existing_components as string | null) ?? null,
    railing_type: (r.railing_type as string | null) ?? null,
    mounting_height: (r.mounting_height as string | null) ?? null,
    power_outlet: r.power_outlet as string,
    preferred_period: (r.preferred_period as string | null) ?? null,
    contact_preference: r.contact_preference as string,
    message: (r.message as string | null) ?? null,
    photo_names: files.map((f) => ({
      category: f.category,
      filename: f.original_filename ?? "",
    })),
    // Einwilligungen liegen normalisiert in consent_records; für die
    // Listendarstellung genügt der Nachweis, dass sie erteilt wurden.
    consent_contact: {
      version: "-",
      text: "-",
      granted_at: r.created_at as string,
      purpose: "-",
      data_categories: [],
    },
    consent_partner_referral: null,
    partner_data_shared_at: (r.partner_data_shared_at as string | null) ?? null,
    shared_by: (r.shared_by as string | null) ?? null,
    status: r.status as InstallationRequestRecord["status"],
    plz_check_status: (r.plz_check_status as string | null) ?? "",
    service_area_id: (r.service_area_id as string | null) ?? null,
    partner_id: (r.partner_id as string | null) ?? null,
    is_demo: r.is_demo as boolean,
  };
}
