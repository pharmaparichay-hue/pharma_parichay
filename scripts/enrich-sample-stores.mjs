import { MongoClient } from "mongodb";

const FORM_PATTERNS = [
  [/\bTablet/i, "Tablet"],
  [/\bCapsule/i, "Capsule"],
  [/\bSyrup/i, "Syrup"],
  [/\bSuspension/i, "Suspension"],
  [/\bInjection/i, "Injection"],
  [/\bDrops?/i, "Drops"],
  [/\bCream/i, "Cream"],
  [/\bOintment/i, "Ointment"],
  [/\bGel\b/i, "Gel"],
  [/\bPowder|Sachet|ORS\b/i, "Powder"],
  [/\bInhaler|Rotacap/i, "Inhaler"],
  [/\bRespules?/i, "Respules"],
  [/\bSolution/i, "Solution"],
  [/\bLotion/i, "Lotion"],
  [/\bSpray/i, "Spray"],
  [/\bPen\b/i, "Pen"],
];

function extract(medicine, mrp) {
  let form = "Tablet";
  for (const [re, label] of FORM_PATTERNS) {
    if (re.test(medicine)) {
      form = label;
      break;
    }
  }

  const unitMatch = medicine.match(/\b(\d+(?:\.\d+)?(?:\/\d+(?:\.\d+)?)?)\s*(mg\/ml|mcg|mg|IU|ml|g|%)\b/i);
  const slashMatch = medicine.match(/\b(\d+(?:\.\d+)?\/\d+(?:\.\d+)?)\b/);
  const bareMatch = medicine.match(/\b(60K|625|500|650|400|250|150|100|80|50|40|25|20|10|5)\b/);

  let strength = "Standard";
  if (unitMatch) {
    const unit = unitMatch[2] === "%" ? "%" : ` ${unitMatch[2]}`;
    strength = `${unitMatch[1]}${unit}`;
  } else if (slashMatch) {
    strength = `${slashMatch[1]} mg`;
  } else if (bareMatch) {
    strength = bareMatch[1].toUpperCase() === "60K" ? "60000 IU" : `${bareMatch[1]} mg`;
  }

  const cm = medicine.match(/\((\d+)s\)/i);
  const vm = medicine.match(/\b(\d+(?:\.\d+)?\s*(?:ml|g))\b/i);
  let pack = "10 Tablets";
  if (cm) pack = `${cm[1]} ${form === "Capsule" ? "Capsules" : "Tablets"}`;
  else if (
    vm &&
    ["Syrup", "Suspension", "Drops", "Cream", "Ointment", "Gel", "Powder", "Solution", "Lotion", "Spray", "Injection"].includes(form)
  ) {
    const suffix = ["Syrup", "Suspension", "Drops", "Solution", "Spray"].includes(form)
      ? "Bottle"
      : form === "Injection"
        ? "Vial"
        : "Pack";
    pack = `${vm[1].replace(/\s+/g, " ")} ${suffix}`;
  } else if (form === "Capsule") pack = "10 Capsules";
  else if (form === "Injection") pack = "1 Vial";
  else if (form === "Inhaler") pack = "1 Inhaler";
  else if (form === "Respules") pack = "5 Respules";
  else if (form === "Pen") pack = "1 Pen";

  const ptr = Math.round((mrp || 50) * 0.72 * 100) / 100;
  return { form, strength, pack, ptr };
}

function toMMYY(exp) {
  if (!exp) return "08/27";
  const m = String(exp).match(/^20(\d{2})-(\d{2})$/);
  return m ? `${m[2]}/${m[1]}` : exp;
}

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error("MONGODB_URI is missing.");
  process.exit(1);
}

const client = new MongoClient(uri);
await client.connect();
const db = client.db();
const col = db.collection("stock_items");
const items = await col.find({ store_id: { $in: [1, 2, 3] } }).toArray();

let updated = 0;
for (const it of items) {
  const rawName = String(it.medicine || "");
  const meta = extract(rawName, it.mrp);
  const cleanedName = rawName.replace(/\s*\(\d+s\)/gi, "").replace(/\s{2,}/g, " ").trim();
  await col.updateOne(
    { _id: it._id },
    {
      $set: {
        medicine: cleanedName,
        form: it.form || meta.form,
        strength: /^\d+(?:\.\d+)?$/.test(String(it.strength || "")) ? `${it.strength} mg` : it.strength || meta.strength,
        pack: it.pack || meta.pack,
        ptr: it.ptr ?? meta.ptr,
        expiry: toMMYY(it.expiry),
      },
    },
  );
  updated++;
}

console.log(`Updated ${updated} stock_items for sample stores 1, 2, 3.`);
await client.close();
