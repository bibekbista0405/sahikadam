// SahiKadam side panel — three-step guided form assistant
// Clean redesign: same engine, cleaner rendering, friendlier copy.

const T = {
  en: {
    kicker: "Let's do this together",
    navCheck: "Check", navGuide: "Understand", navReady: "Ready",
    title: "No need to worry.<br><em>We'll go step by step.</em>",
    sub: "We'll look at the form with you and explain what each part means — in plain words.",
    trust: "We never submit a form for you.",
    scanTitle: "What is on this page?",
    scanDesc: "Tap below. We only check field labels and types — never what you have typed.",
    analyze: "Check this page",
    ready: "Ready when you are",
    readySub: "We'll explain the page in simple words.",
    privacy: "Your personal answers are not read, saved or sent. We only check field labels and types.",
    next: "Continue",
    guideTitle: "Your form, explained",
    guideDesc: "Here are the parts we found. We'll explain them one at a time.",
    checklistBtn: "Show my simple checklist",
    readyTitle: "Before you continue",
    readyDesc: "A few helpful things to remember before submitting on the official website.",
    warning: "This is general help, not official approval. Follow the instructions shown by the government office.",
    openSite: "Return to the government website",
    startOver: "Start again",
    footer: "Made to make government services easier for everyone.",
    clear: "Clear",
    found: "We found",
    forms: "form(s)",
    fields: "form fields",
    gov: "Registered government website",
    govPending: "Listed by SahiKadam, not yet verified",
    notGov: "Not in SahiKadam's list. Check the address bar carefully.",
    offline: "Could not reach SahiKadam. Showing basic help.",
    serverTitle: "Server", save: "Save",
    noFields: "We couldn't find any readable form fields here. The page may use a special embedded form or require a different step.",
    fieldCount: "fields found",
    required: "Required",
    optional: "May be optional",
    loading: "Looking at the page structure…",
    error: "We could not inspect this page. Try refreshing it, then tap again.",
    clearDone: "Local session cleared.",
    categories: {
      passport: "Passport / राहदानी", identity: "Identity / परिचयपत्र",
      licence: "Driving licence", tax: "Tax / कर",
      education: "Education / शिक्षा", business: "Business / व्यवसाय",
      land: "Land / जग्गा", immigration: "Visa / भिसा",
      registration: "Registration / दर्ता", general: "General application form"
    }
  },
  ne: {
    kicker: "सँगै मिलेर गरौँ",
    navCheck: "जाँच", navGuide: "बुझ्नुहोस्", navReady: "तयार",
    title: "चिन्ता नगर्नुहोस्।<br><em>एक पटकमा एक कदम।</em>",
    sub: "हामी फाराम हेरेर प्रत्येक भागको अर्थ सरल भाषामा बुझाउँछौँ।",
    trust: "हामी तपाईंको फाराम बुझाउँदैनौँ।",
    scanTitle: "यो पृष्ठमा के छ?",
    scanDesc: "तल थिच्नुहोस्। हामी फाँटको नाम र प्रकार मात्र हेर्छौँ — तपाईंले टाइप गरेको होइन।",
    analyze: "यो पृष्ठ जाँच्नुहोस्",
    ready: "तपाईं तयार हुँदा",
    readySub: "हामी पृष्ठलाई सरल भाषामा बुझाउँछौँ।",
    privacy: "तपाईंको व्यक्तिगत विवरण पढिँदैन, सुरक्षित गरिँदैन वा पठाइँदैन। हामी फाँटको नाम र प्रकार मात्र हेर्छौँ।",
    next: "अर्को",
    guideTitle: "तपाईंको फाराम, सरल भाषामा",
    guideDesc: "हामीले भेटेका भागहरू यहाँ छन्। एक पटकमा एउटा बुझौँ।",
    checklistBtn: "मेरो सरल सूची देखाउनुहोस्",
    readyTitle: "अगाडि बढ्नुअघि",
    readyDesc: "आधिकारिक वेबसाइटमा बुझाउनुअघि यी कुरा सम्झनुहोस्।",
    warning: "यो सामान्य सहयोग हो, आधिकारिक स्वीकृति होइन। सरकारी कार्यालयका निर्देशन पालना गर्नुहोस्।",
    openSite: "सरकारी वेबसाइटमा फर्कनुहोस्",
    startOver: "फेरि सुरु गर्नुहोस्",
    footer: "सबैका लागि सरकारी सेवा सजिलो बनाउन।",
    clear: "खाली",
    found: "भेटियो",
    forms: "फाराम",
    fields: "फाँट",
    gov: "दर्ता भएको सरकारी वेबसाइट",
    govPending: "सहीकदमको सूचीमा छ, अझै पुष्टि भएको छैन",
    notGov: "सहीकदमको सूचीमा छैन। ठेगाना पट्टी ध्यानले जाँच्नुहोस्।",
    offline: "सहीकदमसँग जोडिन सकिएन। आधारभूत मद्दत देखाइँदैछ।",
    serverTitle: "सर्भर", save: "सुरक्षित गर्नुहोस्",
    noFields: "यहाँ पढ्न मिल्ने फाराम फाँट भेटिएन। पृष्ठमा विशेष प्रकारको फाराम हुन सक्छ।",
    fieldCount: "फाँट भेटिए",
    required: "अनिवार्य",
    optional: "वैकल्पिक हुन सक्छ",
    loading: "पृष्ठको बनावट जाँच हुँदैछ…",
    error: "यो पृष्ठ जाँच गर्न सकिएन। पृष्ठ रिफ्रेस गरेर फेरि प्रयास गर्नुहोस्।",
    clearDone: "स्थानीय सत्र खाली गरियो।",
    categories: {
      passport: "राहदानी", identity: "परिचयपत्र",
      licence: "सवारी चालक अनुमतिपत्र", tax: "कर",
      education: "शिक्षा", business: "व्यवसाय",
      land: "जग्गा", immigration: "भिसा",
      registration: "दर्ता", general: "सामान्य आवेदन फाराम"
    }
  }
};

let lang = "ne", analysis = null;
const $ = id => document.getElementById(id);
const tr = k => T[lang][k] ?? k;
const storage = typeof chrome !== "undefined" && chrome.storage ? chrome.storage.local : {
  get: (_, cb) => cb({}),
  set: () => {},
  remove: () => Promise.resolve()
};

function translate() {
  document.querySelectorAll("[data-t]").forEach(el => el.innerHTML = tr(el.dataset.t));
  $("langIcon").textContent = lang === "en" ? "ने" : "EN";
  document.documentElement.lang = lang;
  renderAnalysis();
}

function screen(name, n) {
  document.querySelectorAll(".screen").forEach(x => x.classList.toggle("active", x.id === "screen-" + name));
  document.querySelectorAll(".step").forEach((x, i) => {
    x.classList.toggle("active", i + 1 === Number(n));
    x.classList.toggle("done", i + 1 < Number(n));
  });
  $("stepBar").style.width = (n * 33.333) + "%";
  // Scroll back to top of main content
  document.querySelector("main")?.scrollTo?.({ top: 0, behavior: "smooth" });
}

function esc(s) {
  return String(s || "").replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}

function guidanceFor(f, language) {
  const label = (f.label || '').toLowerCase(), kind = (f.kind || '').toLowerCase();
  const rules = [
    [/email|इमेल/, ['Use an email address you can open. Check every character before continuing.', 'तपाईंले खोल्न सक्ने इमेल ठेगाना प्रयोग गर्नुहोस्। अगाडि बढ्नुअघि अक्षर जाँच्नुहोस्।']],
    [/phone|mobile|सम्पर्क|फोन|मोबाइल/, ['Use a phone number you currently control. Check the country code and digit count shown by the site.', 'हाल तपाईंको पहुँचमा रहेको फोन नम्बर प्रयोग गर्नुहोस्। वेबसाइटले देखाएको देश कोड र अंक जाँच्नुहोस्।']],
    [/date|birth|मिति|जन्म/, ['Check whether the website expects Bikram Sambat or Gregorian dates, then follow its displayed format.', 'वेबसाइटले विक्रम संवत् वा इस्वी संवत् कुन मिति मागेको छ जाँचेर देखाइएको ढाँचा पालना गर्नुहोस्।']],
    [/name|नाम|थर/, ['Copy the spelling from the identity document requested by the service. Do not guess missing parts.', 'सेवाले मागेको परिचयपत्रमा भएको हिज्जे प्रयोग गर्नुहोस्। छुटेको भाग अनुमान नगर्नुहोस्।']],
    [/district|province|municipality|ward|जिल्ला|प्रदेश|पालिका|वडा/, ['Choose the location that matches the address or document requested on this page.', 'यस पृष्ठले मागेको ठेगाना वा कागजातसँग मिल्ने स्थान छान्नुहोस्।']],
    [/citizenship|national id|identity|नागरिकता|राष्ट्रिय परिचय/, ['Keep the relevant identity document nearby and match its number and spelling exactly.', 'सम्बन्धित परिचयपत्र नजिकै राख्नुहोस् र नम्बर तथा हिज्जे ठ्याक्कै मिलाउनुहोस्।']],
    [/upload|photo|document|कागजात|फोटो|अपलोड/, ['Read the allowed file type, size and photo requirements on the official page before choosing a file.', 'फाइल छान्नुअघि आधिकारिक पृष्ठमा स्वीकार्य प्रकार, आकार र फोटोसम्बन्धी सर्त पढ्नुहोस्।']]
  ];
  const match = rules.find(([pattern]) => pattern.test(label));
  let text = match ? match[1][language === 'ne' ? 1 : 0] :
    (kind === 'dropdown' || kind === 'select' ?
      ['Read all available choices and select only the option that accurately matches your situation.', 'सबै विकल्प पढेर आफ्नो अवस्थासँग मिल्ने विकल्प मात्र छान्नुहोस्।'][language === 'ne' ? 1 : 0] :
      ['Read the nearby help text and enter only the information requested by the official form.', 'नजिकैको निर्देशन पढेर आधिकारिक फारामले मागेको विवरण मात्र भर्नुहोस्।'][language === 'ne' ? 1 : 0]);
  if (f.required) text += (language === 'ne' ? ' यो फाँट अनिवार्य देखिन्छ।' : ' This field is marked as required.');
  return text;
}

const GROUP_NAMES = {
  en: { identity: "Identity details", contact: "Contact details", date: "Dates", document: "Supporting documents", name: "Name details", location: "Location", service: "Application purpose", other: "Other information" },
  ne: { identity: "परिचय विवरण", contact: "सम्पर्क विवरण", date: "मिति", document: "सहायक कागजात", name: "नामसम्बन्धी विवरण", location: "ठेगाना", service: "आवेदनको प्रयोजन", other: "अन्य विवरण" }
};

function renderAnalysis() {
  if (!analysis) return;
  const cat = tr("categories")[analysis.category] || tr("categories").general;
  const portal = analysis.portal;
  const portalState = portal && portal.inRegistry
    ? (portal.verificationStatus === "verified" ? "gov" : "govPending")
    : "notGov";

  $("scanOutput").innerHTML = `
    <div class="result">
      <div class="result-top">
        <span class="result-check">✓</span>
        <span class="pill ${portalState === 'gov' ? 'brand' : 'amber'}">${esc(tr(portalState))}</span>
      </div>
      <div class="result-cat">${esc(cat)}</div>
      ${analysis.offline ? `<div class="result-meta">${esc(tr('offline'))}</div>` : ""}
      <div class="result-meta">${esc(analysis.title || analysis.host)} · ${esc(analysis.host)}</div>
      <div class="result-stats">
        <div class="stat">
          <span class="stat-num">${analysis.formCount}</span>
          <span class="stat-label">${tr('forms')}</span>
        </div>
        <div class="stat">
          <span class="stat-num">${analysis.fields.length}</span>
          <span class="stat-label">${tr('fields')}</span>
        </div>
      </div>
    </div>
  `;
  $("continue").disabled = false;

  $("summaryCard").innerHTML = `
    <div class="summary-chip">
      <div class="left">
        <span class="check">✓</span>
        <span>${esc(cat)}</span>
      </div>
      <span class="right">${analysis.fields.length} ${tr('fieldCount')}</span>
    </div>
  `;

  $("fieldGuide").innerHTML = analysis.fields.length ?
    analysis.fields.slice(0, 45).map((f, i) => {
      const showGroup = i === 0 || analysis.fields[i - 1].group !== f.group;
      const g = serverGuidance(f);
      const groupName = g ? (lang === "ne" ? g.titleNe : g.titleEn) : (GROUP_NAMES[lang][f.group] || GROUP_NAMES[lang].other);
      const groupHeader = showGroup ? `<div class="field-group-title">${esc(groupName)}</div>` : "";
      const symbol = f.kind === 'dropdown' ? '⌄' : f.kind === 'long text' ? '¶' : 'Aa';
      const reqText = f.required ?
        `<span class="req">${tr('required')}</span>` :
        `<span class="opt">${tr('optional')}</span>`;
      const opts = f.options?.length ?
        `<div class="field-options">${f.options.slice(0, 12).map(x => `<span>${esc(x)}</span>`).join("")}</div>` : "";
      return `${groupHeader}
        <article class="field-card">
          <div class="field-row">
            <div class="field-symbol">${symbol}</div>
            <div class="field-body">
              <div class="field-name">${esc(f.label || (lang === 'en' ? 'Unlabelled field' : 'नाम नभएको फाँट'))}</div>
              <div class="field-meta">
                <span>${esc(f.kind)}</span>
                <span class="sep">·</span>
                ${reqText}
                <span class="sep">·</span>
                <span>${f.confidence} ${lang === 'en' ? 'confidence' : 'विश्वसनीयता'}</span>
              </div>
              <div class="field-desc">${esc(groupText(f))}</div>
              <div class="field-help">
                <div class="field-help-label">${lang === 'en' ? 'Before you fill this in' : 'यो भर्नुअघि'}</div>
                <div class="field-help-text">${esc(helpText(f))}</div>
              </div>
              ${opts}
            </div>
          </div>
        </article>
      `;
    }).join("") :
    `<div class="empty">
       <div class="empty-icon">?</div>
       <div class="empty-title">${tr('noFields')}</div>
     </div>`;

  const link = $("officialLink");
  const official = portal && portal.inRegistry && /^https:\/\//.test(portal.officialUrl || "") ? portal.officialUrl : null;
  link.hidden = !official;
  if (official) link.href = official;
}

function serverGuidance(f) {
  return analysis && analysis.guidance ? analysis.guidance.get(f.id) : null;
}

function groupText(f) {
  const g = serverGuidance(f);
  if (g) return lang === "ne" ? g.whatItMeansNe : g.whatItMeansEn;
  return f.explanation?.[lang] || "";
}

function helpText(f) {
  const g = serverGuidance(f);
  if (!g) return guidanceFor(f, lang);
  const checks = (lang === "ne" ? g.checksNe : g.checksEn) || [];
  const req = f.required ? (lang === "ne" ? " यो फाँट अनिवार्य देखिन्छ।" : " This field is marked as required.") : "";
  return checks.join(" ") + req;
}

async function inspect() {
  if (typeof chrome === "undefined" || !chrome.tabs) {
    // Outside extension context — show a friendly fallback
    $("scanOutput").innerHTML = `<div class=\"error-box\">${tr('error')}</div>`;
    return;
  }
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) return;
  $("scanOutput").innerHTML = `<div class="loading"><span class="spinner"></span>${tr('loading')}</div>`;
  try {
    await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ["content.js"] });
    const res = await chrome.tabs.sendMessage(tab.id, { type: "SAHIKADAM_ANALYZE_PAGE" });
    if (!res?.ok) throw Error("no response");
    analysis = res;
    analysis.portal = null;
    analysis.guidance = null;
    analysis.offline = false;
    const [portalRes, guidanceRes] = await Promise.allSettled([
      resolvePortal(res.host),
      res.fields.length ? fetchGuidance(res.fields) : Promise.resolve(null)
    ]);
    if (portalRes.status === "fulfilled") analysis.portal = portalRes.value;
    if (guidanceRes.status === "fulfilled" && guidanceRes.value && Array.isArray(guidanceRes.value.guidance)) {
      analysis.guidance = new Map(guidanceRes.value.guidance.map(g => [g.id, g]));
      for (const f of analysis.fields) {
        const g = analysis.guidance.get(f.id);
        if (g) f.group = g.groupKey;
      }
    }
    analysis.offline = portalRes.status === "rejected" && guidanceRes.status === "rejected";
    if (!analysis.guidance && res.fields.length) {
      try {
        const local = await localGuidance(res.fields);
        analysis.guidance = new Map(local.guidance.map(g => [g.id, g]));
        for (const f of analysis.fields) f.group = analysis.guidance.get(f.id)?.groupKey || f.group;
      } catch (_) { /* keep content-script grouping */ }
    }
    renderAnalysis();
  } catch (e) {
    $("scanOutput").innerHTML = `<div class="error-box">${tr('error')}</div>`;
  }
}

$("analyze").onclick = inspect;
$("continue").onclick = () => screen("guide", 2);
$("toChecklist").onclick = () => {
  const checks = lang === "en" ?
    ["Read the instructions at the top of the official page.",
     "Keep your supporting documents nearby.",
     "Check spellings and dates before you submit.",
     "Never share your password or one-time code with anyone.",
     "Review the government website's final confirmation before proceeding."] :
    ["आधिकारिक पृष्ठको माथिको निर्देशन पढ्नुहोस्।",
     "आवश्यक कागजात नजिकै राख्नुहोस्।",
     "बुझाउनुअघि हिज्जे र मिति जाँच्नुहोस्।",
     "आफ्नो पासवर्ड वा एकपटक प्रयोग हुने कोड कसैलाई नदिनुहोस्।",
     "अगाडि बढ्नुअघि सरकारी वेबसाइटको अन्तिम विवरण जाँच्नुहोस्।"];
  $("readyList").innerHTML = checks.map((c, i) =>
    `<div class="ready-item"><span class="ready-num">${i + 1}</span><span class="ready-text">${esc(c)}</span></div>`
  ).join("");
  screen("checklist", 3);
};
$("startOver").onclick = () => {
  analysis = null;
  $("continue").disabled = true;
  $("scanOutput").innerHTML = `
    <div class="empty">
      <div class="empty-icon">✦</div>
      <div class="empty-title">${tr('ready')}</div>
      <div class="empty-sub">${tr('readySub')}</div>
    </div>`;
  screen("scan", 1);
};
$("langBtn").onclick = () => {
  lang = lang === "en" ? "ne" : "en";
  storage.set({ lang });
  translate();
};
$("clearData").onclick = async () => {
  await storage.remove(["session"]);
  $("scanOutput").textContent = tr("clearDone");
};
$("apiBaseSave").onclick = async () => {
  const v = $("apiBaseInput").value.trim().replace(/\/+$/, "");
  if (v && !/^https?:\/\/[^\s/]+$/.test(v)) { $("apiBaseInput").setAttribute("aria-invalid", "true"); return; }
  $("apiBaseInput").removeAttribute("aria-invalid");
  if (v) await chrome.storage.local.set({ apiBase: v }); else await chrome.storage.local.remove(["apiBase"]);
};
chrome.storage.local.get(["apiBase"], s => { $("apiBaseInput").value = s.apiBase || ""; });
storage.get(["lang"], s => { lang = s.lang === "en" ? "en" : "ne"; translate(); screen("scan", 1); });
