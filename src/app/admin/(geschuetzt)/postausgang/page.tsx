import { Badge } from "@/components/ui/badge";
import { formatDateTime } from "@/lib/format";
import { getStore } from "@/lib/store";
import { requireArea } from "@/lib/auth/guard";

export const dynamic = "force-dynamic";

export default async function AdminPostausgangPage() {
  await requireArea("postausgang");

  const mails = [...(await getStore().list("email_outbox"))].reverse();

  return (
    <div>
      <h1 className="text-2xl font-semibold">E-Mail-Postausgang</h1>
      <p className="mt-2 text-sm text-muted">
        Im Entwicklungsmodus werden keine echten E-Mails versendet – alle
        Nachrichten werden hier protokolliert.
      </p>
      {mails.length === 0 ? (
        <p className="mt-4 text-muted">Noch keine E-Mails protokolliert.</p>
      ) : (
        <ul className="mt-6 space-y-4">
          {mails.map((m) => (
            <li key={m.id} className="rounded-card border border-line bg-white p-4">
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <Badge variant={m.sent ? "success" : "warning"}>
                  {m.sent ? "versendet" : "nur protokolliert"}
                </Badge>
                <span className="text-muted">{formatDateTime(m.created_at)}</span>
                <span className="text-muted">an {m.to}</span>
                <span className="text-muted">({m.template})</span>
              </div>
              <p className="mt-2 font-medium text-heading">{m.subject}</p>
              <pre className="mt-2 overflow-x-auto whitespace-pre-wrap rounded-lg bg-page p-3 text-xs text-ink">
                {m.body}
              </pre>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
