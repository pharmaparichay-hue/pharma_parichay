/** URL helpers for uploaded files. Safe to import anywhere (no server-only code). */

/** The store's gallery photos (Cloudinary URLs), newest last. */
export function galleryFiles(json: string | null | undefined): string[] {
  try {
    const list = JSON.parse(json ?? "[]") as unknown;
    return Array.isArray(list) ? list.filter((f): f is string => typeof f === "string") : [];
  } catch {
    return [];
  }
}

export function fileUrl(file: string | null | undefined): string | null {
  // file is now a full Cloudinary URL or legacy local path
  if (!file) return null;
  if (file.startsWith("http")) return file;
  return `/files/${file}`;
}
