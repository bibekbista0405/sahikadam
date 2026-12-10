"use client";

import { Download, Chrome, Shield, FolderOpen, Terminal, CheckCircle2 } from "lucide-react";
import { useLanguage } from "@/components/language-provider";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";

export default function ExtensionPage() {
  const { lang } = useLanguage();
  const t = lang === "en" ? {
    title: "Browser Extension",
    subtitle: "Get guided help on any Nepal government form page.",
    download: "Download Extension Files",
    instructions: "Installation Instructions",
    step1: "1. Download the extension files",
    step1Desc: "Click the button above to browse the extension files. Download all files in the /extension/ folder.",
    step2: "2. Open Chrome extensions page",
    step2Desc: "Open Chrome and navigate to chrome://extensions/ (or edge://extensions/ for Edge).",
    step3: "3. Enable Developer Mode",
    step3Desc: "Toggle the \"Developer mode\" switch in the top-right corner of the extensions page.",
    step4: "4. Load unpacked extension",
    step4Desc: "Click \"Load unpacked\" and select the folder containing the downloaded extension files.",
    step5: "5. Pin SahiKadam",
    step5Desc: "Click the puzzle icon in your browser toolbar and pin SahiKadam for easy access.",
    privacy: "Privacy First",
    privacyDesc: "The extension scans form structure only — it never reads your entered values, passwords, OTPs, or file contents. It does not submit forms on your behalf.",
    features: "Features",
    feat1: "One-click page scanning",
    feat2: "Bilingual EN/NE guidance",
    feat3: "Three-step guided workflow",
    feat4: "Field-by-field explanations",
    feat5: "Pre-submission checklist",
    feat6: "Reduced-motion support",
    back: "Back to home"
  } : {
    title: "ब्राउजर एक्स्टेन्सन",
    subtitle: "कुनै पनि नेपाल सरकारी फाराम पृष्ठमा निर्देशित सहयोग पाउनुहोस्।",
    download: "एक्स्टेन्सन फाइल डाउनलोड गर्नुहोस्",
    instructions: "स्थापना निर्देशन",
    step1: "१. एक्स्टेन्सन फाइल डाउनलोड गर्नुहोस्",
    step1Desc: "माथिको बटन थिचेर एक्स्टेन्सन फाइल हेर्नुहोस्। /extension/ फोल्डरमा भएका सबै फाइल डाउनलोड गर्नुहोस्।",
    step2: "२. क्रोम एक्स्टेन्सन पृष्ठ खोल्नुहोस्",
    step2Desc: "क्रोम खोलेर chrome://extensions/ मा जानुहोस् (एजका लागि edge://extensions/)।",
    step3: "३. डेभलपर मोड सक्षम गर्नुहोस्",
    step3Desc: "एक्स्टेन्सन पृष्ठको माथिदेखि दायाँ \"Developer mode\" स्विच अन गर्नुहोस्।",
    step4: "४. अनप्याक एक्स्टेन्सन लोड गर्नुहोस्",
    step4Desc: "\"Load unpacked\" थिचेर डाउनलोड गरिएको फोल्डर छान्नुहोस्।",
    step5: "५. सहीकदम पिन गर्नुहोस्",
    step5Desc: "ब्राउजर टूलबारमा पजल आइकन थिचेर सहीकदम पिन गर्नुहोस्।",
    privacy: "गोपनीयता पहिलो",
    privacyDesc: "एक्स्टेन्सनले फारामको बनावट मात्र हेर्छ — तपाईंले भरेको विवरण, पासवर्ड, OTP वा फाइल सामग्री कहिल्यै पढ्दैन। यसले तपाईंको सट्टा फाराम बुझाउँदैन।",
    features: "विशेषताहरू",
    feat1: "एक क्लिकमा पृष्ठ स्क्यान",
    feat2: "द्विभाषी EN/NE मार्गदर्शन",
    feat3: "तीन-चरण निर्देशित वर्कफ्लो",
    feat4: "फाँट-दर-फाँट व्याख्या",
    feat5: "बुझाउनुअघिको सूची",
    feat6: "रिड्युस्ड-मोसन समर्थन",
    back: "गृहपृष्ठमा फर्कनुहोस्"
  };

  const features = [t.feat1, t.feat2, t.feat3, t.feat4, t.feat5, t.feat6];

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header />
      <main className="flex-1 max-w-4xl mx-auto px-4 py-12 w-full">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-green-soft text-brand-green text-xs font-bold tracking-wider mb-4">
            <Chrome className="h-4 w-4" /> MANIFEST V3 · CHROME / EDGE
          </div>
          <h1 className="text-4xl font-bold text-brand-ink mb-3">{t.title}</h1>
          <p className="text-lg text-brand-muted">{t.subtitle}</p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-12">
          <div className="bg-brand-soft rounded-xl p-8 border border-brand-line">
            <Shield className="h-10 w-10 text-brand-green mb-4" />
            <h2 className="text-xl font-bold text-brand-ink mb-3">{t.privacy}</h2>
            <p className="text-sm text-brand-muted leading-relaxed">{t.privacyDesc}</p>
          </div>
          <div className="bg-white rounded-xl p-8 border border-brand-line">
            <CheckCircle2 className="h-10 w-10 text-brand-green mb-4" />
            <h2 className="text-xl font-bold text-brand-ink mb-3">{t.features}</h2>
            <ul className="space-y-2">
              {features.map((f, i) => (
                <li key={i} className="text-sm text-brand-muted flex items-start gap-2">
                  <span className="text-brand-green font-bold">✓</span> {f}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="text-center mb-12">
          <a href="/extension/manifest.json" target="_blank" rel="noreferrer"
             className="inline-flex items-center gap-2 px-8 py-4 bg-brand-green text-white rounded-lg font-bold text-base hover:bg-brand-green-dark transition-colors">
            <Download className="h-5 w-5" /> {t.download}
          </a>
        </div>

        <div className="bg-white rounded-xl border border-brand-line p-8">
          <h2 className="text-2xl font-bold text-brand-ink mb-6">{t.instructions}</h2>
          <div className="space-y-6">
            {[
              { icon: Download, title: t.step1, desc: t.step1Desc },
              { icon: Terminal, title: t.step2, desc: t.step2Desc },
              { icon: CheckCircle2, title: t.step3, desc: t.step3Desc },
              { icon: FolderOpen, title: t.step4, desc: t.step4Desc },
              { icon: Chrome, title: t.step5, desc: t.step5Desc },
            ].map((step, i) => (
              <div key={i} className="flex gap-4">
                <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-brand-green-soft text-brand-green flex items-center justify-center">
                  <step.icon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-bold text-brand-ink mb-1">{step.title}</h3>
                  <p className="text-sm text-brand-muted">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="text-center mt-12">
          <a href="/" className="text-sm text-brand-green font-semibold hover:underline">← {t.back}</a>
        </div>
      </main>
      <Footer />
    </div>
  );
}
