import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { getReport } from "@/lib/admin-data";
import { AdminAnalytics } from "@/components/AdminAnalytics";
export default async function Dashboard() {
  const { db } = await requireAdmin();
  const data = await getReport({ days: "1" });
  const week = new Date(
    new Date(`${data.to}T00:00:00+05:30`).getTime() - 6 * 86400000,
  ).toISOString();
  const [latest, bookings] = await Promise.all([
    db
      .from("bookings")
      .select("id,reference,name,event_date,guests,status")
      .order("created_at", { ascending: false })
      .limit(5),
    db
      .from("bookings")
      .select("id", { count: "exact", head: true })
      .gte("created_at", week),
  ]);
  if (latest.error || bookings.error)
    throw new Error("Could not load bookings");
  const contact = (kind: string) =>
    data.report.contact.find((c) => c.event_type === kind)?.events || 0;
  return (
    <>
      <div className="admin-title">
        <div>
          <span className="eyebrow">YOUR COURTYARD, AT A GLANCE</span>
          <h1>Welcome home.</h1>
        </div>
        <Link className="button" href="/">
          Visit website ↗
        </Link>
      </div>
      <div className="kpi-grid">
        <div className="admin-card kpi">
          <span>Bookings · last 7 days</span>
          <strong>{bookings.count || 0}</strong>
        </div>
        <div className="admin-card kpi">
          <span>WhatsApp clicks · today</span>
          <strong>{contact("click_whatsapp")}</strong>
        </div>
        <div className="admin-card kpi">
          <span>Call clicks · today</span>
          <strong>{contact("click_call")}</strong>
        </div>
      </div>
      <AdminAnalytics {...data} compact />
      <section className="admin-card">
        <div className="flex justify-between">
          <h2>Latest bookings</h2>
          <Link className="text-link" href="/admin/bookings">
            View all ↗
          </Link>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Reference</th>
                <th>Name</th>
                <th>Date</th>
                <th>Guests</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {latest.data?.map((r) => (
                <tr key={r.id}>
                  <td>{r.reference}</td>
                  <td>{r.name}</td>
                  <td>{r.event_date}</td>
                  <td>{r.guests}</td>
                  <td>{r.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!latest.data?.length && (
            <p className="admin-empty">
              Your next gathering starts here. No requests yet.
            </p>
          )}
        </div>
      </section>
    </>
  );
}
