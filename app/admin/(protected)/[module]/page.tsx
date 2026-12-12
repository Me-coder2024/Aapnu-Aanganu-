import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { getReport } from "@/lib/admin-data";
import { AdminRecords, type Row } from "@/components/AdminRecords";
import { AdminEditor, Users } from "@/components/AdminEditor";
import { AdminGallery } from "@/components/AdminGallery";
import { AdminAnalytics } from "@/components/AdminAnalytics";
export default async function Module({
  params,
  searchParams: searchPromise,
}: {
  params: Promise<{ module: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const { module: moduleName } = await params;
  const searchParams = await searchPromise;
  if (
    ![
      "bookings",
      "enquiries",
      "gallery",
      "menu",
      "content",
      "analytics",
      "users",
    ].includes(moduleName)
  )
    notFound();
  const { db } = await requireAdmin(moduleName === "users");
  let content: React.ReactNode;
  if (moduleName === "bookings" || moduleName === "enquiries") {
    const page = Math.min(10000, Math.max(1, Number(searchParams.page) || 1));
    let q = db.from(moduleName).select("*", { count: "exact" });
    const search = (searchParams.q || "")
      .replace(/[^a-zA-Z0-9\u0A80-\u0AFF +@.-]/g, "")
      .slice(0, 80);
    if (search) q = q.or(`name.ilike.%${search}%,phone.ilike.%${search}%`);
    if (searchParams.status) q = q.eq("status", searchParams.status);
    if (moduleName === "bookings" && searchParams.occasion)
      q = q.eq("occasion", searchParams.occasion);
    const dateField = moduleName === "bookings" ? "event_date" : "created_at";
    if (/^\d{4}-\d{2}-\d{2}$/.test(searchParams.from || ""))
      q = q.gte(dateField, searchParams.from!);
    if (/^\d{4}-\d{2}-\d{2}$/.test(searchParams.to || ""))
      q = q.lte(
        dateField,
        `${searchParams.to}${moduleName === "enquiries" ? "T23:59:59+05:30" : ""}`,
      );
    q = q
      .order(
        searchParams.sort === "event" && moduleName === "bookings"
          ? "event_date"
          : "created_at",
        {
          ascending:
            searchParams.sort === "oldest" || searchParams.sort === "event",
        },
      )
      .range((page - 1) * 25, page * 25 - 1);
    const { data, error, count } = await q;
    if (error) throw error;
    content = (
      <AdminRecords
        module={moduleName}
        rows={data as Row[]}
        count={count || 0}
        query={searchParams}
      />
    );
  } else if (moduleName === "gallery") {
    const { data, error } = await db
      .from("gallery_images")
      .select("*")
      .order("sort_order");
    if (error) throw error;
    content = <AdminGallery images={data || []} />;
  } else if (moduleName === "menu") {
    const [items, cats] = await Promise.all([
      db.from("menu_items").select("*").order("sort_order"),
      db.from("menu_categories").select("*").order("sort_order"),
    ]);
    if (items.error || cats.error) throw new Error("Menu could not load");
    content = (
      <>
        <AdminEditor table="menu_categories" rows={cats.data as Row[]} />
        <AdminEditor
          table="menu_items"
          rows={items.data as Row[]}
          categories={cats.data as Row[]}
        />
      </>
    );
  } else if (moduleName === "content") {
    const [blocks, settings, testimonials] = await Promise.all([
      db.from("content_blocks").select("*").order("slug"),
      db.from("site_settings").select("*").order("key"),
      db
        .from("testimonials")
        .select("*")
        .order("created_at", { ascending: false }),
    ]);
    if (blocks.error || settings.error || testimonials.error)
      throw new Error("Content could not load");
    content = (
      <>
        <p className="notice mb-6">
          Edit English and Gujarati copy below. Booking settings use min_guests,
          max_guests and blocked_dates. Photos and menu changes update the
          public site after saving.
        </p>
        <AdminEditor table="content_blocks" rows={blocks.data as Row[]} />
        <AdminEditor table="site_settings" rows={settings.data as Row[]} />
        <AdminEditor table="testimonials" rows={testimonials.data as Row[]} />
      </>
    );
  } else if (moduleName === "analytics") {
    content = <AdminAnalytics {...await getReport(searchParams)} />;
  } else {
    const { data, error } = await db
      .from("admin_access")
      .select("id,email,role,created_at,granted_by")
      .order("created_at");
    if (error) throw error;
    content = <Users rows={(data || []) as Row[]} />;
  }
  return (
    <>
      <div className="admin-title">
        <div>
          <span className="eyebrow">AAPNU AANGANU · ADMIN</span>
          <h1>{moduleName}</h1>
        </div>
      </div>
      {content}
    </>
  );
}
