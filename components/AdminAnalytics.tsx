"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
} from "recharts";
import { exportCsv } from "./AdminRecords";
import { journey } from "@/app/admin/actions";
type DataRow = Record<string, string | number | null>;
export type Report = {
  overview: Record<string, number>;
  previous: Record<string, number>;
  returning: number;
  daily: DataRow[];
  pages: DataRow[];
  entries: DataRow[];
  sections: DataRow[];
  scroll: DataRow[];
  funnel: Record<string, number>;
  contact: DataRow[];
  sources: DataRow[];
  audience: DataRow[];
  heatmap: DataRow[];
  contacts: DataRow[];
  active: number;
  live: DataRow[];
};
function DataTable({ title, rows }: { title: string; rows: DataRow[] }) {
  const columns = rows.length ? Object.keys(rows[0]) : [];
  return (
    <section className="admin-card">
      <div className="flex justify-between gap-4">
        <h2>{title}</h2>
        <button
          className="text-link"
          disabled={!rows.length}
          onClick={() => exportCsv(rows, title)}
        >
          CSV ↓
        </button>
      </div>
      {!rows.length ? (
        <p className="admin-empty">No activity in this period.</p>
      ) : (
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                {columns.map((k) => (
                  <th key={k}>{k.replaceAll("_", " ")}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => (
                <tr key={i}>
                  {columns.map((k) => (
                    <td key={k}>{row[k] ?? "—"}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
export function AdminAnalytics({
  report,
  from,
  to,
  compact = false,
}: {
  report: Report;
  from: string;
  to: string;
  compact?: boolean;
}) {
  const router = useRouter();
  const [timeline, setTimeline] = useState<Record<string, unknown>[] | null>(
    null,
  );
  const [error, setError] = useState("");
  useEffect(() => {
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, 30000);
    return () => clearInterval(timer);
  }, [router]);
  const o = report.overview;
  const funnel = Object.entries(report.funnel).map(
    ([stage, sessions], i, all) => ({
      stage,
      sessions,
      dropoff:
        i && all[i - 1][1]
          ? `${Math.max(0, 100 - (sessions / all[i - 1][1]) * 100).toFixed(1)}%`
          : "—",
    }),
  );
  return (
    <>
      {!compact && (
        <form className="admin-toolbar">
          <label>
            From
            <input
              className="filter-input"
              type="date"
              name="from"
              defaultValue={from}
            />
          </label>
          <label>
            Through
            <input
              className="filter-input"
              type="date"
              name="to"
              defaultValue={to}
            />
          </label>
          <button className="button">Update</button>
          {[1, 7, 30].map((n) => (
            <a className="button" key={n} href={`/admin/analytics?days=${n}`}>
              {n === 1 ? "Today" : `${n} days`}
            </a>
          ))}
        </form>
      )}
      <div className="kpi-grid">
        {[
          ["Visitors", o.visitors],
          ["Sessions", o.sessions],
          ["Page views", o.pageviews],
          ["Average session", `${o.avg_duration}s`],
          ["Bounce rate", `${o.bounce_rate}%`],
          ["Conversion rate", `${o.conversion_rate}%`],
        ].map(([label, value]) => (
          <div className="admin-card kpi" key={label}>
            <span>{label}</span>
            <strong>{value}</strong>
            {typeof value === "number" &&
              report.previous[String(label).toLowerCase().replace(" ", "")] !=
                null && (
                <small>
                  Previous period:{" "}
                  {
                    report.previous[
                      String(label).toLowerCase().replace(" ", "")
                    ]
                  }
                </small>
              )}
          </div>
        ))}
      </div>
      <div className="admin-card">
        <div className="flex justify-between">
          <h2>Visitors over time</h2>
          <span className="status">● {report.active} active now</span>
        </div>
        <div style={{ height: 260, width: "100%" }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={report.daily}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5decd" />
              <XAxis dataKey="day" tick={{ fontSize: 10 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 10 }} />
              <Tooltip />
              <Area dataKey="visitors" stroke="#2f5a1e" fill="#b6c799" />
              <Area dataKey="sessions" stroke="#bd9000" fill="transparent" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
      {!compact && (
        <>
          <p className="mb-6">
            {report.returning} returning visitors ·{" "}
            {Math.max(0, o.visitors - report.returning)} new visitors. All times
            shown in India Standard Time.
          </p>
          <div className="chart-grid">
            <DataTable title="Booking funnel" rows={funnel} />
            <DataTable title="Contact intent" rows={report.contact} />
          </div>
          <section className="admin-card">
            <h2>Section engagement</h2>
            <div style={{ height: 250 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={report.sections}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5decd" />
                  <XAxis dataKey="section_id" tick={{ fontSize: 9 }} />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="views" fill="#2f5a1e" radius={[7, 7, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>
          <DataTable title="Pages & time spent" rows={report.pages} />
          <div className="chart-grid">
            <DataTable title="Entry pages" rows={report.entries} />
            <DataTable title="Scroll depth" rows={report.scroll} />
          </div>
          <DataTable title="Acquisition" rows={report.sources} />
          <DataTable title="Audience" rows={report.audience} />
          <section className="admin-card">
            <h2>When people visit</h2>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>IST</th>
                    {Array.from({ length: 24 }, (_, h) => (
                      <th key={h}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
                    (d, day) => (
                      <tr key={d}>
                        <th>{d}</th>
                        {Array.from({ length: 24 }, (_, hour) => {
                          const n = Number(
                            report.heatmap.find(
                              (r) =>
                                Number(r.day) === day &&
                                Number(r.hour) === hour,
                            )?.sessions || 0,
                          );
                          return (
                            <td
                              key={hour}
                              title={`${d} ${hour}:00 — ${n} sessions`}
                              style={{
                                background: n
                                  ? `rgba(47,90,30,${Math.min(0.8, 0.15 + n * 0.06)})`
                                  : "transparent",
                                color: n > 5 ? "white" : "inherit",
                              }}
                            >
                              {n || "·"}
                            </td>
                          );
                        })}
                      </tr>
                    ),
                  )}
                </tbody>
              </table>
            </div>
          </section>
          <section className="admin-card">
            <h2>People who contacted</h2>
            <p>
              Privacy-preserving visitor IDs. Select a session to see its
              journey.
            </p>
            <button
              className="text-link"
              onClick={() => exportCsv(report.contacts, "contact-journeys")}
            >
              Export CSV ↓
            </button>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Visitor</th>
                    <th>Source</th>
                    <th>Pages</th>
                    <th>Seconds to contact</th>
                    <th>Journey</th>
                  </tr>
                </thead>
                <tbody>
                  {report.contacts.map((r, i) => (
                    <tr key={i}>
                      <td>{String(r.visitor_id).slice(0, 8)}</td>
                      <td>{r.source}</td>
                      <td>{r.pageviews}</td>
                      <td>{r.time_to_convert}</td>
                      <td>
                        <button
                          className="text-link"
                          onClick={async () => {
                            try {
                              setTimeline(await journey(String(r.session_id)));
                              setError("");
                            } catch {
                              setError("Could not load this journey.");
                            }
                          }}
                        >
                          View timeline ↗
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {!report.contacts.length && (
              <p className="admin-empty">No contact activity yet.</p>
            )}
            {error && <p role="alert">{error}</p>}
          </section>
          {timeline && (
            <section className="admin-card">
              <h2>Session timeline</h2>
              <button className="text-link" onClick={() => setTimeline(null)}>
                Close timeline
              </button>
              <ol>
                {timeline.map((e, i) => (
                  <li className="py-3 border-b" key={i}>
                    <time>
                      {new Date(String(e.created_at)).toLocaleString("en-IN", {
                        timeZone: "Asia/Kolkata",
                      })}
                    </time>{" "}
                    · <strong>{String(e.event_type)}</strong> ·{" "}
                    {String(e.page_path)}{" "}
                    {e.section_id ? ` · ${e.section_id}` : ""}
                  </li>
                ))}
              </ol>
              <p>Up to 200 events, earliest first.</p>
            </section>
          )}
          <DataTable
            title="Live event feed · last 5 minutes"
            rows={report.live}
          />
        </>
      )}
    </>
  );
}
