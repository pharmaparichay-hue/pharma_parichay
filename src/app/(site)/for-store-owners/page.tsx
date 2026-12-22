import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight, Bell, CalendarCheck, FileSpreadsheet, Globe, Inbox, QrCode, ShieldCheck, Store, X, Check,
} from "lucide-react";
import { BRAND } from "@/lib/brand";
import { getLang } from "@/app/get-lang";
import { pickLang } from "@/lib/i18n";
import { buildPageMetadata } from "@/lib/seo-metadata";
import { JsonLd } from "@/components/pp/json-ld";
import { CtaBand, SectionHeading, StepsStrip, TrustRow } from "@/components/pp/marketing";
import { HeroReelPhone } from "@/components/pp/hero-reel-phone";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("/for-store-owners");
}

export default async function ForStoreOwnersPage() {
  const lang = await getLang();
  const hi = lang === "hi";
  const mr = lang === "mr";

  const features = mr
    ? [
        { Icon: Globe, title: "तुमची स्वतःची स्टोअर वेबसाइट", text: "तुमचे नाव, पत्ता, वेळा, फोन आणि WhatsApp असलेले स्वच्छ पेज — प्रत्येक फोनवर उघडते." },
        { Icon: ShieldCheck, title: "परवाना आणि फार्मासिस्ट माहिती", text: "नियमानुसार Form 20/21 परवाना क्रमांक, वैधता आणि नोंदणीकृत फार्मासिस्ट तपशील." },
        { Icon: FileSpreadsheet, title: "एका अपलोडमध्ये स्टॉक अपडेट", text: "Marg, GoFrugal किंवा कोणत्याही बिलिंग सॉफ्टवेअरमधून Excel/CSV अपलोड करा. कॉलम आपोआप जुळतात." },
        { Icon: CalendarCheck, title: "साप्ताहिक तारखेसह नोंद", text: "प्रत्येक आठवड्याचा डेटा तारखेसह सेव्ह होतो, जेणेकरून कधी काय प्रकाशित केले ते दाखवता येते." },
        { Icon: QrCode, title: "काउंटर QR पोस्टर", text: "तुमच्या वेबसाइटच्या QR कोडसह प्रिंट-रेडी A4/A5 पोस्टर." },
        { Icon: Inbox, title: "तक्रार व सूचना इनबॉक्स", text: "रुग्णांच्या प्रतिक्रिया आणि तक्रारी सोशल मीडियाऐवजी थेट तुमच्या डॅशबोर्डवर येतात." },
        { Icon: Bell, title: "वेळेवर स्मरणपत्रे", text: "साप्ताहिक अपडेट कधी बाकी आहे आणि परवान्याची मुदत कधी जवळ आली आहे हे डॅशबोर्ड दाखवतो." },
      ]
    : hi
    ? [
        { Icon: Globe, title: "आपकी अपनी स्टोर वेबसाइट", text: "आपका नाम, पता, समय, फ़ोन और WhatsApp वाला साफ़ पेज — हर फ़ोन पर खुलता है।" },
        { Icon: ShieldCheck, title: "लाइसेंस व फार्मासिस्ट की जानकारी", text: "नियमानुसार Form 20/21 लाइसेंस नंबर, वैधता और पंजीकृत फार्मासिस्ट का विवरण।" },
        { Icon: FileSpreadsheet, title: "एक अपलोड में स्टॉक अपडेट", text: "Marg, GoFrugal या किसी भी बिलिंग सॉफ्टवेयर से Excel/CSV अपलोड करें। कॉलम अपने आप मैच होते हैं।" },
        { Icon: CalendarCheck, title: "साप्ताहिक तारीख़ वाला रिकॉर्ड", text: "हर सप्ताह का डेटा तारीख़ के साथ सेव होता है, ताकि आप दिखा सकें कि कब क्या पब्लिश हुआ।" },
        { Icon: QrCode, title: "काउंटर QR पोस्टर", text: "आपकी वेबसाइट के QR कोड वाला प्रिंट-रेडी हिंदी/अंग्रेज़ी A4 पोस्टर।" },
        { Icon: Inbox, title: "शिकायत व सुझाव इनबॉक्स", text: "मरीज़ों की प्रतिक्रिया और शिकायतें सोशल मीडिया के बजाय सीधे आपके डैशबोर्ड पर आती हैं।" },
        { Icon: Bell, title: "समय पर रिमाइंडर", text: "डैशबोर्ड बताता है कि साप्ताहिक अपडेट कब बाकी है और लाइसेंस की समाप्ति कब नज़दीक है।" },
      ]
    : [
        { Icon: Globe, title: "Your own store website", text: "A clean page with your name, address, timings, phone and WhatsApp, on every phone." },
        { Icon: ShieldCheck, title: "Licence & pharmacist shown", text: "Form 20/21 licence numbers, validity and your registered pharmacist, as required." },
        { Icon: FileSpreadsheet, title: "One-upload stock update", text: "Upload the Excel/CSV from Marg, GoFrugal or any billing software. We match the columns." },
        { Icon: CalendarCheck, title: "Weekly dated record", text: "Each week is saved with its date, so you can prove what you published and when." },
        { Icon: QrCode, title: "Counter QR poster", text: "A print-ready Hindi/English A4 poster with your website's QR code." },
        { Icon: Inbox, title: "Complaints inbox", text: "Patients' feedback and complaints come to your dashboard, not to social media." },
        { Icon: Bell, title: "Reminders", text: "Your dashboard shows when the weekly update is due and when your licence is close to expiry." },
      ];

  const faq: Array<[string, string]> = mr
    ? [
        ["मला तांत्रिक माहिती नाही. मी तरीही हे करू शकतो का?", "होय. प्रत्येक टप्पा एक सोपा फॉर्म आहे. जर तुम्ही फोनवर फॉर्म भरू शकता, तर तुमची वेबसाइटही बनवू शकता. आमची टीम WhatsApp वरही मदत करते."],
        ["कोणते बिलिंग सॉफ्टवेअर चालते?", "Excel किंवा CSV एक्सपोर्ट करणारे कोणतेही सॉफ्टवेअर: Marg, GoFrugal, RetailGraph, Tally इ. फक्त औषधाच्या नावाचा कॉलम हवा; बॅच, एक्सपायरी, MRP, किंमत आणि प्रमाण आपोआप येतात."],
        ["मला वेगळे डोमेन, सर्व्हर किंवा SSL खरेदी करावे लागेल का?", "नाही. तुमची वेबसाइट आमच्या पत्त्यावर कोणत्याही अतिरिक्त खर्चाशिवाय मिळते. तुमच्याकडे आधीपासून डोमेन असल्यास नंतर ते जोडू शकता."],
        ["स्टॉक किती वेळा अपडेट करावा?", "आठवड्यातून किमान एकदा. आठवडा संपण्यापूर्वी तुमचा डॅशबोर्ड तुम्हाला स्मरणपत्र दाखवतो."],
        ["७-दिवसांच्या मोफत ट्रायलनंतर काय होईल?", `तुम्ही ₹${BRAND.priceHalfYearly} + GST प्रति वर्ष (सबडोमेन) किंवा ₹${BRAND.priceYearly} + GST प्रति वर्ष (कस्टम डोमेन · ट्रायलशिवाय) भरून पुढे सुरू ठेवू शकता. न केल्यास पब्लिक पेज थांबते; तुमचा डेटा सुरक्षित राहतो.`],
        [`${BRAND.name} हे सरकारी पोर्टल आहे का?`, `नाही. ${BRAND.name} हे खाजगी सॉफ्टवेअर आहे जे दुकानांना औषध विभागाने मागितलेली माहिती प्रकाशित करण्यात मदत करते. नेहमी तुमच्या राज्याचे अधिकृत आदेश तपासा.`],
      ]
    : hi
    ? [
        ["मुझे तकनीकी जानकारी नहीं है। क्या मैं फिर भी बना सकता हूँ?", "हाँ। हर स्टेप एक आसान फ़ॉर्म है। अगर आप फ़ोन पर फ़ॉर्म भर सकते हैं, तो अपनी वेबसाइट भी बना सकते हैं। हमारी टीम WhatsApp पर भी मदद करती है।"],
        ["कौन-सा बिलिंग सॉफ्टवेयर काम करता है?", "कोई भी सॉफ्टवेयर जो Excel या CSV एक्सपोर्ट कर सके: Marg, GoFrugal, RetailGraph, Tally आदि। बस दवाई के नाम का कॉलम चाहिए; बैच, एक्सपायरी, MRP, कीमत और मात्रा अपने आप उठ जाते हैं।"],
        ["क्या मुझे अलग से डोमेन, सर्वर या SSL खरीदना होगा?", "नहीं। आपकी वेबसाइट हमारे पते पर बिना किसी अतिरिक्त खर्च के मिलती है। अगर आपके पास पहले से डोमेन है, तो बाद में उसे भी जोड़ सकते हैं।"],
        ["स्टॉक कितनी बार अपडेट करना चाहिए?", "कम से कम सप्ताह में एक बार। सप्ताह पूरा होने से पहले आपका डैशबोर्ड आपको रिमाइंडर दिखा देता है।"],
        ["मुफ़्त 7-दिन ट्रायल के बाद क्या होगा?", `आप ₹${BRAND.priceHalfYearly} + GST प्रति वर्ष (सबडोमेन) या ₹${BRAND.priceYearly} + GST प्रति वर्ष (कस्टम डोमेन · बिना ट्रायल) देकर जारी रख सकते हैं। अगर आप जारी नहीं रखते हैं, तो आपका पब्लिक पेज रुक जाता है; आपका डेटा सुरक्षित रहता है।`],
        [`क्या ${BRAND.name} कोई सरकारी पोर्टल है?`, `नहीं। ${BRAND.name} एक निजी सॉफ्टवेयर है जो दुकानों को औषधि विभाग द्वारा माँगी गई जानकारी प्रकाशित करने में मदद करता है। अपने राज्य के नवीनतम आधिकारिक आदेश हमेशा जाँचें।`],
      ]
    : [
        ["I am not technical. Can I still do it?", "Yes. Every step is a simple form. If you can fill a form on your phone, you can make your website. Our team can also help on WhatsApp."],
        ["Which billing software works?", "Any software that can export stock to Excel or CSV: Marg, GoFrugal, RetailGraph, Tally and others. You just need a column with the medicine name; batch, expiry, MRP, price and quantity are picked up when present."],
        ["Do I need to buy a domain, server or SSL?", "No. Your website comes on our address at no extra cost. If you already own a domain, we can connect it for you later."],
        ["How often should I update the stock?", "At least once a week. Your dashboard shows a reminder when the week is about to run out."],
        ["What happens after the 7-day free trial?", `You can continue for ₹${BRAND.priceHalfYearly} + GST a year (Subdomain) or ₹${BRAND.priceYearly} + GST a year (Custom Domain, no 7-day trial). If you do not continue, your public page is paused; your data stays safe with you.`],
        [`Is ${BRAND.name} a government portal?`, `No. ${BRAND.name} is private software that helps stores publish the details the drug department asks for. Always check the latest official order for your state.`],
      ];

  const selfItems = mr
    ? ["वेबसाइट डिझाइन आणि डेव्हलपमेंट", "सर्व्हर, डोमेन आणि SSL", "दर आठवड्याला स्टॉक अपडेट करणे", "नियमांनुसार बदल करणे", "बिघाड झाल्यास दुरुस्त करणे"]
    : hi
      ? ["वेबसाइट डिज़ाइन और डेवलपमेंट", "सर्वर, डोमेन और SSL", "हर सप्ताह स्टॉक अपडेट करना", "नियमों के अनुसार बदलाव करना", "खराबी आने पर ठीक कराना"]
      : ["Website design and development", "Server, domain and SSL", "Updating stock every week", "Keeping up with the rules", "Someone to fix it when it breaks"];

  const withItems = mr
    ? ["वेबसाइट डिझाइन आणि डेव्हलपमेंट", "सर्व्हर, डोमेन आणि SSL", "एका अपलोडमध्ये साप्ताहिक स्टॉक", "नियमांनुसार सर्व आवश्यक फील्ड", "१ वर्ष तांत्रिक सहाय्य (फक्त WhatsApp)"]
    : hi
      ? ["वेबसाइट डिज़ाइन और डेवलपमेंट", "सर्वर, डोमेन और SSL", "एक अपलोड में साप्ताहिक स्टॉक", "नियमानुसार सभी ज़रूरी फ़ील्ड", "1 साल तकनीकी सहायता (केवल WhatsApp)"]
      : ["Website design and development", "Server, domain and SSL", "One-upload weekly stock", "Disclosure fields kept up to date", "1 year technical support (WhatsApp only)"];

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map(([q, a]) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };

  return (
    <>
      <JsonLd data={faqSchema} />
      <section className="relative overflow-hidden border-b border-border/70 bg-[#f6faff] bg-linear-to-br from-[#f8fbff] via-[#eef6ff] to-[#dceeff]">
        {/* Flowing soft blue wave backdrop matching Home hero */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 520"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[85%] w-full"
        >
          <path
            d="M0,430 C280,500 540,390 820,250 C1080,120 1280,70 1440,30 L1440,520 L0,520 Z"
            fill="#d3e7fd"
            opacity="0.7"
          />
          <path
            d="M0,480 C340,515 620,440 940,320 C1180,230 1330,195 1440,175 L1440,520 L0,520 Z"
            fill="#c3defd"
            opacity="0.55"
          />
        </svg>

        {/* Subtle out-of-focus blue/white capsule in bottom-left */}
        <svg
          aria-hidden="true"
          viewBox="0 0 140 80"
          className="pointer-events-none absolute top-[58%] -left-6 hidden w-36 -rotate-[22deg] blur-[2px] opacity-85 lg:block"
        >
          <rect x="10" y="18" width="116" height="44" rx="22" fill="#ffffff" stroke="#b9d6f8" strokeWidth="2" />
          <path d="M32 18h36v44H32a22 22 0 0 1 0-44z" fill="#2b84ea" />
          <ellipse cx="44" cy="30" rx="14" ry="4" fill="#ffffff" opacity="0.45" />
        </svg>

        <div className="container-pp relative grid items-center gap-10 pt-10 pb-12 lg:grid-cols-[1.1fr_1fr] lg:pt-14 lg:pb-14">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#d6e4f7] bg-white/95 px-3.5 py-1.5 text-xs font-bold text-[#0b2351] shadow-xs backdrop-blur">
              <span className="flex size-4 items-center justify-center rounded-full bg-[#1e9e49] text-white">
                <Check className="size-2.5 stroke-[3]" />
              </span>
              {pickLang(lang, { en: "For store owners", hi: "दुकान मालिकों के लिए", mr: "स्टोअर मालकांसाठी" })}
            </span>

            <h1 className="mt-6 text-4xl leading-[1.06] font-extrabold tracking-[-0.025em] text-[#091c47] sm:text-5xl lg:text-[3.4rem]">
              {mr ? (
                <>
                  तुमचे स्टोअर ऑनलाइन
                  <br className="hidden sm:inline" /> आणि अपडेटेड
                  <br />
                  <span className="relative inline-block">
                    <span className="text-[#1772d4]">दर </span>
                    <span className="text-[#1e9e49]">आठवड्याला</span>
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 280 18"
                      className="pointer-events-none absolute -bottom-2.5 right-0 h-3.5 w-[72%]"
                    >
                      <path
                        d="M4,12 C85,3 195,2 276,8 C195,7 90,10 12,16 Z"
                        fill="#1e9e49"
                      />
                    </svg>
                  </span>
                </>
              ) : hi ? (
                <>
                  आपकी दुकान ऑनलाइन
                  <br className="hidden sm:inline" /> और अपडेटेड
                  <br />
                  <span className="relative inline-block">
                    <span className="text-[#1772d4]">हर </span>
                    <span className="text-[#1e9e49]">सप्ताह</span>
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 280 18"
                      className="pointer-events-none absolute -bottom-2.5 right-0 h-3.5 w-[72%]"
                    >
                      <path
                        d="M4,12 C85,3 195,2 276,8 C195,7 90,10 12,16 Z"
                        fill="#1e9e49"
                      />
                    </svg>
                  </span>
                </>
              ) : (
                <>
                  Your store online
                  <br className="hidden sm:inline" /> and up to date
                  <br />
                  <span className="relative inline-block">
                    <span className="text-[#1772d4]">every </span>
                    <span className="text-[#1e9e49]">week</span>
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 280 18"
                      className="pointer-events-none absolute -bottom-2.5 right-0 h-3.5 w-[72%]"
                    >
                      <path
                        d="M4,12 C85,3 195,2 276,8 C195,7 90,10 12,16 Z"
                        fill="#1e9e49"
                      />
                    </svg>
                  </span>
                </>
              )}
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#465a78] sm:text-[17px]">
              {pickLang(lang, {
                en: "Website, licence and pharmacist details, weekly stock and prices, QR poster and a listing patients find. You fill a form once; we do the rest.",
                hi: "वेबसाइट, लाइसेंस व फार्मासिस्ट की जानकारी, साप्ताहिक स्टॉक और कीमतें, QR पोस्टर और सर्च लिस्टिंग। आप बस एक बार फ़ॉर्म भरें; बाकी काम हम संभालेंगे।",
                mr: "वेबसाइट, परवाना व फार्मासिस्ट माहिती, साप्ताहिक स्टॉक आणि किमती, QR पोस्टर आणि सर्च लिस्टिंग. तुम्ही फक्त एकदा फॉर्म भरा; बाकी काम आम्ही सांभाळू.",
              })}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/login"
                className="btn btn-lg bg-[#0d3c91] bg-linear-to-r from-[#0d3c91] to-[#1772d4] text-white shadow-[0_12px_28px_-10px_rgba(13,60,145,0.65)] hover:brightness-105"
              >
                <Store /> {pickLang(lang, { en: "Register your store", hi: "अपनी दुकान पंजीकृत करें", mr: "तुमचे स्टोअर नोंदवा" })} <ArrowRight />
              </Link>
              <Link
                href="/s/sanjeevani-care-pharmacy"
                className="btn btn-lg border border-slate-200/90 bg-white/95 text-[#0b2351] shadow-xs hover:border-brand hover:bg-white"
              >
                {pickLang(lang, { en: "See a sample store", hi: "उदाहरण स्टोर देखें", mr: "नमुना स्टोअर पहा" })} <ArrowRight />
              </Link>
              <Link href="/help/store-setup" className="btn btn-lg text-[#0d3c91] hover:bg-white/70">
                {pickLang(lang, { en: "Read the setup guide", hi: "सेटअप गाइड पढ़ें", mr: "सेटअप मार्गदर्शक वाचा" })}
              </Link>
            </div>

            <div className="mt-8"><TrustRow lang={lang} /></div>
          </div>

          <div className="relative">
            <HeroReelPhone />
            <p
              aria-hidden="true"
              className="pointer-events-none mt-2 hidden text-right font-serif text-base font-bold italic tracking-tight text-[#0d3b7a]/85 lg:block"
            >
              Smart Pharmacy.
              <br />
              Healthier India.
            </p>
          </div>
        </div>
      </section>

      <section className="container-pp py-20">
        <SectionHeading
          center
          eyebrow={pickLang(lang, { en: "How to start", hi: "शुरुआत कैसे करें", mr: "सुरुवात कशी करावी" })}
          title={pickLang(lang, { en: "From login to live in about 10 minutes", hi: "लॉगिन से लाइव होने तक लगभग 10 मिनट", mr: "लॉगिनपासून लाइव्ह होईपर्यंत सुमारे १० मिनिटे" })}
        />
        <div className="mt-12"><StepsStrip lang={lang} /></div>
      </section>

      <section className="bg-mint py-20">
        <div className="container-pp">
          <SectionHeading
            eyebrow={pickLang(lang, { en: "What you get", hi: "आपको क्या मिलता है", mr: "तुम्हाला काय मिळते" })}
            title={pickLang(lang, { en: "Everything a medical store needs to stay compliant", hi: "नियमों के पालन के लिए मेडिकल स्टोर की हर ज़रूरत", mr: "नियमांचे पालन करण्यासाठी मेडिकल स्टोअरची प्रत्येक गरज" })}
          />
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <div key={f.title} className="card-pp p-6">
                <span className="flex size-11 items-center justify-center rounded-2xl bg-brand-soft text-brand"><f.Icon className="size-5" /></span>
                <h3 className="mt-4 text-lg font-bold">{f.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-pp py-20">
        <SectionHeading
          center
          eyebrow={pickLang(lang, { en: "Why it is worth it", hi: "यह क्यों फ़ायदेमंद है", mr: "हे का फायदेशीर आहे" })}
          title={pickLang(lang, {
            en: `A full website starting at ₹${Math.round(BRAND.priceHalfYearly / 12)} a month`,
            hi: `सिर्फ ₹${Math.round(BRAND.priceHalfYearly / 12)} प्रति माह से शुरू पूरी वेबसाइट`,
            mr: `फक्त ₹${Math.round(BRAND.priceHalfYearly / 12)} प्रति महिना पासून सुरू होणारी पूर्ण वेबसाइट`,
          })}
        />
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          <div className="card-pp p-7">
            <p className="text-sm font-bold text-muted-foreground">{pickLang(lang, { en: "Building and running it yourself", hi: "खुद बनवाने और चलाने का खर्च", mr: "स्वतः बनवण्याचा आणि चालवण्याचा खर्च" })}</p>
            <p className="mt-2 text-3xl font-extrabold">₹20,000 – ₹30,000<span className="text-base font-semibold text-muted-foreground"> {pickLang(lang, { en: "/ year", hi: "/ साल", mr: "/ वर्ष" })}</span></p>
            <ul className="mt-5 space-y-2.5 text-sm">
              {selfItems.map((x) => (
                <li key={x} className="flex gap-2"><X className="size-4 shrink-0 text-red-500" /> {x}: {pickLang(lang, { en: "you pay and manage it", hi: "आप खुद खर्च और मैनेज करें", mr: "तुम्ही स्वतः खर्च आणि व्यवस्थापन करा" })}</li>
              ))}
            </ul>
          </div>
          <div className="card-pp border-brand bg-brand-soft/50 p-7 ring-2 ring-brand/20">
            <p className="text-sm font-bold text-brand-deep">{pickLang(lang, { en: `With ${BRAND.name}`, hi: `${BRAND.nameHi} के साथ`, mr: `${BRAND.nameMr} सोबत` })}</p>
            <p className="mt-2 text-3xl font-extrabold text-brand-deep">₹{BRAND.priceHalfYearly} / ₹{BRAND.priceYearly} + GST<span className="text-base font-semibold text-muted-foreground"> {pickLang(lang, { en: "/ year", hi: "/ साल", mr: "/ वर्ष" })}</span></p>
            <ul className="mt-5 space-y-2.5 text-sm">
              {withItems.map((x) => (
                <li key={x} className="flex gap-2"><Check className="size-4 shrink-0 text-brand" /> {x}: {pickLang(lang, { en: "included", hi: "शामिल है", mr: "समाविष्ट आहे" })}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="bg-mint py-20">
        <div className="container-pp max-w-3xl">
          <SectionHeading
            center
            eyebrow={pickLang(lang, { en: "FAQ", hi: "सामान्य प्रश्न", mr: "नेहमी विचारले जाणारे प्रश्न" })}
            title={pickLang(lang, { en: "Questions store owners ask", hi: "दुकान मालिकों द्वारा पूछे जाने वाले सवाल", mr: "स्टोअर मालकांनी विचारलेले प्रश्न" })}
          />
          <div className="mt-10 space-y-3">
            {faq.map(([q, a]) => (
              <details key={q} className="card-pp group p-5 [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                  {q}
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <CtaBand lang={lang} />
    </>
  );
}
