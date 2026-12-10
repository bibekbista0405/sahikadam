// Thin client for the SahiKadam public API. Sends field metadata only:
// label, kind, required, disabled, options. Never values.
const API_TIMEOUT_MS = 5000;

async function apiBase() {
  try {
    const s = await chrome.storage.local.get(["apiBase"]);
    const v = typeof s.apiBase === "string" ? s.apiBase.trim().replace(/\/+$/, "") : "";
    if (/^https?:\/\/[^\s/]+$/.test(v)) return v;
  } catch (_) { /* outside extension context */ }
  return globalThis.SAHIKADAM_DEFAULT_API;
}

async function apiFetch(path, init) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), API_TIMEOUT_MS);
  try {
    const res = await fetch((await apiBase()) + path, { ...init, signal: ctrl.signal });
    if (!res.ok) throw new Error("HTTP " + res.status);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

function metadataOnly(fields) {
  return fields.slice(0, 100).map(f => ({
    id: f.id,
    label: String(f.label || "").slice(0, 200),
    kind: String(f.kind || "text"),
    required: !!f.required,
    disabled: !!f.disabled,
    options: Array.isArray(f.options) ? f.options.slice(0, 30) : undefined
  }));
}

async function resolvePortal(host) {
  const r = await apiFetch("/api/v1/portals/resolve?host=" + encodeURIComponent(host));
  return r && r.portal ? r.portal : null;
}

async function fetchGuidance(fields) {
  return apiFetch("/api/v1/guidance/next", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ fields: metadataOnly(fields) })
  });
}

// Offline fallback: the same rule set the server uses, bundled as rules.json
// (npm run rules:export). First matching rule wins, as on the server.
let localRulesPromise = null;

function compileRule(src) {
  if (!src || src.length > 500) return null;
  for (const flags of ["iu", "i"]) {
    try { return new RegExp(src, flags); } catch (_) { /* try next */ }
  }
  return null;
}

function loadLocalRules() {
  localRulesPromise ??= fetch(chrome.runtime.getURL("rules.json"))
    .then(r => r.json())
    .then(set => {
      const sorted = [...set.rules].sort((a, b) => a.order - b.order);
      return {
        fallback: sorted.find(r => r.key === "other"),
        rules: sorted.filter(r => r.key !== "other")
          .map(def => ({ def, inc: compileRule(def.include), exc: compileRule(def.exclude) }))
          .filter(r => r.inc)
      };
    });
  return localRulesPromise;
}

const KIND_FALLBACK = { email: "contact", tel: "contact", date: "date", file: "document" };

async function localGuidance(fields) {
  const set = await loadLocalRules();
  const guidance = fields.map(f => {
    const label = String(f.label || "").replace(/\s+/g, " ").trim();
    let def = label ? set.rules.find(r => r.inc.test(label) && !(r.exc && r.exc.test(label)))?.def : null;
    if (!def) def = set.rules.find(r => r.def.key === KIND_FALLBACK[f.kind])?.def || set.fallback;
    return {
      id: f.id, groupKey: def.key, titleEn: def.titleEn, titleNe: def.titleNe,
      whatItMeansEn: def.explanationEn, whatItMeansNe: def.explanationNe,
      checksEn: def.checksEn, checksNe: def.checksNe
    };
  });
  return { guidance };
}
