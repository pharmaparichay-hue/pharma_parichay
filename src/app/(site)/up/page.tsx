import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, CheckCircle2, Globe, MapPin, QrCode, ShieldCheck, Smartphone } from "lucide-react";
import { BRAND, SITE_URL } from "@/lib/brand";
import { UP_DISTRICTS } from "@/lib/up-districts";
import { getLang } from "@/app/get-lang";
import { JsonLd } from "@/components/pp/json-ld";
import { CtaBand } from "@/components/pp/marketing";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const base = SITE_URL.replace(/\/$/, "");
  const title = "Medical Store Website & UP FSDA Stock Software across All 75 UP Districts · Pharma Parichay";
  const description =
    "Cheapest and easiest medical store website builder for all 75 districts, towns, and villages of Uttar Pradesh. Form 20/21 licence, pharmacist details, weekly stock & counter QR in 10 minutes.";
  return {
    title: { absolute: title },
    description,
    keywords:
      "medical store website Uttar Pradesh, UP FSDA weekly stock website, cheapest pharmacy website UP, all 75 districts medical store software",
    alternates: { canonical: `${base}/up` },
    openGraph: { title, description, url: `${base}/up`, siteName: BRAND.name, type: "website" },
  };
}

export default async function UpHubPage() {
  const lang = await getLang();
  const hi = lang === "hi";
  const base = SITE_URL.replace(/\/$/, "");

  const schema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Uttar Pradesh Medical Store Website Directory by District",
    url: `${base}/up`,
    description: "Medical store website & UP FSDA compliance software across all 75 districts of Uttar Pradesh.",
  };

  return (
    <div className="bg-[#f8fbff] bg-linear-to-b from-[#f8fbff] via-white to-white">
      <JsonLd data={schema} />

      <section className="border-b border-border/70 bg-linear-to-br from-[#f8fbff] via-[#eef6ff] to-[#e4f5eb] py-14 sm:py-16">
        <div className="container-pp max-w-5xl text-center">
          <span className="chip chip-green">
            <MapPin className="size-3.5" /> {hi ? "उत्तर प्रदेश · सभी 75 ज़िले व गाँव" : "Uttar Pradesh · All 75 Districts & Villages"}
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-ink sm:text-5xl">
            {hi
              ? "उत्तर प्रदेश के हर ज़िले और गाँव के मेडिकल स्टोर के लिए सबसे सस्ती और आसान वेबसाइट"
              : "Cheapest & Easiest Medical Store Website Across All 75 Districts of Uttar Pradesh"}
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base text-ink/75 sm:text-lg">
            {hi
              ? `सिर्फ ₹${BRAND.priceHalfYearly} (1 साल · सबडोमेन) / ₹${BRAND.priceYearly} (1 साल · कस्टम डोमेन) में Form 20/21 लाइसेंस, फार्मासिस्ट विवरण, साप्ताहिक स्टॉक और काउंटर QR कोड 10 मिनट में लाइव करें।`
              : `Launch your licensed medical store website in 10 minutes for just ₹${BRAND.priceHalfYearly.toLocaleString("en-IN")}/year (Subdomain) or ₹${BRAND.priceYearly.toLocaleString("en-IN")}/year (Custom Domain) — built for every city, tehsil, town, and village in UP.`}
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link href="/login" className="btn btn-lg btn-primary">
              {hi ? "अभी अपनी वेबसाइट बनाएं" : "Create Your Store Now"} <ArrowRight />
            </Link>
            <Link href="/plans" className="btn btn-lg btn-outline bg-white">
              {hi ? "प्लान और कीमत देखें" : "View Plans & Pricing"}
            </Link>
          </div>
        </div>
      </section>

      <section className="container-pp max-w-6xl py-12">
        <div className="grid gap-5 md:grid-cols-3">
          <div className="card-pp p-6">
            <span className="flex size-10 items-center justify-center rounded-xl bg-brand-soft text-brand">
              <CheckCircle2 className="size-5" />
            </span>
            <h2 className="mt-4 text-lg font-bold text-ink">
              {hi ? `सबसे किफ़ायती (₹${BRAND.priceHalfYearly} से शुरू)` : `Cheapest in UP (From ₹${BRAND.priceHalfYearly.toLocaleString("en-IN")})`}
            </h2>
            <p className="mt-1.5 text-sm text-muted-foreground">
              {hi
                ? "अलग से डोमेन, सर्वर या डेवलपर का कोई खर्च नहीं। 1 साल तकनीकी सहायता (केवल WhatsApp) और ट्रेनिंग शामिल।"
                : "No separate server, SSL, or developer cost. Includes 1 year technical support (WhatsApp only) & onboarding training."}
            </p>
          </div>
          <div className="card-pp p-6">
            <span className="flex size-10 items-center justify-center rounded-xl bg-[#e6f7ec] text-[#1e9e49]">
              <Smartphone className="size-5" />
            </span>
            <h2 className="mt-4 text-lg font-bold text-ink">
              {hi ? "10 मिनट में हिंदी व अंग्रेज़ी सेटअप" : "10-Minute Hindi + English Setup"}
            </h2>
            <p className="mt-1.5 text-sm text-muted-foreground">
              {hi
                ? "गाँव, कस्बे या शहर — किसी भी फ़ोन से 4,500+ दवाई सुझावों या Excel/CSV से स्टॉक अपडेट करें।"
                : "Manage your store from any mobile phone using 4,500+ pre-loaded Indian medicine suggestions or Excel/CSV."}
            </p>
          </div>
          <div className="card-pp p-6">
            <span className="flex size-10 items-center justify-center rounded-xl bg-brand-soft text-brand">
              <QrCode className="size-5" />
            </span>
            <h2 className="mt-4 text-lg font-bold text-ink">
              {hi ? "UP FSDA स्टॉक और काउंटर QR" : "UP FSDA Weekly Stock & Counter QR"}
            </h2>
            <p className="mt-1.5 text-sm text-muted-foreground">
              {hi
                ? "Form 20/21 लाइसेंस, फार्मासिस्ट फोटो, MRP/बिक्री मूल्य, और प्रिंट-रेडी A4 काउंटर QR पोस्टर।"
                : "Display Form 20/21 licence, registered pharmacist, Brand/Salt/MRP/Sale price, and printable counter QR."}
            </p>
          </div>
        </div>

        <div className="card-pp mt-10 p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-2 text-2xl font-extrabold text-ink">
                <Globe className="size-5 text-brand" />
                {hi ? "उत्तर प्रदेश के सभी 75 ज़िले चुनें" : "Select Any of the 75 Districts in Uttar Pradesh"}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {hi
                  ? "अपने ज़िले, तहसील और गाँव के मेडिकल स्टोर के लिए जानकारी देखने हेतु ज़िला चुनें:"
                  : "Explore dedicated medical store website & UP FSDA setup info for your district, tehsil, and village:"}
              </p>
            </div>
            <span className="chip chip-green"><ShieldCheck className="size-3.5" /> 75 / 75 UP Districts</span>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {UP_DISTRICTS.map((d) => (
              <Link
                key={d.slug}
                href={`/up/${d.slug}`}
                className="rounded-xl border border-border bg-white px-3 py-2.5 text-sm font-semibold text-ink transition hover:border-brand hover:bg-brand-soft/40 hover:text-brand-deep"
              >
                {hi ? d.nameHi : d.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <CtaBand lang={lang} />
    </div>
  );
}
