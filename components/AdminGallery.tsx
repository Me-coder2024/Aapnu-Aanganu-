"use client";
import Image from "next/image";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { GalleryImage } from "@/types/content";
import { saveRecord, deleteRecord } from "@/app/admin/actions";
export function AdminGallery({ images }: { images: GalleryImage[] }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [pending, start] = useTransition();
  const [selected, setSelected] = useState<string[]>([]);
  const [category, setCategory] = useState("food");
  const [editing, setEditing] = useState<GalleryImage | null>(null);
  const [dragged, setDragged] = useState<string | null>(null);
  async function upload(files: FileList | File[]) {
    setBusy(true);
    let saved = 0;
    try {
      for (const file of Array.from(files)) {
        if (
          !["image/jpeg", "image/png", "image/webp", "image/avif"].includes(
            file.type,
          ) ||
          file.size > 10 * 1024 * 1024
        )
          throw new Error(
            `${file.name}: use JPG, PNG, WebP or AVIF under 10 MB.`,
          );
        const response = await fetch("/api/cloudinary/sign", {
          method: "POST",
        });
        if (!response.ok) throw new Error("Upload authorization failed");
        const signed = await response.json();
        const form = new FormData();
        form.set("file", file);
        form.set("api_key", signed.apiKey);
        form.set("timestamp", String(signed.timestamp));
        form.set("signature", signed.signature);
        form.set("public_id", signed.public_id);
        const result = await fetch(
          `https://api.cloudinary.com/v1_1/${signed.cloudName}/image/upload`,
          { method: "POST", body: form },
        );
        const data = await result.json();
        if (!result.ok) throw new Error("Cloudinary upload failed");
        const res = await saveRecord("gallery_images", null, {
          cloudinary_public_id: data.public_id,
          url: data.secure_url,
          width: data.width,
          height: data.height,
          alt_en: file.name.replace(/\.[^.]+$/, "").replaceAll("-", " "),
          alt_gu: "",
          category,
          sort_order: images.length + saved,
          is_published: false,
          is_featured: false,
        });
        if (!res.ok) throw new Error(res.message);
        saved++;
      }
      setMessage(
        `${saved} photos uploaded as drafts. Add alt text and publish when ready.`,
      );
    } catch (e) {
      setMessage(
        `${saved} uploaded. ${e instanceof Error ? e.message : "Upload failed."}`,
      );
    } finally {
      setBusy(false);
      router.refresh();
    }
  }
  async function update(image: GalleryImage, patch: Partial<GalleryImage>) {
    return saveRecord("gallery_images", image.id, { ...image, ...patch });
  }
  return (
    <>
      <div
        className="upload-drop"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          if (!busy) void upload(e.dataTransfer.files);
        }}
      >
        <h2 className="text-3xl">A fresh look at the courtyard.</h2>
        <p>
          Drop photos here or choose files. Up to 10 MB each. New uploads stay
          unpublished until you’re ready.
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <label>
            Upload category
            <select
              className="filter-input"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {["food", "space", "farm", "events", "hero"].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label className="button">
            {busy ? "Uploading…" : "Choose photos +"}
            <input
              className="sr-only"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              multiple
              disabled={busy}
              onChange={(e) => {
                if (e.target.files) void upload(e.target.files);
                e.target.value = "";
              }}
            />
          </label>
        </div>
      </div>
      <div className="admin-toolbar">
        <span>{selected.length} selected</span>
        {[true, false].map((value) => (
          <button
            className="button"
            disabled={pending || !selected.length}
            key={String(value)}
            onClick={() =>
              start(async () => {
                const results = await Promise.all(
                  images
                    .filter((i) => selected.includes(i.id))
                    .map((i) => update(i, { is_published: value })),
                );
                setMessage(
                  results.every((r) => r.ok)
                    ? "Visibility updated."
                    : "Some updates failed. Please retry.",
                );
                setSelected([]);
                router.refresh();
              })
            }
          >
            {value ? "Publish selected" : "Unpublish selected"}
          </button>
        ))}
      </div>
      <div className="admin-gallery">
        {images.map((item, index) => (
          <article
            key={item.id}
            className="admin-card"
            draggable
            onDragStart={() => setDragged(item.id)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              if (!dragged || dragged === item.id) return;
              const order = [...images];
              const from = order.findIndex((x) => x.id === dragged);
              const [moved] = order.splice(from, 1);
              order.splice(index, 0, moved);
              start(async () => {
                const results = await Promise.all(
                  order.map((image, i) => update(image, { sort_order: i })),
                );
                setMessage(
                  results.every((r) => r.ok)
                    ? "Photo order saved."
                    : "Could not save every position.",
                );
                router.refresh();
              });
              setDragged(null);
            }}
          >
            <label className="flex gap-2 mb-3">
              <input
                type="checkbox"
                checked={selected.includes(item.id)}
                onChange={(e) =>
                  setSelected(
                    e.target.checked
                      ? [...selected, item.id]
                      : selected.filter((x) => x !== item.id),
                  )
                }
              />{" "}
              {item.category} · {item.is_published ? "Published" : "Draft"}
            </label>
            <Image src={item.url} width={400} height={240} alt={item.alt_en} />
            <p>{item.alt_en}</p>
            <div className="flex flex-wrap gap-3">
              <button className="text-link" onClick={() => setEditing(item)}>
                Edit
              </button>
              <button
                className="text-link"
                disabled={pending}
                onClick={() =>
                  start(async () => {
                    const res = await update(item, {
                      is_featured: !item.is_featured,
                    });
                    setMessage(res.message);
                    router.refresh();
                  })
                }
              >
                {item.is_featured ? "★ Featured" : "☆ Feature"}
              </button>
              <button
                className="text-link"
                disabled={pending}
                onClick={() => {
                  if (
                    confirm(
                      "Delete this photo from the gallery and Cloudinary?",
                    )
                  )
                    start(async () => {
                      const res = await deleteRecord("gallery_images", item.id);
                      setMessage(res.message);
                      router.refresh();
                    });
                }}
              >
                Delete
              </button>
              <button
                className="text-link"
                disabled={pending || index === 0}
                aria-label={`Move ${item.alt_en} earlier`}
                onClick={() =>
                  start(async () => {
                    await update(item, { sort_order: index - 1 });
                    await update(images[index - 1], { sort_order: index });
                    router.refresh();
                  })
                }
              >
                ↑ Move earlier
              </button>
            </div>
          </article>
        ))}
      </div>
      {editing && (
        <div className="admin-card">
          <h2>Edit photo</h2>
          <form
            className="admin-form"
            onSubmit={(e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              start(async () => {
                const res = await update(editing, {
                  alt_en: String(fd.get("alt_en")),
                  alt_gu: String(fd.get("alt_gu")),
                  category: String(fd.get("category")),
                  is_published: fd.get("is_published") === "on",
                  sort_order: Number(fd.get("sort_order")),
                });
                setMessage(res.message);
                if (res.ok) {
                  setEditing(null);
                  router.refresh();
                }
              });
            }}
          >
            <label>
              Alt text · English
              <input name="alt_en" defaultValue={editing.alt_en} required />
            </label>
            <label>
              Alt text · ગુજરાતી
              <input name="alt_gu" defaultValue={editing.alt_gu} />
            </label>
            <label>
              Category
              <select name="category" defaultValue={editing.category}>
                {["food", "space", "farm", "events", "hero"].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <label>
              Display order
              <input
                type="number"
                name="sort_order"
                min={0}
                defaultValue={editing.sort_order}
              />
            </label>
            <label>
              <input
                type="checkbox"
                name="is_published"
                defaultChecked={editing.is_published}
              />{" "}
              Published
            </label>
            <p className="full text-xs break-all">
              For menu images, use this public ID:{" "}
              {editing.cloudinary_public_id}
            </p>
            <button className="button" disabled={pending}>
              Save photo
            </button>
            <button
              className="button"
              type="button"
              onClick={() => setEditing(null)}
            >
              Cancel
            </button>
          </form>
        </div>
      )}
      {message && (
        <button className="toast" onClick={() => setMessage("")}>
          {message} ×
        </button>
      )}
    </>
  );
}
