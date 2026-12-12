import { requireAdmin } from "@/lib/auth";
import { Brand } from "@/components/Illustration";
import { AdminNav } from "@/components/AdminNav";
import { AdminSession } from "@/components/AdminSession";
export const dynamic = "force-dynamic";
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { role } = await requireAdmin();
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Brand compact />
        <AdminNav owner={role === "owner"} />
        <AdminSession />
      </aside>
      <main id="main-content" className="admin-main">
        {children}
      </main>
    </div>
  );
}
