import "server-only";
import type { Db } from "mongodb";
import { nextId } from "./mongodb";
import { extractMedicineFields } from "./default-medicines";

// A small set of realistic demo stores + their weekly stock, inserted the first
// time the database is opened so the directory, search and store pages have
// something to show. Everything is stored as real documents in MongoDB.

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

const MEDICINES: Array<{ medicine: string; generic: string; manufacturer: string; mrp: number }> = [
  { medicine: "Paracetamol 650 mg Tablet", generic: "Paracetamol", manufacturer: "Cipla", mrp: 30.5 },
  { medicine: "Azithromycin 500 mg Tablet", generic: "Azithromycin", manufacturer: "Sun Pharma", mrp: 119.5 },
  { medicine: "Pantoprazole 40 mg Tablet", generic: "Pantoprazole", manufacturer: "Alkem", mrp: 155 },
  { medicine: "Cetirizine 10 mg Tablet", generic: "Cetirizine", manufacturer: "Mankind", mrp: 22 },
  { medicine: "Metformin 500 mg Tablet", generic: "Metformin", manufacturer: "Dr. Reddy's", mrp: 38 },
  { medicine: "Amlodipine 5 mg Tablet", generic: "Amlodipine", manufacturer: "Zydus", mrp: 45 },
  { medicine: "Amoxicillin 500 mg Capsule", generic: "Amoxicillin", manufacturer: "Glenmark", mrp: 98 },
  { medicine: "ORS Powder 21 g Sachet", generic: "Oral rehydration salts", manufacturer: "Fresenius", mrp: 21 },
  { medicine: "Ibuprofen 400 mg Tablet", generic: "Ibuprofen", manufacturer: "Cipla", mrp: 18.4 },
  { medicine: "Vitamin D3 60000 IU Capsule", generic: "Cholecalciferol", manufacturer: "Torrent", mrp: 140 },
  { medicine: "Telmisartan 40 mg Tablet", generic: "Telmisartan", manufacturer: "Sun Pharma", mrp: 92 },
  { medicine: "Atorvastatin 10 mg Tablet", generic: "Atorvastatin", manufacturer: "Zydus", mrp: 110 },
  { medicine: "Montelukast 10 mg Tablet", generic: "Montelukast", manufacturer: "Mankind", mrp: 165 },
  { medicine: "Omeprazole 20 mg Capsule", generic: "Omeprazole", manufacturer: "Dr. Reddy's", mrp: 58 },
  { medicine: "Cough Syrup 100 ml", generic: "Dextromethorphan", manufacturer: "Cipla", mrp: 115 },
  { medicine: "Iron + Folic Acid Tablet", generic: "Ferrous sulphate + folic acid", manufacturer: "Meditron", mrp: 35 },
  { medicine: "Calcium + Vitamin D3 Tablet", generic: "Calcium carbonate", manufacturer: "Torrent", mrp: 120 },
  { medicine: "Glimepiride 1 mg Tablet", generic: "Glimepiride", manufacturer: "Zydus", mrp: 76 },
  { medicine: "Diclofenac Gel 30 g", generic: "Diclofenac", manufacturer: "Sun Pharma", mrp: 95 },
  { medicine: "Insulin Glargine 100 IU/ml Pen", generic: "Insulin glargine", manufacturer: "Lilly", mrp: 690 },
];

const STORES = [
  { name: "Sanjeevani Medical Hall", district: "Lucknow", pincode: "226001", type: "Retail Medical Store", area: "Shop 7, Ganga Market, Hazratganj", h24: 0, state: "Uttar Pradesh" },
  { name: "Arogya Pharmacy", district: "Varanasi", pincode: "221010", type: "Retail Medical Store", area: "B-12, Sigra Main Road", h24: 1, state: "Uttar Pradesh" },
  { name: "Shubham Medicos", district: "Kanpur Nagar", pincode: "208001", type: "Retail Medical Store", area: "88, Mall Road", h24: 0, state: "Uttar Pradesh" },
  { name: "City Care Hospital Pharmacy", district: "Bareilly", pincode: "243001", type: "Hospital / In-patient Pharmacy", area: "City Care Hospital, Civil Lines", h24: 1, state: "Uttar Pradesh" },
  { name: "Jeevan Rekha Chemist", district: "Prayagraj", pincode: "211001", type: "Retail Medical Store", area: "21, Katra Bazaar", h24: 0, state: "Uttar Pradesh" },
  { name: "Lifeline Medical Store", district: "Agra", pincode: "282001", type: "Retail Medical Store", area: "Near Raja Ki Mandi Chauraha", h24: 0, state: "Uttar Pradesh" },
  { name: "Shree Balaji Pharma Distributors", district: "Gorakhpur", pincode: "273001", type: "Wholesale Pharmacy", area: "Pandeyhata Market, 1st Floor", h24: 0, state: "Uttar Pradesh" },
  { name: "Swasthya Plus Pharmacy", district: "Lucknow", pincode: "226010", type: "Pharmacy Chain", area: "Sector 12, Gomti Nagar", h24: 1, state: "Uttar Pradesh" },
  { name: "Maa Durga Medical", district: "Jaunpur", pincode: "222002", type: "Retail Medical Store", area: "Olandganj Chauraha", h24: 0, state: "Uttar Pradesh" },
  { name: "Seva Sadan Hospital Pharmacy", district: "Meerut", pincode: "250001", type: "Hospital / In-patient Pharmacy", area: "Seva Sadan Hospital, Garh Road", h24: 1, state: "Uttar Pradesh" },
  { name: "Gupta Drug House", district: "Varanasi", pincode: "221001", type: "Retail Medical Store", area: "Godowlia Crossing", h24: 0, state: "Uttar Pradesh" },
  { name: "Raksha Medicos", district: "Shahjahanpur", pincode: "242001", type: "Retail Medical Store", area: "Sadar Bazaar", h24: 0, state: "Uttar Pradesh" },
  { name: "Nirogi Bhava Pharmacy", district: "Patna", pincode: "800001", type: "Retail Medical Store", area: "Boring Road", h24: 0, state: "Bihar" },
  { name: "Healwell Chemists", district: "Gurugram", pincode: "122001", type: "Pharmacy Chain", area: "Sector 14 Market", h24: 1, state: "Haryana" },
];

const PHARMACISTS = ["Anita Verma", "Rohit Srivastava", "Saba Khan", "Vikas Yadav", "Pooja Mishra", "Imran Ali", "Neha Gupta"];
const HOLDERS = ["Ramesh Chandra", "Sunita Devi", "Mohd. Arif", "Deepak Agarwal", "Kavita Singh", "Alok Tiwari", "Farah Naaz"];

function rand(seed: number) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

export async function seedDatabase(db: Db, force = false) {
  const storesCol = db.collection("stores");
  if (!force && (await storesCol.countDocuments()) > 0) return;
  if (force && (await storesCol.countDocuments({ owner_id: null })) > 0) return;
  const pubsCol = db.collection("stock_publications");
  const itemsCol = db.collection("stock_items");

  const iso = (d: Date) => d.toISOString();
  const inDays = (n: number) => iso(new Date(Date.now() + n * 24 * 60 * 60 * 1000));

  for (let i = 0; i < STORES.length; i++) {
    const s = STORES[i];
    const r = rand(i + 7);
    const code = s.state === "Uttar Pradesh" ? "UP" : s.state === "Bihar" ? "BR" : "HR";
    const licYear = 2023 + (i % 3);
    const licNo = `${code}/${i % 3 === 0 ? "20" : "21"}/${licYear}/${10400 + i}`;

    const storeId = await nextId("stores");
    const storeDoc: any = {
      _id: storeId,
      owner_id: null,
      slug: slugify(s.name),
      name: s.name,
      type: s.type,
      phone: `98${String(10000000 + i * 734521).slice(0, 8)}`,
      whatsapp: null,
      address: s.area,
      district: s.district,
      state: s.state,
      pincode: s.pincode,
      licence_20: i % 3 === 0 ? licNo : null,
      licence_21: i % 3 !== 0 ? licNo : null,
      licence_holder: HOLDERS[i % HOLDERS.length],
      licence_valid_until: `${2028 + (i % 3)}-${String((i % 9) + 1).padStart(2, "0")}-15`,
      licence_verified: i % 5 === 3 ? 0 : 1,
      pharmacist_name: PHARMACISTS[i % PHARMACISTS.length],
      pharmacist_qualification: i % 3 === 0 ? "B.Pharm" : "D.Pharm",
      pharmacist_reg_no: `${code}/${2015 + (i % 8)}/${30200 + i * 17}`,
      pharmacist_council: `${s.state} State Pharmacy Council`,
      open_time: "08:30",
      close_time: "22:00",
      sunday_open: "09:00",
      sunday_close: "14:00",
      open_24h: s.h24,
      is_sample: 0,
      trial_ends_at: null,
      plan_expires_at: inDays(365),
      created_at: iso(new Date(Date.now() - (i + 3) * 24 * 60 * 60 * 1000)),
      status: "live",
      owner_name: HOLDERS[i % HOLDERS.length],
      owner_mobile: `98${String(10000000 + i * 734521).slice(0, 8)}`,
      firm_name: null,
      gstin: null,
      emergency_phone: null,
      latitude: null,
      longitude: null,
      hours_json: null,
      logo_file: null,
      theme_color: null,
      show_selling_price: 1,
      pharmacist_photo: null,
      pharmacist_cert: null,
      pharmacist_valid_until: null,
      steps_done: "business,licence,pharmacist,location,branding,website,publish",
      terms_accepted_at: iso(new Date(Date.now() - (i + 3) * 24 * 60 * 60 * 1000)),
      published_at: iso(new Date(Date.now() - (i + 3) * 24 * 60 * 60 * 1000)),
      column_map: null,
      store_photo: null,
      gallery_json: "[]",
    };
    await storesCol.insertOne(storeDoc);

    // One weekly publication; most are fresh, a few are overdue.
    const daysAgo = i % 6 === 5 ? 12 : Math.floor(r() * 5);
    const picks = MEDICINES.filter(() => r() > 0.3);
    const pubId = await nextId("stock_publications");
    const pubDoc: any = {
      _id: pubId,
      store_id: storeId,
      published_at: iso(new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000)),
      item_count: picks.length,
    };
    await pubsCol.insertOne(pubDoc);

    for (let j = 0; j < picks.length; j++) {
      const m = picks[j];
      const meta = extractMedicineFields(m.medicine, m.mrp, i * 31 + j);
      const itemId = await nextId("stock_items");
      const itemDoc: any = {
        _id: itemId,
        publication_id: pubId,
        store_id: storeId,
        medicine: m.medicine,
        generic_name: m.generic,
        manufacturer: m.manufacturer,
        form: meta.form,
        strength: meta.strength,
        pack: meta.pack,
        batch: meta.batch,
        expiry: meta.expiry,
        mrp: m.mrp,
        ptr: meta.ptr,
        price: meta.price,
        quantity: meta.quantity,
      };
      await itemsCol.insertOne(itemDoc);
    }
  }
}
