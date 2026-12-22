import type { Metadata } from "next";
import Link from "next/link";
import { pickLang } from "@/lib/i18n";
import { BRAND } from "@/lib/brand";
import { getLang } from "@/app/get-lang";
import { SociallyOwnedNotice } from "@/components/pp/socially-owned";

export const metadata: Metadata = {
  title: "Refund & Cancellation Policy",
  description: `7-day subscription refund and cancellation policy for ${BRAND.name}, a cloud system owned by SociallyConnect.`,
};

export default async function RefundPolicyPage() {
  const lang = await getLang();
  const hi = lang === "hi";
  const mr = lang === "mr";

  return (
    <div className="container-pp max-w-3xl py-14">
      <p className="text-xs font-bold tracking-widest text-brand uppercase">
        {pickLang(lang, { en: "Legal", hi: "कानूनी नीति", mr: "कायदेशीर धोरण" })}
      </p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
        {pickLang(lang, { en: "Refund & Cancellation Policy", hi: "रिफंड और रद्दीकरण नीति", mr: "परतावा आणि रद्दीकरण धोरण" })}
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {pickLang(lang, {
          en: `Effective Date: December 2026 · ${BRAND.name}`,
          hi: `प्रभावी तिथि: दिसंबर 2026 · ${BRAND.nameHi}`,
          mr: `प्रभावी तारीख: डिसेंबर २०२६ · ${BRAND.nameMr}`,
        })}
      </p>

      <div className="mt-4 rounded-2xl border border-brand/20 bg-brand-soft/40 p-4">
        <SociallyOwnedNotice className="text-sm text-ink" />
      </div>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-ink/85">
        <section>
          <h2 className="text-lg font-bold text-ink">
            {pickLang(lang, { en: "1. Scope & Platform Role", hi: "1. दायरा और प्लेटफ़ॉर्म की भूमिका", mr: "१. व्याप्ती आणि प्लॅटफॉर्मची भूमिका" })}
          </h2>
          <p className="mt-2">
            {mr ? (
              <>
                {BRAND.nameMr} ({BRAND.domain}) परवानाधारक मेडिकल स्टोअर्सना ऑनलाइन स्टोअरफ्रंट, परवाना/फार्मासिस्ट माहिती आणि साप्ताहिक औषध स्टॉक प्रकाशनासाठी सॉफ्टवेअर सब्सक्रिप्शन (SaaS) प्रदान करते. आम्ही ऑनलाइन औषधे विकत नाही किंवा पोहोचवत नाही — कोणत्याही मेडिकल स्टोअरमधून खरेदी केलेल्या औषधाचा परतावा त्या संबंधित स्टोअरच्या धोरणानुसार आणि औषध नियमांनुसार राहील.
              </>
            ) : hi ? (
              <>
                {BRAND.nameHi} ({BRAND.domain}) लाइसेंस प्राप्त मेडिकल स्टोर्स को ऑनलाइन स्टोरफ्रंट, लाइसेंस/फार्मासिस्ट डिस्क्लोज़र और साप्ताहिक दवा स्टॉक प्रकाशन के लिए सॉफ्टवेयर सब्सक्रिप्शन (SaaS) प्रदान करता है। हम ऑनलाइन दवाइयाँ नहीं बेचते या डिलीवर नहीं करते — किसी मेडिकल स्टोर से खरीदी गई दवा की वापसी या रिफंड उस संबंधित स्टोर की अपनी नीति और ड्रग नियमों के अधीन होता है।
              </>
            ) : (
              <>
                {BRAND.name} ({BRAND.domain}) provides cloud SaaS storefront, compliance disclosure, and weekly medicine stock software subscriptions for licensed pharmacies. We do not sell, dispense, or deliver medicines directly — any return or refund of medicines purchased at a pharmacy is governed solely by that store&apos;s own policy and applicable drug regulations.
              </>
            )}
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-ink">
            {pickLang(lang, { en: "2. 7-Day Subscription Refund Window", hi: "2. 7 दिनों की रिफंड पॉलिसी (सब्सक्रिप्शन प्लान)", mr: "२. ७ दिवसांचे परतावा धोरण (सब्सक्रिप्शन प्लॅन)" })}
          </h2>
          <ul className="mt-2 list-disc space-y-1.5 pl-5">
            {mr ? (
              <>
                <li><strong>७ दिवसांच्या आत पूर्ण परतावा:</strong> कोणत्याही मेडिकल स्टोअरने १-वर्षाचा सबडोमेन (₹{BRAND.priceHalfYearly}) किंवा कस्टम डोमेन (₹{BRAND.priceYearly}) पेड प्लॅन घेतल्यास, पेमेंटच्या तारखेपासून <strong>७ कॅलेंडर दिवसांच्या आत</strong> १००% परतावा मागू शकता.</li>
                <li><strong>पात्रता अट:</strong> परताव्याची विनंती पेमेंटनंतर ७ दिवसांच्या आत स्टोअरच्या नोंदणीकृत मालकाच्या ई-मेल पत्त्यावरून पाठवली पाहिजे.</li>
                <li><strong>दुहेरी किंवा अयशस्वी व्यवहार:</strong> तांत्रिक कारणामुळे दोनदा पैसे कापले गेल्यास किंवा सेवा सुरू न झाल्यास अतिरिक्त रक्कम नेहमी १००% परत केली जाते.</li>
              </>
            ) : hi ? (
              <>
                <li><strong>7 दिनों के अंदर पूरा रिफंड:</strong> यदि किसी मेडिकल स्टोर ने 1-साल का सबडोमेन (₹{BRAND.priceHalfYearly}) या कस्टम डोमेन (₹{BRAND.priceYearly}) पेड सब्सक्रिप्शन प्लान लिया है, तो वह भुगतान की तारीख़ से <strong>7 कैलेंडर दिनों के भीतर</strong> पूरा रिफंड ले सकता है।</li>
                <li><strong>सत्यापित अनुरोध:</strong> रिफंड का अनुरोध स्टोर के पंजीकृत ई-मेल से भुगतान के 7 दिनों के अंदर भेजा जाना चाहिए।</li>
                <li><strong>डुप्लिकेट या असफल ट्रांज़ैक्शन:</strong> यदि तकनीकी कारण से दो बार भुगतान कट गया हो और सेवा सक्रिय न हुई हो, तो अतिरिक्त राशि 100% वापस की जाएगी।</li>
              </>
            ) : (
              <>
                <li><strong>Full Refund Within 7 Days:</strong> Store owners who subscribe to a paid 1-Year Subdomain (₹{BRAND.priceHalfYearly}) or Custom Domain (₹{BRAND.priceYearly}) {BRAND.name} plan may request a <strong>100% refund within 7 calendar days</strong> from the date of payment.</li>
                <li><strong>Eligibility Criteria:</strong> The request must be raised within 7 days of purchase from the store&apos;s registered owner email address, with no violation of our Terms &amp; Conditions.</li>
                <li><strong>Duplicate / Failed Transactions:</strong> Any verified duplicate charge or failed Razorpay payment debited from your account is always refunded in full.</li>
              </>
            )}
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-bold text-ink">
            {pickLang(lang, { en: "3. Exceptions & Non-Refundable Cases", hi: "3. अपवाद और गैर-वापसी योग्य मामले", mr: "३. अपवाद आणि परतावा न मिळणारी प्रकरणे" })}
          </h2>
          <ul className="mt-2 list-disc space-y-1.5 pl-5">
            {mr ? (
              <>
                <li>पेमेंटच्या तारखेपासून <strong>७ दिवसांनंतर</strong> केलेल्या परतावा विनंतीवर पूर्ण किंवा आंशिक परतावा लागू होणार नाही.</li>
                <li>बनावट किंवा मुदत संपलेला औषध परवाना, चुकीची फार्मासिस्ट कागदपत्रे किंवा नियमांचे उल्लंघन केल्यास खाते निलंबित केले जाऊ शकते आणि परतावा दिला जाणार नाही.</li>
                <li>सबडोमेन प्लॅनवर मिळणाऱ्या ७-दिवसांच्या मोफत ट्रायलवर (₹० शुल्क) कोणतेही पेमेंट घेतले जात नाही; कस्टम डोमेन प्लॅन ७-दिवसांच्या ट्रायलशिवाय थेट पेड अ‍ॅक्टिव्हेशनने सुरू होतो.</li>
                <li>थर्ड-पार्टी डोमेन रजिस्ट्रारला (उदा. Cloudflare, Hostinger किंवा GoDaddy) थेट भरलेले कस्टम डोमेन शुल्क या धोरणाबाहेर आहे.</li>
              </>
            ) : hi ? (
              <>
                <li>भुगतान की तारीख़ से <strong>7 दिनों के बाद</strong> किए गए रिफंड अनुरोधों पर कोई आंशिक (pro-rata) या पूर्ण रिफंड लागू नहीं होगा।</li>
                <li>यदि किसी स्टोर ने फर्जी/अमान्य ड्रग लाइसेंस, गलत फार्मासिस्ट दस्तावेज़ या दुरुपयोग किया है, तो खाता निलंबित किया जा सकता है और रिफंड देय नहीं होगा।</li>
                <li>सबडोमेन प्लान पर मिलने वाले 7-दिन के मुफ़्त ट्रायल (₹0 शुल्क) पर कोई भुगतान नहीं लिया जाता, इसलिए ट्रायल पर रिफंड लागू नहीं होता; कस्टम डोमेन प्लान बिना 7-दिन ट्रायल के सीधे पेड एक्टिवेशन से शुरू होता है।</li>
                <li>थर्ड-पार्टी डोमेन रजिस्ट्रार (जैसे Cloudflare, Hostinger या GoDaddy) को सीधे किया गया कस्टम डोमेन भुगतान इस पॉलिसी में शामिल नहीं है।</li>
              </>
            ) : (
              <>
                <li>Refund requests submitted <strong>after 7 calendar days</strong> from the payment date are not eligible for a full or pro-rata refund.</li>
                <li>Accounts suspended or terminated for submitting forged or expired drug licences, misleading details, or policy abuse are not eligible for refunds.</li>
                <li>The 7-day free trial (available on the Subdomain plan only; Custom Domain plan starts directly with paid activation) involves ₹0 payment and requires no refund.</li>
                <li>Custom domain purchase fees paid directly to third-party registrars (such as Cloudflare, Hostinger, or GoDaddy) are outside {BRAND.name}&apos;s billing and non-refundable through us.</li>
              </>
            )}
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-bold text-ink">
            {pickLang(lang, { en: "4. How to Request a Refund", hi: "4. रिफंड का अनुरोध कैसे करें", mr: "४. परताव्याची विनंती कशी करावी" })}
          </h2>
          <p className="mt-2">
            {mr ? (
              <>
                पेमेंटनंतर ७ दिवसांच्या आत तुमच्या नोंदणीकृत ई-मेलवरून{" "}
                <a href={`mailto:${BRAND.supportEmail}`} className="font-semibold text-brand underline">
                  {BRAND.supportEmail}
                </a>{" "}
                वर ई-मेल पाठवा आणि खालील तपशील द्या:
              </>
            ) : hi ? (
              <>
                भुगतान के 7 दिनों के भीतर अपने पंजीकृत ई-मेल से{" "}
                <a href={`mailto:${BRAND.supportEmail}`} className="font-semibold text-brand underline">
                  {BRAND.supportEmail}
                </a>{" "}
                पर ई-मेल भेजें और निम्न जानकारी शामिल करें:
              </>
            ) : (
              <>
                Email{" "}
                <a href={`mailto:${BRAND.supportEmail}`} className="font-semibold text-brand underline">
                  {BRAND.supportEmail}
                </a>{" "}
                from your registered store owner email within 7 days of payment with the following details:
              </>
            )}
          </p>
          <ul className="mt-2 list-disc space-y-1.5 pl-5">
            <li>{pickLang(lang, { en: "Registered store name and store link / slug", hi: "मेडिकल स्टोर का नाम और सबडोमेन/लिंक", mr: "नोंदणीकृत स्टोअरचे नाव आणि लिंक / स्लग" })}</li>
            <li>{pickLang(lang, { en: "Razorpay Payment ID or Order ID and date of transaction", hi: "Razorpay Payment ID या Order ID और भुगतान की तारीख़", mr: "Razorpay Payment ID किंवा Order ID आणि पेमेंटची तारीख" })}</li>
            <li>{pickLang(lang, { en: "Brief reason for requesting the cancellation or refund", hi: "रद्दीकरण या रिफंड का संक्षिप्त कारण", mr: "रद्दीकरण किंवा परताव्याचे थोडक्यात कारण" })}</li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-bold text-ink">
            {pickLang(lang, { en: "5. Refund Processing & Account Status", hi: "5. रिफंड प्रक्रिया और समय-सीमा", mr: "५. परतावा प्रक्रिया आणि कालावधी" })}
          </h2>
          <p className="mt-2">
            {pickLang(lang, {
              en: "Once verified, approved refunds are initiated within 24–48 hours and credited back to your original payment method (UPI, debit/credit card, or netbanking via Razorpay) within 5–7 business days depending on your bank. Upon refund approval, the active paid subscription plan and any associated agent referral commission for that order are cancelled.",
              hi: "अनुरोध सत्यापित होने के 24–48 घंटों के भीतर रिफंड इनिशिएट कर दिया जाता है। Razorpay और आपके बैंक की प्रक्रिया के अनुसार राशि 5 से 7 कार्य दिवसों (business days) में आपके मूल भुगतान माध्यम (UPI, डेबिट/क्रेडिट कार्ड या नेटबैंकिंग) में वापस आ जाएगी। रिफंड के बाद संबंधित पेड प्लान और एजेंट रेफ़रल कमीशन स्वतः रद्द हो जाएगा।",
              mr: "पडताळणी झाल्यानंतर मंजूर परतावा २४–४८ तासांत सुरू केला जातो आणि तुमच्या बँकेनुसार ५ ते ७ कामकाजाच्या दिवसांत मूळ पेमेंट पद्धतीवर (UPI, कार्ड किंवा नेटबँकिंग) जमा होतो. परतावा मंजूर होताच संबंधित पेड प्लॅन आणि एजंट रेफरल कमिशन रद्द होते.",
            })}
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-ink">
            {pickLang(lang, { en: "6. Contact & Related Policies", hi: "6. संपर्क और संबंधित नीतियाँ", mr: "६. संपर्क आणि संबंधित धोरणे" })}
          </h2>
          <p className="mt-2">
            {pickLang(lang, { en: "For billing or refund queries, contact ", hi: "किसी भी प्रश्न के लिए लिखें: ", mr: "बिलिंग किंवा परताव्याच्या चौकशीसाठी संपर्क साधा: " })}
            <a href={`mailto:${BRAND.supportEmail}`} className="font-semibold text-brand underline">
              {BRAND.supportEmail}
            </a>
            {pickLang(lang, { en: ". Please also read our ", hi: "। हमारी ", mr: ". कृपया आमच्या " })}
            <Link href="/terms" className="font-semibold text-brand underline">
              {pickLang(lang, { en: "Terms & Conditions", hi: "नियम और शर्तें", mr: "नियम आणि अटी" })}
            </Link>
            {pickLang(lang, { en: " and ", hi: " और ", mr: " आणि " })}
            <Link href="/privacy" className="font-semibold text-brand underline">
              {pickLang(lang, { en: "Privacy Policy", hi: "गोपनीयता नीति", mr: "गोपनीयता धोरण" })}
            </Link>
            {pickLang(lang, { en: ".", hi: " भी देखें।", mr: " देखील वाचा." })}
          </p>
        </section>
      </div>
    </div>
  );
}
