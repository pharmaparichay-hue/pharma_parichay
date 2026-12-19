import fs from "node:fs";
import path from "node:path";
import dotenv from "dotenv";
import { v2 as cloudinary } from "cloudinary";

dotenv.config({ path: ".env.local" });

const UPLOAD_DIR = path.join(process.cwd(), "data", "uploads");

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

function uploadOne(file) {
  return new Promise((resolve, reject) => {
    const buf = fs.readFileSync(path.join(UPLOAD_DIR, file));
    const ext = path.extname(file).slice(1).toLowerCase();
    const isImage = ["jpg", "jpeg", "png", "webp"].includes(ext);
    const isPdf = ext === "pdf";
    cloudinary.uploader.upload_stream(
      {
        resource_type: isImage ? "image" : isPdf ? "raw" : "auto",
        public_id: `pharma/legacy/${path.basename(file)}`,
        overwrite: true,
      },
      (err, res) => (err ? reject(err) : resolve(res)),
    ).end(buf);
  });
}

function walk(dir, prefix = "") {
  const out = [];
  for (const entry of fs.readdirSync(dir)) {
    const full = path.join(dir, entry);
    const rel = prefix ? `${prefix}/${entry}` : entry;
    if (fs.statSync(full).isDirectory()) out.push(...walk(full, rel));
    else out.push(rel);
  }
  return out;
}

async function main() {
  const files = walk(UPLOAD_DIR);
  const results = [];
  for (const f of files) {
    try {
      const res = await uploadOne(f);
      results.push({ file: f, url: res.secure_url });
      console.log(`OK   ${f} -> ${res.secure_url}`);
    } catch (e) {
      results.push({ file: f, error: String(e && e.message ? e.message : e) });
      console.log(`FAIL ${f}: ${e && e.message ? e.message : e}`);
    }
  }
  console.log(`\nDone. ${results.length} files attempted.`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
