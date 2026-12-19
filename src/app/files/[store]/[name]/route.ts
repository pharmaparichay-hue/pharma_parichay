import { getDbAndEnsureSeed, getCollection } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { galleryFiles, readUpload } from "@/lib/uploads";

type Params = Promise<{ store: string; name: string }>;

/**
 * Serves uploaded files. The store logo, store photos and pharmacist photo are public (they appear on the
 * store website). Licence copies and certificates are private: only the store owner and admins.
 * New uploads live on Cloudinary (their URLs are used directly); this route only
 * serves pre-migration files that still live on local disk.
 */
export async function GET(_req: Request, { params }: { params: Params }) {
  const { store, name } = await params;
  const storeId = Number(store);
  if (!Number.isInteger(storeId) || storeId <= 0 || !name || /[\\/]|\.\./.test(name)) {
    return new Response("Not found", { status: 404 });
  }
  const file = `${storeId}/${name}`;
  await getDbAndEnsureSeed();
  const row = (await getCollection<any>("stores").findOne({ _id: storeId })) as {
    _id: number; owner_id: number | null; status: string; logo_file: string | null; pharmacist_photo: string | null;
    store_photo: string | null; gallery_json: string;
  } | null;
  if (!row) return new Response("Not found", { status: 404 });

  const isPublic = row.status === "live"
    && (file === row.logo_file || file === row.pharmacist_photo || file === row.store_photo || galleryFiles(row.gallery_json).includes(file));
  if (!isPublic) {
    const user = await getUser();
    if (!user || (user.role !== "admin" && user.id !== row.owner_id)) return new Response("Not found", { status: 404 });
  }

  const upload = readUpload(file);
  if (!upload) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(upload.data), {
    headers: {
      "Content-Type": upload.mime,
      "Cache-Control": isPublic ? "public, max-age=3600" : "private, no-store",
      "X-Content-Type-Options": "nosniff",
      "Content-Disposition": "inline",
    },
  });
}
