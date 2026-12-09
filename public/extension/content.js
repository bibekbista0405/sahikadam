// SahiKadam content script — form scanner
// Scans the active page for form fields and returns metadata to the side panel.
// PRIVACY: Never reads field values, passwords, OTPs, or file contents.
(() => {
  if (globalThis.__sahikadamScannerInstalled) return;
  globalThis.__sahikadamScannerInstalled = true;

  const visible = el => {
    const r = el.getBoundingClientRect(), s = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && s.display !== "none" && s.visibility !== "hidden" && el.getAttribute("aria-hidden") !== "true";
  };

  const clean = value => String(value || "").replace(/\s+/g, " ").trim().slice(0, 110);

  const labelFor = el => {
    const aria = el.getAttribute("aria-label");
    if (aria) return clean(aria);
    const labelled = el.getAttribute("aria-labelledby");
    if (labelled) return clean(labelled.split(/\s+/).map(id => document.getElementById(id)?.innerText || "").join(" "));
    if (el.id) {
      const label = document.querySelector(`label[for="${CSS.escape(el.id)}"]`);
      if (label?.innerText) return clean(label.innerText);
    }
    const parent = el.closest("label");
    if (parent?.innerText) return clean(parent.innerText);
    const placeholder = el.getAttribute("placeholder");
    if (placeholder) return clean(placeholder);
    const previous = el.previousElementSibling;
    return previous?.innerText ? clean(previous.innerText) : clean(el.getAttribute("name"));
  };

  const classify = fields => {
    const words = fields.map(f => f.label).join(" ").toLowerCase() + " " + clean(document.title).toLowerCase() + " " + [...document.querySelectorAll("h1,h2,h3")].filter(visible).map(x => clean(x.innerText)).join(" ").toLowerCase();
    const rules = [
      ["passport", "passport|राहदानी"],
      ["identity", "citizenship|national id|identity|नागरिकता|राष्ट्रिय परिचय"],
      ["licence", "licen[cs]e|driving|सवारी|चालक"],
      ["tax", "tax|pan|vat|करदाता|स्थायी लेखा"],
      ["education", "school|college|university|exam|शिक्षा|विद्यार्थी|परीक्षा"],
      ["business", "company|business|firm|industry|कम्पनी|व्यवसाय"],
      ["land", "land|property|plot|जग्गा|कित्ता|मालपोत"],
      ["immigration", "visa|immigration|आप्रवासन|भिसा"],
      ["registration", "registration|register|दर्ता|निवेदन"]
    ];
    return rules.find(([, pattern]) => new RegExp(pattern, "i").test(words))?.[0] || "general";
  };

  const FIELD_RULES = [
    ["identity", /citizenship|national id|identity|नागरिकता|राष्ट्रिय परिचय|परिचयपत्र/i],
    ["contact", /phone|mobile|email|address|contact|सम्पर्क|फोन|मोबाइल|इमेल|ठेगाना/i],
    ["date", /date|dob|birth|मिति|जन्म/i],
    ["document", /upload|document|photo|attachment|कागजात|फोटो|अपलोड/i],
    ["name", /name|नाम|थर/i],
    ["location", /district|province|municipality|ward|जिल्ला|प्रदेश|पालिका|वडा/i],
    ["service", /service|purpose|सेवा|प्रयोजन/i]
  ];

  const GROUP_HELP = {
    identity: { en: "Check the spelling against your official identity document.", ne: "आधिकारिक परिचयपत्रसँग हिज्जे मिलाउनुहोस्।" },
    contact: { en: "Use a contact detail you can currently access.", ne: "हाल प्रयोग गर्न सक्ने सम्पर्क विवरण राख्नुहोस्।" },
    date: { en: "Follow the date format shown by the government website.", ne: "सरकारी वेबसाइटले देखाएको मिति ढाँचा पालना गर्नुहोस्।" },
    document: { en: "Check the accepted file type and size before selecting a document.", ne: "कागजात छान्नुअघि स्वीकार्य फाइल प्रकार र आकार जाँच्नुहोस्।" },
    name: { en: "Match the name exactly with your supporting document.", ne: "सहायक कागजातमा भएको नामसँग ठ्याक्कै मिलाउनुहोस्।" },
    location: { en: "Choose the correct province, district and local level where requested.", ne: "मागिएको ठाउँमा सही प्रदेश, जिल्ला र स्थानीय तह छान्नुहोस्।" },
    service: { en: "Read the available choices and select the one that matches your request.", ne: "उपलब्ध विकल्प पढेर आफ्नो अनुरोधसँग मिल्ने विकल्प छान्नुहोस्।" },
    other: { en: "Read the nearby instruction before entering information.", ne: "विवरण भर्नुअघि नजिकैको निर्देशन पढ्नुहोस्।" }
  };

  chrome.runtime.onMessage.addListener((message, _sender, reply) => {
    if (message?.type !== "SAHIKADAM_ANALYZE_PAGE") return;
    const nodes = [...document.querySelectorAll("input,select,textarea,[role=combobox]")].filter(visible);
    const fields = nodes.filter(el => {
      const tag = el.tagName.toLowerCase(), type = (el.getAttribute("type") || "text").toLowerCase();
      return (tag === "input" && !["hidden","password","file","submit","button","reset","image"].includes(type)) || ["select","textarea"].includes(tag) || el.getAttribute("role") === "combobox";
    }).slice(0, 100).map((el, index) => {
      const label = labelFor(el), kind = el.tagName.toLowerCase() === "select" ? "dropdown" : el.tagName.toLowerCase() === "textarea" ? "long text" : (el.getAttribute("type") || "text").toLowerCase();
      const text = label.toLowerCase();
      const group = FIELD_RULES.find(([, pattern]) => pattern.test(text))?.[0] || "other";
      const help = GROUP_HELP[group];
      const options = el.tagName.toLowerCase() === "select" ? [...el.options].filter(o => o.value && o.textContent.trim()).slice(0,30).map(o => clean(o.textContent)) : [];
      return { id: index, label, kind, group, explanation: help, options, confidence: group === "other" ? (label ? "medium" : "low") : "high", required: el.required || el.getAttribute("aria-required") === "true", disabled: el.disabled || false };
    });
    const host = location.hostname.toLowerCase();
    const govDomainPattern = host === "gov.np" || host.endsWith(".gov.np");
    const captchaPresent = !!document.querySelector('iframe[src*="captcha"], [class*="captcha" i], [id*="captcha" i]');
    reply({ ok: true, host, title: clean(document.title), headings: [...document.querySelectorAll("h1,h2,h3")].filter(visible).slice(0, 8).map(x => clean(x.innerText)).filter(Boolean), formCount: [...document.forms].filter(visible).length, fieldCount: fields.length, fields, category: classify(fields), groups: [...new Set(fields.map(f => f.group))].map(group => ({ id: group, fieldIds: fields.filter(f => f.group === group).map(f => f.id) })), domainSignal: govDomainPattern ? "gov-np-pattern" : "other-domain", domainVerified: false, limitations: { captchaPresent, iframeCount: document.querySelectorAll("iframe").length, shadowRootsMayBePresent: true } });
    return true;
  });
})();
