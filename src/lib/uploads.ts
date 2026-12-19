import "server-only";
import crypto from "node:crypto";
import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export type UploadKind = "image" | "document";

const TYPES: Record<string, { ext: string; mime: string; check: (b: Buffer) => boolean }> = {
  pdf: { ext: "pdf", mime: "application/pdf", check: (b) => b.subarray(0, 5).toString() === "%PDF-" },
  jpg: { ext: "jpg", mime: "image/jpeg", check: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  png: { ext: "png", mime: "image/png", check: (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) },
  webp: { ext: "webp", mime: "image/webp", check: (b) => b.subarray(0, 4).toString() === "RIFF" && b.subarray(8, 12).toString() === "WEBP" },
};

const ALLOWED: Record<UploadKind, string[]> = {
  image: ["jpg", "png", "webp"],
  document: ["pdf", "jpg", "png"],
};

export type SaveResult = { ok: true; file: string } | { ok: false; error: string };

/** Uploads a file to Cloudinary. Returns the public_id for storage in DB. */
export async function saveUpload(
  storeId: number, file: File, kind: UploadKind, label: string, maxMb: number, maxSide = 1200,
): Promise<SaveResult> {
  if (file.size > maxMb * 1024 * 1024) return { ok: false, error: `${label} is larger than ${maxMb} MB.` };
  const buf = Buffer.from(await file.arrayBuffer());
  const type = ALLOWED[kind].map((k) => TYPES[k]).find((t) => t.check(buf));
  if (!type) {
    return { ok: false, error: `${label} must be ${kind === "image" ? "a JPG, PNG or WebP image" : "a PDF, JPG or PNG file"}.` };
  }
  let inputBuffer = buf;
  let uploadType: "auto" | "image" | "raw" = type.ext === "pdf" ? "raw" : "auto";
  if (kind === "image") {
    uploadType = "image";
    try {
      const { default: sharp } = await import("sharp");
      inputBuffer = await sharp(buf, { failOn: "error" })
        .rotate()
        .resize({ width: maxSide, height: maxSide, fit: "inside", withoutEnlargement: true })
        .webp({ quality: 80 })
        .toBuffer();
    } catch (err) {
      // On hosts with older GLIBC where sharp's native binary cannot load, fall back to
      // uploading the validated image buffer directly; Cloudinary strips EXIF & optimizes it.
      const msg = err instanceof Error ? err.message : "";
      if (!/glibc|libvips|cannot open shared object|module/i.test(msg)) {
        return { ok: false, error: `${label} could not be opened. Please choose another photo.` };
      }
    }
  }
  const extSuffix = uploadType === "raw" ? `.${type.ext}` : "";
  const publicId = `pharma/store-${storeId}/${crypto.randomBytes(10).toString("hex")}${extSuffix}`;
  try {
    const result = await new Promise<any>((resolve, reject) => {
      cloudinary.uploader.upload_stream(
        { resource_type: uploadType, public_id: publicId, overwrite: true },
        (err, res) => err ? reject(err) : resolve(res)
      ).end(inputBuffer);
    });
    // Store the full secure_url so we don't depend on domain config
    return { ok: true, file: result.secure_url };
  } catch {
    return { ok: false, error: "Upload failed. Please try again." };
  }
}

import fs from "node:fs";
import path from "node:path";

const UPLOAD_DIR = process.cwd() + "/data/uploads";

/**
 * Reads a legacy local upload (from before Cloudinary) off disk. Returns null
 * when the file is not a known local path or is missing — Cloudinary URLs are
 * not local files, they are served directly from the CDN.
 */
export function readUpload(relPath: string | null | undefined): { data: Buffer; mime: string } | null {
  if (!relPath || relPath.includes("://")) return null;
  const safe = relPath.replace(/^\/+/, "");
  const full = path.join(UPLOAD_DIR, safe);
  if (!full.startsWith(UPLOAD_DIR + path.sep)) return null;
  if (!fs.existsSync(full)) return null;
  const ext = path.extname(full).slice(1).toLowerCase();
  const mimeMap: Record<string, string> = { pdf: "application/pdf", jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp" };
  return { data: fs.readFileSync(full), mime: mimeMap[ext] || "application/octet-stream" };
}

export function deleteUpload(url: string | null | undefined) {
  if (!url || !url.includes("cloudinary.com")) return;
  try {
    const isRaw = url.includes("/raw/upload/");
    const tail = url.split("/upload/")[1]?.split("/").slice(1).join("/");
    const publicId = isRaw ? tail : tail?.split(".")[0];
    if (publicId) cloudinary.uploader.destroy(publicId, { resource_type: isRaw ? "raw" : "image" }).catch(() => {});
  } catch {
    // best-effort cleanup
  }
}

export { fileUrl, galleryFiles } from "./files";
