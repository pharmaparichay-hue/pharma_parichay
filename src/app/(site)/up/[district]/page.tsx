import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowRight, CheckCircle2, Globe, MapPin, QrCode, ShieldCheck, Smartphone } from "lucide-react";
import { BRAND, SITE_URL } from "@/lib/brand";
import { findUpDistrict, UP_DISTRICTS } from "@/lib/up-districts";
import { getLang } from "@/app/get-lang";
import { pickLang } from "@/lib/i18n";
import { JsonLd } from "@/components/pp/json-ld";
import { CtaBand } from "@/components/pp/marketing";

export const dynamic = "force-dynamic";

type Params = Promise<{ district: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const d = findUpDistrict((await params).district);
  if (!d) return { title: "District not found" };
  const base = SITE_URL.replace(/\/$/, "");
  const canonical = `${base}/up/${d.slug}`;
  const title = `Medical Store Website & UP FSDA Stock Software in ${d.name}, UP · ${BRAND.name}`;
  const description = `Create your licensed medical store website in ${d.name} (cities, tehsils & villages) in 10 minutes. Cheapest UP FSDA compliance software from ₹${BRAND.priceHalfYearly}: Form 20/21 licence, pharmacist, weekly stock & counter QR.`;

  return {
    title: { absolute: title },
    description,
    keywords: [
      `medical store website in ${d.name}`,
      `pharmacy website ${d.name} UP`,
      `UP FSDA weekly stock ${d.name}`,
      `cheapest medical store software ${d.name}`,
      `chemist website ${d.name} Uttar Pradesh`,
    ].join(", "),
    alternates: { canonical },
    openGraph: { title, description, url: canonical, siteName: BRAND.name, type: "website" },
  };
}

export default async function UpDistrictPage({ params }: { params: Params }) {
  const d = findUpDistrict((await params).district);
  if (!d) notFound();

  const lang = await getLang();
  const hi = lang === "hi";
  const mr = lang === "mr";
  const label = hi || mr ? d.nameHi : d.name;
  const base = SITE_URL.replace(/\/$/, "");
  const canonical = `${base}/up/${d.slug}`;

  const faqs: Array<[string, string]> = mr
    ? [
        [
          `${d.nameHi} जिल्ह्यात किंवा गावात मेडिकल स्टोअर वेबसाइट किती खर्चात तयार होते?`,
          `${BRAND.name} वर ${d.nameHi} मधील सर्व शहरे, तालुके आणि गावांतील मेडिकल स्टोअर्ससाठी १-वर्षाचा सबडोमेन प्लॅन ₹${BRAND.priceHalfYearly} (+GST, ७-दिवस मोफत ट्रायल) आणि १-वर्षाचा कस्टम डोमेन प्लॅन ₹${BRAND.priceYearly} (+GST, ट्रायलशिवाय) उपलब्ध आहे — ज्यामध्ये SSL, QR पोस्टर आणि १ वर्ष WhatsApp सपोर्ट समाविष्ट आहे.`,
        ],
        [
          `गावातील किंवा लहान शहरातील मेडिकल स्टोअर्स संगणकाशिवाय हे वापरू शकतात का?`,
          `होय! तुम्ही तुमच्या साध्या Android मोबाईल फोनवरून १० मिनिटांत स्टोअर नोंदवू शकता आणि ४,५००+ औषध सूचना किंवा Excel/CSV द्वारे स्टॉक अपडेट करू शकता.`,
        ],
        [
          `हे UP FSDA च्या साप्ताहिक स्टॉक आणि परवाना नियमांनुसार आहे का?`,
          `होय, प्रत्येक स्टोअर पेजवर Form 20/21 औषध परवाना, नोंदणीकृत फार्मासिस्ट, ब्रँड/सॉल्ट नाव, कंपनी, बॅच, एक्सपायरी, MRP, विक्री दर आणि Last Updated तारीख स्पष्ट दिसते.`,
        ],
        [
          `वेबसाइट तयार झाल्यावर ग्राहक ती कशी पाहतील?`,
          `तुम्हाला तुमची स्वतःची लिंक (${d.slug.replace(/[^a-z0-9]/g, "")}.pharmaparichay.com) आणि प्रिंट-रेडी काउंटर QR कोड मिळतो जो तुम्ही काउंटरवर, WhatsApp वर आणि Google Maps वर लावू शकता.`,
        ],
      ]
    : hi
    ? [
        [
          `${d.nameHi} ज़िले या गाँव में मेडिकल स्टोर की वेबसाइट कितने में बनती है?`,
          `${BRAND.name} पर ${d.nameHi} के सभी शहरों, तहसीलों और गाँवों के मेडिकल स्टोर के लिए 1 साल का सबडोमेन प्लान ₹${BRAND.priceHalfYearly} (+GST, 7-दिन मुफ़्त ट्रायल) और 1 साल का कस्टम डोमेन प्लान ₹${BRAND.priceYearly} (+GST, बिना ट्रायल) में उपलब्ध है — जिसमें SSL, QR पोस्टर और 1 साल WhatsApp सपोर्ट शामिल है।`,
        ],
        [
          `क्या गाँव या छोटे कस्बे के मेडिकल स्टोर बिना कंप्यूटर के इसे चला सकते हैं?`,
          `हाँ! आप अपने साधारण Android मोबाइल फ़ोन से ही 10 मिनट में स्टोर रजिस्टर कर सकते हैं और 4,500+ पहले से लोडेड दवाई सुझावों या Excel/CSV से स्टॉक अपडेट कर सकते हैं।`,
        ],
        [
          `क्या यह UP FSDA के साप्ताहिक स्टॉक और लाइसेंस नियमों के अनुसार है?`,
          `हाँ, हर स्टोर पेज पर Form 20/21 ड्रग लाइसेंस, पंजीकृत फार्मासिस्ट, ब्रांड/सॉल्ट नाम, कंपनी, बैच, एक्सपायरी, MRP, बिक्री मूल्य और Last Updated तारीख़ साफ़ दिखती है।`,
        ],
        [
          `वेबसाइट बनने के बाद कस्टमर इसे कैसे देखेंगे?`,
          `आपको अपना खुद का लिंक (${d.slug.replace(/[^a-z0-9]/g, "")}.pharmaparichay.com) और प्रिंट-रेडी काउंटर QR कोड मिलता है जिसे आप दुकान के काउंटर, WhatsApp और Google Maps पर लगा सकते हैं।`,
        ],
      ]
    : [
        [
          `How much does a medical store website cost in ${d.name}, Uttar Pradesh?`,
          `With ${BRAND.name}, pharmacies across ${d.name} city, tehsils, and villages can launch their complete website for ₹${BRAND.priceHalfYearly.toLocaleString("en-IN")}/year (+GST) on Subdomain (with 7-day free trial) or ₹${BRAND.priceYearly.toLocaleString("en-IN")}/year (+GST) on Custom Domain (no 7-day trial) — including SSL, counter QR poster, and 1 year WhatsApp technical support.`,
        ],
        [
          `Can a medical store in a ${d.name} village or town run it without a computer?`,
          `Yes! Everything works 100% from any smartphone in both Hindi and English. You can add medicines in seconds using 4,500+ pre-loaded Indian medicine suggestions or upload Excel/CSV from any billing software.`,
        ],
        [
          `Does it cover UP FSDA weekly stock and drug licence disclosure?`,
          `Yes. Every store webpage displays Form 20/21 drug licence details, registered pharmacist details, Brand Name, Generic/Salt, Manufacturer, Batch, Expiry, MRP, Selling Price, Quantity, and Last Updated timestamp.`,
        ],
        [
          `How long does it take to go live in ${d.name}?`,
          `About 10 minutes. Log in with Email OTP, complete the guided setup, activate your plan, and your store website + printable counter QR poster go live immediately.`,
        ],
      ];

  const schemas = [
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqs.map(([q, a]) => ({
        "@type": "Question",
        name: q,
        acceptedAnswer: { "@type": "Answer", text: a },
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: base },
        { "@type": "ListItem", position: 2, name: "Uttar Pradesh", item: `${base}/up` },
        { "@type": "ListItem", position: 3, name: d.name, item: canonical },
      ],
    },
  ];

  return (
    <div className="bg-[#f8fbff] bg-linear-to-b from-[#f8fbff] via-white to-white">
      <JsonLd data={schemas} />

      {/* Hero */}
      <section className="border-b border-border/70 bg-linear-to-br from-[#f8fbff] via-[#eef6ff] to-[#e4f5eb] py-14 sm:py-16">
        <div className="container-pp max-w-5xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="chip chip-green">
              <MapPin className="size-3.5" /> {pickLang(lang, {
                en: `Uttar Pradesh · ${d.name} District`,
                hi: `उत्तर प्रदेश · ${d.nameHi} ज़िला`,
                mr: `उत्तर प्रदेश · ${d.nameHi} जिल्हा`,
              })}
            </span>
            <span className="chip chip-grey">
              {pickLang(lang, {
                en: "Cities, Tehsils & All Villages",
                hi: "शहर, तहसील व सभी गाँव",
                mr: "शहरे, तालुके आणि सर्व गावे",
              })}
            </span>
          </div>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-ink sm:text-5xl">
            {pickLang(lang, {
              en: `Medical Store Website & UP FSDA Stock Software in ${d.name}`,
              hi: `${label} में मेडिकल स्टोर वेबसाइट व UP FSDA स्टॉक सॉफ्टवेयर`,
              mr: `${label} मध्ये मेडिकल स्टोअर वेबसाइट आणि UP FSDA स्टॉक सॉफ्टवेअर`,
            })}
          </h1>

          <p className="mt-4 max-w-3xl text-base leading-relaxed text-ink/75 sm:text-lg">
            {pickLang(lang, {
              en: `Launch your licensed medical store website in ${d.name} (cities, tehsils & villages) in 10 minutes — display Form 20/21 licence, registered pharmacist, weekly medicine stock & counter QR. Cheapest & easiest in UP: ₹${BRAND.priceHalfYearly.toLocaleString("en-IN")}/yr (Subdomain · 7-day trial) / ₹${BRAND.priceYearly.toLocaleString("en-IN")}/yr (Custom Domain).`,
              hi: `${label} ज़िले के हर शहर, कस्बे और गाँव के मेडिकल स्टोर के लिए सबसे सस्ता, आसान और भरोसेमंद ऑनलाइन परिचय — Form 20/21 लाइसेंस, फार्मासिस्ट विवरण, साप्ताहिक स्टॉक और काउंटर QR कोड सिर्फ 10 मिनट में लाइव करें।`,
              mr: `${label} जिल्ह्यातील प्रत्येक शहर, तालुका आणि गावातील मेडिकल स्टोअरसाठी सर्वात स्वस्त, सोपे आणि विश्वासार्ह ऑनलाइन परिचय — Form 20/21 परवाना, फार्मासिस्ट तपशील, साप्ताहिक स्टॉक आणि काउंटर QR कोड फक्त १० मिनिटांत लाइव्ह करा.`,
            })}
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/login" className="btn btn-lg btn-primary">
              {pickLang(lang, { en: "Create Your Store Now", hi: "अभी अपना स्टोर बनाएं", mr: "आत्ताच तुमचे स्टोअर तयार करा" })} <ArrowRight />
            </Link>
            <Link href="/plans" className="btn btn-lg btn-outline bg-white">
              {pickLang(lang, { en: "View Plans & Pricing", hi: "प्लान व कीमत देखें", mr: "प्लॅन आणि किमती पहा" })}
            </Link>
          </div>
        </div>
      </section>

      {/* 3 Highlight Feature Cards */}
      <section className="container-pp max-w-6xl py-12">
        <div className="grid gap-5 md:grid-cols-3">
          <div className="card-pp p-6">
            <span className="flex size-10 items-center justify-center rounded-xl bg-brand-soft text-brand">
              <CheckCircle2 className="size-5" />
            </span>
            <h2 className="mt-4 text-lg font-bold text-ink">
              {pickLang(lang, {
                en: `Cheapest in UP (₹${BRAND.priceHalfYearly.toLocaleString("en-IN")} / year)`,
                hi: `सबसे किफ़ायती (₹${BRAND.priceHalfYearly} / साल)`,
                mr: `सर्वात किफायतशीर (₹${BRAND.priceHalfYearly} / वर्ष)`,
              })}
            </h2>
            <p className="mt-1.5 text-sm text-muted-foreground">
              {pickLang(lang, {
                en: `1-Year Subdomain plan just ₹${BRAND.priceHalfYearly.toLocaleString("en-IN")} (+GST, 7-day trial) or Custom Domain ₹${BRAND.priceYearly.toLocaleString("en-IN")} (+GST) for ${d.name} pharmacies — zero developer fees, with 1 year WhatsApp tech support.`,
                hi: `${label} के स्टोर मालिकों के लिए 1 साल का सबडोमेन प्लान सिर्फ ₹${BRAND.priceHalfYearly} (+GST, 7-दिन ट्रायल) और कस्टम डोमेन ₹${BRAND.priceYearly} (+GST) — कोई छुपा हुआ सर्वर या डेवलपर चार्ज नहीं।`,
                mr: `${label} मधील स्टोअर मालकांसाठी १ वर्षाचा सबडोमेन प्लॅन फक्त ₹${BRAND.priceHalfYearly} (+GST, ७-दिवस ट्रायल) आणि कस्टम डोमेन ₹${BRAND.priceYearly} (+GST) — कोणतेही छुपे सर्व्हर किंवा डेव्हलपर शुल्क नाही.`,
              })}
            </p>
          </div>

          <div className="card-pp p-6">
            <span className="flex size-10 items-center justify-center rounded-xl bg-[#e6f7ec] text-[#1e9e49]">
              <Smartphone className="size-5" />
            </span>
            <h2 className="mt-4 text-lg font-bold text-ink">
              {pickLang(lang, { en: "10-Minute Hindi + English Setup", hi: "10 मिनट में मोबाइल से सेटअप", mr: "१० मिनिटांत मोबाईलवरून सेटअप" })}
            </h2>
            <p className="mt-1.5 text-sm text-muted-foreground">
              {pickLang(lang, {
                en: "Zero coding needed. Works smoothly on any phone in Hindi & English — ideal for both city shops and village medical stores.",
                hi: "बिना तकनीकी जानकारी के मोबाइल फ़ोन से पूरा सेटअप। हिंदी और अंग्रेज़ी दोनों भाषाओं में उपलब्ध।",
                mr: "तांत्रिक ज्ञानाशिवाय मोबाईल फोनवरून पूर्ण सेटअप. मराठी, हिंदी आणि इंग्रजीमध्ये उपलब्ध.",
              })}
            </p>
          </div>

          <div className="card-pp p-6">
            <span className="flex size-10 items-center justify-center rounded-xl bg-brand-soft text-brand">
              <QrCode className="size-5" />
            </span>
            <h2 className="mt-4 text-lg font-bold text-ink">
              {pickLang(lang, { en: "UP FSDA Weekly Stock & Counter QR", hi: "UP FSDA स्टॉक व काउंटर QR", mr: "UP FSDA साप्ताहिक स्टॉक व काउंटर QR" })}
            </h2>
            <p className="mt-1.5 text-sm text-muted-foreground">
              {pickLang(lang, {
                en: "4,500+ pre-loaded medicine suggestions, Excel/CSV upload, and instant A4/A5 counter QR poster for your shop.",
                hi: "4,500+ दवाइयों के सुझाव, Excel/CSV अपलोड, और प्रिंट-रेडी A4 काउंटर QR पोस्टर तुरंत पाएं।",
                mr: "४,५००+ औषध सूचना, Excel/CSV अपलोड आणि दुकानासाठी झटपट प्रिंट-रेडी A4/A5 काउंटर QR पोस्टर.",
              })}
            </p>
          </div>
        </div>

        {/* FAQs */}
        <div className="card-pp mt-10 p-6 sm:p-8">
          <h2 className="flex items-center gap-2 text-2xl font-extrabold text-ink">
            <ShieldCheck className="size-5 text-brand" />
            {pickLang(lang, {
              en: `Frequently Asked Questions for ${d.name} Medical Stores`,
              hi: `${label} मेडिकल स्टोर मालिकों के आम सवाल`,
              mr: `${label} मेडिकल स्टोअर मालकांचे नेहमी विचारले जाणारे प्रश्न`,
            })}
          </h2>
          <div className="mt-5 divide-y divide-border">
            {faqs.map(([q, a]) => (
              <details key={q} className="group py-4" open>
                <summary className="cursor-pointer list-none font-bold text-ink group-open:text-brand">
                  {q}
                </summary>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{a}</p>
              </details>
            ))}
          </div>
        </div>

        {/* Browse All 75 UP Districts */}
        <div className="card-pp mt-10 p-6 sm:p-8">
          <h2 className="flex items-center gap-2 text-xl font-extrabold text-ink">
            <Globe className="size-5 text-brand" />
            {pickLang(lang, {
              en: "Browse All 75 Districts of Uttar Pradesh",
              hi: "उत्तर प्रदेश के सभी 75 ज़िले देखें",
              mr: "उत्तर प्रदेशातील सर्व ७५ जिल्हे पहा",
            })}
          </h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {UP_DISTRICTS.map((item) => (
              <Link
                key={item.slug}
                href={`/up/${item.slug}`}
                className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                  item.slug === d.slug
                    ? "border-brand bg-brand text-white"
                    : "border-border bg-white text-ink/75 hover:border-brand hover:text-brand"
                }`}
              >
                {hi || mr ? item.nameHi : item.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <CtaBand lang={lang} />
    </div>
  );
}
