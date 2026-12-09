const copy = {
  en: { kicker: "YOUR FRIENDLY FORM GUIDE", headline: 'Government forms,<br><em>made less confusing.</em>', intro: "Open any page, then let SahiKadam explain the form in simple steps.", step1: "Open a government form", step2: "Tap \u201cHelp me here\u201d", step3: "Follow one step at a time", start: "Help me with this page", privacy: "Your answers stay on your device. Nothing is submitted for you.", tagline: "\u0917\u0932\u094d\u0924\u0940 \u0939\u0941\u0928\u0941\u0905\u0918\u093f, \u0938\u0939\u0940 \u0915\u0926\u092e\u0964" },
  ne: { kicker: "\u0924\u092a\u093e\u0908\u0902\u0915\u094b \u0938\u0930\u0932 \u092b\u093e\u0930\u093e\u092e \u0938\u0939\u092f\u094b\u0917\u0940", headline: '\u0938\u0930\u0915\u093e\u0930\u0940 \u092b\u093e\u0930\u093e\u092e,<br><em>\u0905\u092c \u092c\u0941\u091d\u094d\u0928 \u0938\u091c\u093f\u0932\u094b\u0964</em>', intro: "\u0915\u0941\u0928\u0948 \u092a\u0943\u0937\u094d\u0920 \u0916\u094b\u0932\u094d\u0928\u0941\u0939\u094b\u0938\u094d \u0930 \u0938\u0939\u0940\u0915\u0926\u092e\u0932\u093e\u0908 \u092b\u093e\u0930\u093e\u092e \u0938\u0930\u0932 \u092d\u093e\u0937\u093e\u092e\u093e \u092c\u0941\u091d\u093e\u0909\u0928 \u0926\u093f\u0928\u0941\u0939\u094b\u0938\u094d\u0964", step1: "\u0938\u0930\u0915\u093e\u0930\u0940 \u092b\u093e\u0930\u093e\u092e \u0916\u094b\u0932\u094d\u0928\u0941\u0939\u094b\u0938\u094d", step2: "\u201c\u092e\u0932\u093e\u0908 \u0938\u0939\u092f\u094b\u0917 \u0917\u0930\u094d\u0928\u0941\u0939\u094b\u0938\u094d\u201d \u0925\u093f\u091a\u094d\u0928\u0941\u0939\u094b\u0938\u094d", step3: "\u090f\u0915 \u092a\u091f\u0915\u092e\u093e \u090f\u0915\u094c\u091f\u093e \u0915\u0926\u092e \u091a\u093e\u0932\u094d\u0928\u0941\u0939\u094b\u0938\u094d", start: "\u092f\u094b \u092a\u0943\u0937\u094d\u0920\u092e\u093e \u092e\u0932\u093e\u0908 \u0938\u0939\u092f\u094b\u0917 \u0917\u0930\u094d\u0928\u0941\u0939\u094b\u0938\u094d", privacy: "\u0924\u092a\u093e\u0908\u0902\u0915\u094b \u0935\u093f\u0935\u0930\u0923 \u092f\u0939\u0940 \u0909\u092a\u0915\u0930\u0923\u092e\u093e \u0930\u0939\u0928\u094d\u091b\u0964 \u0924\u092a\u093e\u0908\u0902\u0915\u094b \u0938\u091f\u094d\u091f\u093e \u0915\u0947\u0939\u0940 \u092c\u0941\u091d\u093e\u0907\u0901\u0926\u0948\u0928\u0964", tagline: "\u0917\u0932\u094d\u0924\u0940 \u0939\u0941\u0928\u0941\u0905\u0918\u093f, \u0938\u0939\u0940 \u0915\u0926\u092e\u0964" }
};
let lang = "en";
const $ = id => document.getElementById(id);
function render() {
  document.querySelectorAll("[data-t]").forEach(el => el.innerHTML = copy[lang][el.dataset.t]);
  $("language").textContent = lang === "en" ? "\u0928\u0947\u092a\u093e\u0932\u0940" : "English";
  document.documentElement.lang = lang;
}
$("language").onclick = () => { lang = lang === "en" ? "ne" : "en"; chrome.storage.local.set({ lang }); render(); };
$("openPanel").onclick = async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  try { await chrome.sidePanel.open({ windowId: tab.windowId }); window.close(); }
  catch (e) { $("openPanel").lastElementChild.textContent = "!"; }
};
chrome.storage.local.get(["lang"], s => { lang = s.lang || "en"; render(); });
