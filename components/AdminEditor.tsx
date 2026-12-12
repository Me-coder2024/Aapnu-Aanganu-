"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  saveRecord,
  deleteRecord,
  grantAdminAccess,
  revokeAdminAccess,
} from "@/app/admin/actions";
import type { AdminTable } from "@/lib/admin-schemas";
import type { Row } from "./AdminRecords";
type Field = {
  key: string;
  label: string;
  type?: "number" | "checkbox" | "textarea" | "json" | "select";
  options?: { value: string; label: string }[];
};
const names: Record<string, string> = {
  name_en: "Name · English",
  name_gu: "Name · ગુજરાતી",
  title_en: "Heading · English",
  title_gu: "Heading · ગુજરાતી",
  body_en: "Body · English",
  body_gu: "Body · ગુજરાતી",
  description_en: "Description · English",
  description_gu: "Description · ગુજરાતી",
  sort_order: "Display order",
  is_featured: "Featured on home",
  is_available: "Available",
  is_veg: "Vegetarian",
  is_published: "Published",
  image_public_id: "Cloudinary public ID (aapnu/…)",
  price: "Price (leave blank to hide)",
  slug: "Content key",
  key: "Setting",
  value: "Settings JSON",
  rating: "Rating (1–5)",
  text: "Review",
  name: "Name",
};
export function AdminEditor({
  table,
  rows,
  categories = [],
}: {
  table: AdminTable;
  rows: Row[];
  categories?: Row[];
}) {
  const [editing, setEditing] = useState<Row | null | undefined>(undefined);
  const [message, setMessage] = useState("");
  const [pending, start] = useTransition();
  const router = useRouter();
  const keys: Record<string, string[]> = {
    menu_items: [
      "name_en",
      "name_gu",
      "description_en",
      "description_gu",
      "category_id",
      "price",
      "image_public_id",
      "sort_order",
      "is_veg",
      "is_featured",
      "is_available",
    ],
    menu_categories: ["name_en", "name_gu", "sort_order"],
    content_blocks: ["slug", "title_en", "title_gu", "body_en", "body_gu"],
    site_settings: ["key", "value"],
    testimonials: ["name", "text", "rating", "is_published"],
  };
  const fields: Field[] = (keys[table] || []).map((key) => ({
    key,
    label: names[key] || key,
    type:
      key === "value"
        ? "json"
        : key === "category_id" || key === "key"
          ? "select"
          : key.startsWith("is_")
            ? "checkbox"
            : ["sort_order", "price", "rating"].includes(key)
              ? "number"
              : /body|description|text/.test(key)
                ? "textarea"
                : undefined,
    options:
      key === "category_id"
        ? categories.map((c) => ({ value: c.id, label: String(c.name_en) }))
        : key === "key"
          ? [
              "phones",
              "address",
              "timings",
              "social",
              "whatsapp",
              "map_embed",
              "hero",
              "seo",
              "booking",
            ].map((s) => ({ value: s, label: s }))
          : undefined,
  }));
  const title = table.replaceAll("_", " ");
  return (
    <section className="admin-card">
      <div className="admin-title">
        <h2>{title}</h2>
        <button className="button" onClick={() => setEditing(null)}>
          Add new +
        </button>
      </div>
      {editing !== undefined && (
        <form
          key={editing?.id || "new"}
          className="admin-form mb-8"
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            const data: Record<string, unknown> = {};
            try {
              fields.forEach((f) => {
                const v = fd.get(f.key);
                data[f.key] =
                  f.type === "checkbox"
                    ? v === "on"
                    : f.type === "json"
                      ? JSON.parse(String(v))
                      : f.key === "price"
                        ? v === ""
                          ? null
                          : Number(v)
                        : f.key === "sort_order" || f.key === "rating"
                          ? Number(v)
                          : f.key === "image_public_id" ||
                              f.key === "category_id"
                            ? v || null
                            : v;
              });
              start(async () => {
                const result = await saveRecord(
                  table,
                  editing?.id || null,
                  data,
                );
                setMessage(result.message);
                if (result.ok) {
                  setEditing(undefined);
                  router.refresh();
                }
              });
            } catch {
              setMessage("Settings must be valid JSON.");
            }
          }}
        >
          {fields.map((f) => (
            <label
              key={f.key}
              className={
                ["textarea", "json"].includes(f.type || "") ? "full" : ""
              }
            >
              {f.label}
              {f.type === "checkbox" ? (
                <input
                  type="checkbox"
                  name={f.key}
                  defaultChecked={
                    editing
                      ? !!editing[f.key]
                      : ["is_veg", "is_available"].includes(f.key)
                  }
                />
              ) : f.type === "select" ? (
                <select
                  name={f.key}
                  defaultValue={String(editing?.[f.key] || "")}
                >
                  <option value="">Choose…</option>
                  {f.options?.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              ) : f.type === "textarea" || f.type === "json" ? (
                <textarea
                  name={f.key}
                  defaultValue={
                    f.type === "json"
                      ? JSON.stringify(editing?.[f.key] || {}, null, 2)
                      : String(editing?.[f.key] || "")
                  }
                  rows={f.type === "json" ? 8 : 4}
                />
              ) : (
                <input
                  type={f.type || "text"}
                  name={f.key}
                  defaultValue={String(
                    editing?.[f.key] ??
                      (f.key === "sort_order"
                        ? 0
                        : f.key === "rating"
                          ? 5
                          : ""),
                  )}
                  step={f.key === "price" ? "0.01" : undefined}
                />
              )}
            </label>
          ))}
          <div className="full flex gap-3">
            <button className="button" disabled={pending}>
              {pending ? "Saving…" : "Save"}
            </button>
            <button
              className="button"
              type="button"
              onClick={() => setEditing(undefined)}
            >
              Cancel
            </button>
          </div>
        </form>
      )}
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Item</th>
              <th>Details</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>{String(r.name_en || r.slug || r.key || r.name)}</td>
                <td>
                  {String(
                    r.title_en ||
                      r.name_gu ||
                      r.text ||
                      (r.value ? JSON.stringify(r.value) : ""),
                  ).slice(0, 80)}
                </td>
                <td>
                  <button
                    className="text-link mr-5"
                    onClick={() => setEditing(r)}
                  >
                    Edit
                  </button>
                  <button
                    className="text-link"
                    disabled={pending}
                    onClick={() => {
                      if (!confirm("Delete this item? This cannot be undone."))
                        return;
                      start(async () => {
                        const res = await deleteRecord(table, r.id);
                        setMessage(res.message);
                        router.refresh();
                      });
                    }}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && (
          <p className="admin-empty">No items yet. Add the first one above.</p>
        )}
      </div>
      {message && (
        <button className="toast" onClick={() => setMessage("")}>
          {message} ×
        </button>
      )}
    </section>
  );
}
export function Users({ rows }: { rows: Row[] }) {
  const [message, setMessage] = useState("");
  const [pending, start] = useTransition();
  const router = useRouter();
  return (
    <section className="admin-card">
      <h2>Admin email access.</h2>
      <p>
        Only the owner can grant access. Added emails can sign in with Google
        and manage restaurant content and bookings. They cannot grant access to
        others.
      </p>
      <form
        className="admin-toolbar"
        onSubmit={(e) => {
          e.preventDefault();
          const email = String(new FormData(e.currentTarget).get("email"));
          start(async () => {
            const res = await grantAdminAccess(email);
            setMessage(res.message);
            router.refresh();
          });
        }}
      >
        <label>
          Google email address
          <input className="filter-input" name="email" type="email" required />
        </label>
        <button className="button" disabled={pending}>
          Grant admin access
        </button>
      </form>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Email / user</th>
              <th>Role</th>
              <th>Access</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>{String(r.email || r.user_id)}</td>
                <td>{String(r.role)}</td>
                <td>
                  {r.role === "admin" ? (
                    <button
                      className="text-link"
                      disabled={pending}
                      onClick={() => {
                        if (confirm("Revoke this email’s admin access?"))
                          start(async () => {
                            const res = await revokeAdminAccess(r.id);
                            setMessage(res.message);
                            router.refresh();
                          });
                      }}
                    >
                      Remove access
                    </button>
                  ) : (
                    "Owner"
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {message && (
        <p role="status" className="notice">
          {message}
        </p>
      )}
    </section>
  );
}
