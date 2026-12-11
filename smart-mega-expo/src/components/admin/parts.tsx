import type { ReactNode } from "react";

export function Stat({ label, value, note }: { label: string; value: ReactNode; note?: string }) {
  return <div className="card p-4"><p className="text-xs font-bold uppercase tracking-wider text-ink-2">{label}</p><p className="mt-1 font-[family-name:var(--font-head)] text-3xl font-bold text-indigo">{value}</p>{note && <p className="mt-0.5 text-xs text-ink-2">{note}</p>}</div>;
}

export function Table({ head, rows, empty = "No records yet." }: { head: string[]; rows: ReactNode[][]; empty?: string }) {
  if (!rows.length) return <p className="card p-6 text-ink-2">{empty}</p>;
  return (
    <div className="card overflow-x-auto">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="bg-tint text-xs uppercase tracking-wider text-ink-2"><tr>{head.map((h) => <th key={h} scope="col" className="px-3 py-2.5 font-bold">{h}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i} className="border-t border-line align-top">{r.map((c, j) => <td key={j} className="px-3 py-2.5">{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

export const Pill = ({ children, tone = "indigo" }: { children: ReactNode; tone?: "indigo" | "orange" | "green" | "grey" }) => (
  <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-bold ${{ indigo: "bg-indigo/10 text-indigo", orange: "bg-orange/40 text-white", green: "bg-green-100 text-green-900", grey: "bg-line text-ink-2" }[tone]}`}>{children}</span>
);

export const ExportLink = ({ type, event, children }: { type: string; event?: string; children: ReactNode }) => (
  <a className="btn btn-outline btn-sm" href={`/api/admin/export?type=${type}${event ? `&event=${event}` : ""}`}>{children}</a>
);
