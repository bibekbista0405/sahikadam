// SahiKadam popup — bilingual (English / Nepali)
const copy = {
  en: {
    kicker: "YOUR FRIENDLY FORM GUIDE",
    headline: 'Government forms,<br><em>made less confusing.</em>',
    intro: "Open any page, then let SahiKadam explain the form in plain words — one step at a time.",
    step1: "Open a form",
    step2: "Tap help",
    start: "Help me with this page",
    privacy: "Your answers stay on your device. Nothing is submitted for you.",
    tagline: "गल्ती हुनुअघि, सही कदम।"
  },
  ne: {
    kicker: "तपाईंको सरल फाराम सहयोगी",
    headline: 'सरकारी फाराम,<br><em>अब बुझ्न सजिलो।</em>',
    intro: "कुनै पृष्ठ खोल्नुहोस्, सहीकदमले फाराम सरल भाषामा बुझाउँछ — एक पटकमा एक कदम।",
    step1: "फाराम खोल्नुहोस्",
    step2: "सहयोग थिच्नुहोस्",
    start: "यो पृष्ठमा सहयोग गर्नुहोस्",
    privacy: "तपाईंको विवरण यही उपकरणमा रहन्छ। केही बुझाइँदैन।",
    tagline: "गल्ती हुनुअघि, सही कदम।"
  }
};

let lang = "en";
const $ = id => document.getElementById(id);
const storage = typeof chrome !== "undefined" && chrome.storage ? chrome.storage.local : {
  get: (_, cb) => cb({}),
  set: () => {}
};

function render() {
  document.querySelectorAll("[data-t]").forEach(el => {
    el.innerHTML = copy[lang][el.dataset.t] ?? el.dataset.t;
  });
  $("langLabel").textContent = lang === "en" ? "नेपाली" : "English";
  document.documentElement.lang = lang;
}

$("language").onclick = () => {
  lang = lang === "en" ? "ne" : "en";
  storage.set({ lang });
  render();
};

$("openPanel").onclick = async () => {
  if (typeof chrome === "undefined" || !chrome.sidePanel) return;
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    await chrome.sidePanel.open({ windowId: tab.windowId });
    window.close();
  } catch (e) {
    $("openPanel").querySelector(".arrow").textContent = "!";
  }
};

storage.get(["lang"], s => {
  lang = s.lang || "en";
  render();
});
