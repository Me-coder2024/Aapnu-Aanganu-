"use client";
import { packageLabel } from "@/lib/booking/packages";
import { useState, useTransition, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { saveRecord } from "@/app/admin/actions";
import { Illustration } from "./Illustration";
export type Row = Record<string, unknown> & { id: string };
export function exportCsv(rows: Record<string, unknown>[], name: string) {
  if (!rows.length) return;
  const columns = Object.keys(rows[0]).filter((k) => k !== "menu_pref");
  const cell = (v: unknown) => {
    let s = typeof v === "object" ? JSON.stringify(v) : String(v ?? "");
    if (/^[=+@\-\t\r]/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  };
  const blob = new Blob(
    [
      "\ufeff" +
        [
          columns.map(cell).join(","),
          ...rows.map((r) => columns.map((k) => cell(r[k])).join(",")),
        ].join("\r\n"),
    ],
    { type: "text/csv;charset=utf-8;" },
  );
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name + ".csv";
  a.click();
  URL.revokeObjectURL(url);
}
export function AdminRecords({
  rows,
  count,
  module,
  query,
}: {
  rows: Row[];
  count: number;
  module: "bookings" | "enquiries";
  query: Record<string, string | undefined>;
}) {
  const router = useRouter();
  const [selected, setSelected] = useState<Row | null>(null);
  const [message, setMessage] = useState("");
  const [pending, start] = useTransition();
  const [calendar, setCalendar] = useState(false);
  const drawer = useRef<HTMLDivElement>(null);
  const page = Number(query.page) || 1;
  useEffect(() => {
    if (!selected) return;
    const previous = document.activeElement as HTMLElement;
    drawer.current?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
      if (e.key === "Tab") {
        const elements = drawer.current?.querySelectorAll<HTMLElement>(
          "button,a,input,select,textarea",
        );
        if (!elements?.length) return;
        const first = elements[0],
          last = elements[elements.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("keydown", key);
      previous?.focus();
    };
  }, [selected]);
  useEffect(() => {
    if (module !== "bookings") return;
    const events = new EventSource("/api/admin/events");
    events.addEventListener("booking", () => {
      setMessage("A new booking request just arrived.");
      router.refresh();
    });
    return () => events.close();
  }, [module, router]);
  function go(p: number) {
    const params = new URLSearchParams();
    Object.entries(query).forEach(([k, v]) => {
      if (v) params.set(k, v);
    });
    params.set("page", String(p));
    router.push(`/admin/${module}?${params}`);
  }
  const statuses =
    module === "bookings"
      ? ["new", "contacted", "confirmed", "cancelled", "completed"]
      : ["new", "contacted", "closed"];
  return (
    <>
      <form className="admin-toolbar">
        <label>
          Search
          <input
            className="filter-input"
            name="q"
            defaultValue={query.q}
            placeholder="Name or phone"
          />
        </label>
        <label>
          Status
          <select
            className="filter-input"
            name="status"
            defaultValue={query.status || ""}
          >
            <option value="">All statuses</option>
            {statuses.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label>
          From
          <input
            className="filter-input"
            type="date"
            name="from"
            defaultValue={query.from}
          />
        </label>
        <label>
          To
          <input
            className="filter-input"
            type="date"
            name="to"
            defaultValue={query.to}
          />
        </label>
        {module === "bookings" && (
          <label>
            Occasion
            <select
              className="filter-input"
              name="occasion"
              defaultValue={query.occasion || ""}
            >
              <option value="">All occasions</option>
              {["family", "corporate", "birthday", "friends", "other"].map(
                (x) => (
                  <option key={x}>{x}</option>
                ),
              )}
            </select>
          </label>
        )}
        <label>
          Sort
          <select
            className="filter-input"
            name="sort"
            defaultValue={query.sort || "newest"}
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            {module === "bookings" && <option value="event">Event date</option>}
          </select>
        </label>
        <button className="button">Apply</button>
      </form>
      <div className="admin-toolbar">
        <span>
          {count} requests · page {page}
        </span>
        <button className="button" onClick={() => exportCsv(rows, module)}>
          Export this page
        </button>
        {module === "bookings" && (
          <button className="button" onClick={() => setCalendar(!calendar)}>
            {calendar ? "Table view" : "Calendar view"}
          </button>
        )}
      </div>
      <div className="admin-card">
        {rows.length === 0 ? (
          <div className="empty-state">
            <Illustration kind="matka" />
            <h2>No {module} here yet.</h2>
            <p>New requests will appear here.</p>
          </div>
        ) : calendar ? (
          <div className="calendar-grid">
            {Array.from(new Set(rows.map((r) => String(r.event_date))))
              .sort()
              .map((date) => (
                <div className="calendar-day" key={date}>
                  <strong>{date}</strong>
                  {rows
                    .filter((r) => r.event_date === date)
                    .map((r) => (
                      <button
                        className="block text-left mt-3"
                        key={r.id}
                        onClick={() => setSelected(r)}
                      >
                        {String(r.name)} · {String(r.guests)} guests
                        <br />
                        {packageLabel(String(r.time_slot))} · {String(r.status)}
                      </button>
                    ))}
                </div>
              ))}
          </div>
        ) : (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Phone</th>
                  {module === "bookings" ? (
                    <>
                      <th>Date</th>
                      <th>Guests</th>
                      <th>Occasion</th>
                    </>
                  ) : (
                    <th>Message</th>
                  )}
                  <th>Status</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td>{String(r.name)}</td>
                    <td>{String(r.phone)}</td>
                    {module === "bookings" ? (
                      <>
                        <td>{String(r.event_date)}</td>
                        <td>{String(r.guests)}</td>
                        <td>{String(r.occasion)}</td>
                      </>
                    ) : (
                      <td>{String(r.message).slice(0, 60)}</td>
                    )}
                    <td>
                      <span className="status">{String(r.status)}</span>
                    </td>
                    <td>
                      <button
                        className="text-link"
                        onClick={() => setSelected(r)}
                      >
                        Open ↗
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <div className="flex justify-between">
        <button
          className="button"
          disabled={page === 1}
          onClick={() => go(page - 1)}
        >
          ← Previous
        </button>
        <button
          className="button"
          disabled={page * 25 >= count}
          onClick={() => go(page + 1)}
        >
          Next →
        </button>
      </div>
      {selected && (
        <>
          <div className="drawer-overlay" onClick={() => setSelected(null)} />
          <div
            ref={drawer}
            tabIndex={-1}
            className="drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Request details"
          >
            <button
              className="button float-right"
              onClick={() => setSelected(null)}
            >
              Close ×
            </button>
            <h2 className="text-4xl">{String(selected.name)}</h2>
            <dl>
              {Object.entries(selected)
                .filter(
                  ([k]) =>
                    ![
                      "menu_pref",
                      "ip_hash",
                      "visitor_id",
                      "session_id",
                      "id",
                    ].includes(k),
                )
                .map(([k, v]) => (
                  <div className="contents" key={k}>
                    <dt>
                      {k === "time_slot" ? "Package" : k.replaceAll("_", " ")}
                    </dt>
                    <dd>
                      {k === "time_slot"
                        ? packageLabel(String(v))
                        : String(v ?? "—")}
                    </dd>
                  </div>
                ))}
            </dl>
            <form
              className="admin-form"
              onSubmit={(e) => {
                e.preventDefault();
                const fd = new FormData(e.currentTarget);
                const value = {
                  status: fd.get("status"),
                  ...(module === "bookings"
                    ? { admin_notes: fd.get("admin_notes") }
                    : {}),
                };
                start(async () => {
                  const res = await saveRecord(module, selected.id, value);
                  setMessage(res.message);
                  if (res.ok) {
                    setSelected(null);
                    router.refresh();
                  }
                });
              }}
            >
              <label>
                Status
                <select name="status" defaultValue={String(selected.status)}>
                  {statuses.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
              {module === "bookings" && (
                <label className="full">
                  Internal notes
                  <textarea
                    name="admin_notes"
                    defaultValue={String(selected.admin_notes || "")}
                    maxLength={5000}
                  />
                </label>
              )}
              <button className="button" disabled={pending}>
                {pending ? "Saving…" : "Save changes"}
              </button>
            </form>
            <a
              className="text-link"
              target="_blank"
              rel="noreferrer"
              href={`https://wa.me/${String(selected.phone)
                .replace(/\D/g, "")
                .replace(
                  /^(\d{10})$/,
                  "91$1",
                )}?text=${encodeURIComponent(`Hello ${selected.name}, this is Aapnu Aanganu regarding your ${module === "bookings" ? `booking request ${selected.reference}` : "enquiry"}.`)}`}
            >
              WhatsApp customer ↗
            </a>
          </div>
        </>
      )}
      {message && (
        <button className="toast" onClick={() => setMessage("")}>
          {message} ×
        </button>
      )}
    </>
  );
}
