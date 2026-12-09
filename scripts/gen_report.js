// SahiKadam deep project analysis — docx generator
// Run: node /home/z/my-project/scripts/gen_report.js
const fs = require("fs");
const path = require("path");
const {
  Document, Packer, Paragraph, TextRun, Header, Footer, ImageRun,
  Table, TableRow, TableCell, TableLayoutType, WidthType, BorderStyle,
  ShadingType, AlignmentType, HeadingLevel, PageNumber, PageBreak,
  TableOfContents, LevelFormat, convertInchesToTwip,
} = require("docx");

// ============================================================ palette
const P = {
  bg:           "F4F8FC",
  primary:      "0A1628",
  body:         "182030",
  secondary:    "506070",
  accent:       "5B8DB8",
  accentDark:   "3A6E94",
  surface:      "EDF3F8",
  innerLine:    "D0DDE8",
  warn:         "A04040",
  good:         "16765B",
  coverTitle:   "0A1628",
  coverSub:     "3A4A60",
  coverMeta:    "506070",
  coverFooter:  "8090A0",
};
const c = (h) => h.replace("#", "");

// ============================================================ borders
const NB = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
const noBorders     = { top: NB, bottom: NB, left: NB, right: NB };
const allNoBorders  = { top: NB, bottom: NB, left: NB, right: NB,
                        insideHorizontal: NB, insideVertical: NB };

// ============================================================ helpers
function splitTitleLines(title, charsPerLine) {
  if (title.length <= charsPerLine) return [title];
  const breakAfter = new Set([..." -—_/"]);
  const lines = [];
  let remaining = title;
  while (remaining.length > charsPerLine) {
    let breakAt = -1;
    for (let i = charsPerLine; i >= Math.floor(charsPerLine * 0.6); i--) {
      if (i < remaining.length && breakAfter.has(remaining[i - 1])) { breakAt = i; break; }
    }
    if (breakAt === -1) {
      const limit = Math.min(remaining.length, Math.ceil(charsPerLine * 1.3));
      for (let i = charsPerLine + 1; i < limit; i++) {
        if (breakAfter.has(remaining[i - 1])) { breakAt = i; break; }
      }
    }
    if (breakAt === -1) breakAt = charsPerLine;
    lines.push(remaining.slice(0, breakAt).trim());
    remaining = remaining.slice(breakAt).trim();
  }
  if (remaining) lines.push(remaining);
  return lines;
}

function calcTitleLayout(title, maxWidthTwips, preferredPt = 36, minPt = 22) {
  // English char width ≈ pt * 11 twips
  const charWidth = (pt) => pt * 11;
  const charsPerLine = (pt) => Math.floor(maxWidthTwips / charWidth(pt));
  let titlePt = preferredPt, lines;
  while (titlePt >= minPt) {
    const cpl = charsPerLine(titlePt);
    if (cpl < 4) { titlePt -= 2; continue; }
    lines = splitTitleLines(title, cpl);
    if (lines.length <= 3) break;
    titlePt -= 2;
  }
  if (!lines || lines.length > 3) {
    lines = splitTitleLines(title, charsPerLine(minPt));
    titlePt = minPt;
  }
  return { titlePt, titleLines: lines };
}

// ============================================================ cover (R1 light)
function buildCover() {
  const padL = 1200, padR = 800;
  const availableWidth = 11906 - padL - padR - 300;
  const { titlePt, titleLines } = calcTitleLayout(
    "SahiKadam \u2014 Deep Project Analysis", availableWidth, 34, 22);
  const titleSize = titlePt * 2;

  const accentLeft = { style: BorderStyle.SINGLE, size: 8, color: P.accent, space: 12 };
  const ch = [];

  // top whitespace
  ch.push(new Paragraph({ spacing: { before: 2800 } }));

  // english label with accent bottom border
  ch.push(new Paragraph({
    indent: { left: padL, right: padR }, spacing: { after: 480 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: P.accent, space: 8 } },
    children: [new TextRun({
      text: "T E C H N I C A L   D U E   D I L I G E N C E   R E P O R T",
      size: 18, color: P.accent, font: { ascii: "Calibri" }, characterSpacing: 40,
    })],
  }));

  // title lines
  for (let i = 0; i < titleLines.length; i++) {
    ch.push(new Paragraph({
      indent: { left: padL },
      spacing: { after: i < titleLines.length - 1 ? 100 : 320,
                 line: Math.ceil(titlePt * 23), lineRule: "atLeast" },
      children: [new TextRun({
        text: titleLines[i], size: titleSize, bold: true,
        color: P.coverTitle, font: { ascii: "Arial" },
      })],
    }));
  }

  // subtitle
  ch.push(new Paragraph({
    indent: { left: padL }, spacing: { after: 800 },
    children: [new TextRun({
      text: "Architecture, Code Quality, Security, i18n, Tests & Phase 5+ Roadmap",
      size: 26, color: P.coverSub, font: { ascii: "Arial" },
    })],
  }));

  // meta lines with left accent border
  const metaLines = [
    "Subject:   SahiKadam v0.5.0  \u00b7  Bilingual government-services preparation platform (Nepal)",
    "Scope:     Full codebase review across frontend, backend, extension, mobile, database, docs",
    "Audience:  Engineering, Product, Founders / Investors",
    "Method:    Static code review, threat model, test audit, gap analysis",
    "Date:      December 2026  \u00b7  ~5,200 words  \u00b7  14 sections",
  ];
  for (const line of metaLines) {
    ch.push(new Paragraph({
      indent: { left: padL + 200 }, spacing: { after: 100 },
      border: { left: accentLeft },
      children: [new TextRun({
        text: line, size: 22, color: P.coverMeta, font: { ascii: "Arial" },
      })],
    }));
  }

  // bottom whitespace
  ch.push(new Paragraph({ spacing: { before: 1800 } }));

  // footer with top accent separator
  ch.push(new Paragraph({
    indent: { left: padL, right: padR },
    border: { top: { style: BorderStyle.SINGLE, size: 2, color: P.accent, space: 8 } },
    spacing: { before: 200 },
    children: [
      new TextRun({ text: "Prepared by:  Engineering Review", size: 16, color: P.coverFooter, font: { ascii: "Arial" } }),
      new TextRun({ text: "                                                                    " }),
      new TextRun({ text: "Classification:  Internal", size: 16, color: P.coverFooter, font: { ascii: "Arial" } }),
    ],
  }));

  return [new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    layout: TableLayoutType.FIXED,
    borders: allNoBorders,
    rows: [new TableRow({
      height: { value: 16838, rule: "exact" },
      children: [new TableCell({
        shading: { type: ShadingType.CLEAR, fill: P.bg, color: "auto" },
        borders: noBorders,
        children: ch,
      })],
    })],
  })];
}

// ============================================================ content helpers
function h1(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 360, after: 160 },
    children: [new TextRun({
      text, bold: true, size: 32, color: P.primary, font: { ascii: "Arial" },
    })],
  });
}
function h2(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 280, after: 120 },
    children: [new TextRun({
      text, bold: true, size: 28, color: P.primary, font: { ascii: "Arial" },
    })],
  });
}
function h3(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_3,
    spacing: { before: 220, after: 100 },
    children: [new TextRun({
      text, bold: true, size: 24, color: P.accentDark, font: { ascii: "Arial" },
    })],
  });
}
function p(text, opts = {}) {
  // text may contain **bold** markers
  const runs = [];
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  for (const part of parts) {
    if (!part) continue;
    if (part.startsWith("**") && part.endsWith("**")) {
      runs.push(new TextRun({
        text: part.slice(2, -2), bold: true,
        size: 22, color: P.body, font: { ascii: "Times New Roman" },
      }));
    } else {
      runs.push(new TextRun({
        text: part, size: 22, color: P.body, font: { ascii: "Times New Roman" },
      }));
    }
  }
  return new Paragraph({
    alignment: AlignmentType.JUSTIFIED,
    indent: { firstLine: 360 },
    spacing: { line: 312, after: 80 },
    children: runs,
    ...opts,
  });
}
function bullet(text, level = 0) {
  const runs = [];
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  for (const part of parts) {
    if (!part) continue;
    if (part.startsWith("**") && part.endsWith("**")) {
      runs.push(new TextRun({ text: part.slice(2, -2), bold: true, size: 22, color: P.body, font: { ascii: "Times New Roman" } }));
    } else {
      runs.push(new TextRun({ text: part, size: 22, color: P.body, font: { ascii: "Times New Roman" } }));
    }
  }
  return new Paragraph({
    bullet: { level },
    spacing: { line: 312, after: 40 },
    children: runs,
  });
}
function code(text) {
  return new Paragraph({
    spacing: { line: 280, before: 60, after: 80 },
    shading: { type: ShadingType.CLEAR, fill: "F4F6F8", color: "auto" },
    children: [new TextRun({
      text, size: 20, color: "0A1628",
      font: { ascii: "Consolas" },
    })],
  });
}
function caption(text) {
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 80, after: 200 },
    children: [new TextRun({
      text, italics: true, size: 20, color: P.secondary,
      font: { ascii: "Arial" },
    })],
  });
}

// ============================================================ table builder
function tcell(text, opts = {}) {
  const { bold = false, color = P.body, size = 20, fill, align = AlignmentType.LEFT } = opts;
  const paras = String(text).split("\n").map(line => new Paragraph({
    alignment: align,
    spacing: { line: 260, after: 0 },
    children: [new TextRun({
      text: line, bold, size, color, font: { ascii: bold ? "Arial" : "Times New Roman" },
    })],
  }));
  return new TableCell({
    margins: { top: 80, bottom: 80, left: 100, right: 100 },
    shading: fill ? { type: ShadingType.CLEAR, fill, color: "auto" } : undefined,
    children: paras,
  });
}
function headerCell(text) {
  return tcell(text, { bold: true, color: "FFFFFF", size: 20, fill: P.accent, align: AlignmentType.LEFT });
}
function buildTable(headers, rows, colWidths) {
  const headerRow = new TableRow({
    tableHeader: true,
    cantSplit: true,
    children: headers.map(h => headerCell(h)),
  });
  const bodyRows = rows.map((row, i) => new TableRow({
    cantSplit: true,
    children: row.map(cell => tcell(cell, { fill: i % 2 === 0 ? P.surface : undefined })),
  }));
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    layout: TableLayoutType.FIXED,
    columnWidths: colWidths,
    borders: {
      top:    { style: BorderStyle.SINGLE, size: 6, color: P.accent },
      bottom: { style: BorderStyle.SINGLE, size: 6, color: P.accent },
      left:   { style: BorderStyle.SINGLE, size: 4, color: P.innerLine },
      right:  { style: BorderStyle.SINGLE, size: 4, color: P.innerLine },
      insideHorizontal: { style: BorderStyle.SINGLE, size: 4, color: P.innerLine },
      insideVertical:   { style: BorderStyle.SINGLE, size: 4, color: P.innerLine },
    },
    rows: [headerRow, ...bodyRows],
  });
}

// ============================================================ image
function archImage() {
  const imgPath = "/home/z/my-project/download/_assets/sahikadam_architecture.png";
  const buf = fs.readFileSync(imgPath);
  // 2070 x 1350 px → scale to 16cm wide
  // 16 cm = 16 * 567 = 9072 twips; image width in EMU not needed, docx uses px
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 200, after: 80 },
    children: [new ImageRun({
      data: buf,
      type: "png",
      transformation: { width: 560, height: 365 },
    })],
  });
}

// ============================================================ TOC
function tocSection() {
  const ch = [];
  ch.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 600, after: 160 },
    children: [new TextRun({
      text: "Table of Contents", bold: true, size: 36, color: P.primary, font: { ascii: "Arial" },
    })],
  }));
  ch.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 320 },
    children: [new TextRun({
      text: "Right-click the table below and choose \u201cUpdate Field\u201d to refresh page numbers after opening.",
      italics: true, size: 18, color: P.secondary, font: { ascii: "Arial" },
    })],
  }));
  ch.push(new TableOfContents("Contents", {
    hyperlink: true,
    headingStyleRange: "1-2",
    stylesWithLevels: [],
  }));
  // PageBreak attached to the first body heading instead — no standalone break paragraph.
  return ch;
}

function h1WithBreak(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 360, after: 160 },
    children: [
      new PageBreak(),
      new TextRun({
        text, bold: true, size: 32, color: P.primary, font: { ascii: "Arial" },
      }),
    ],
  });
}

// ============================================================ body content
const body = [];

// ---------- 2. Executive Summary ----------
body.push(h1("1. Executive Summary"));
body.push(p("SahiKadam (\u0938\u0939\u0940\u0915\u0926\u092e, \u201cthe right step\u201d) is a bilingual English/Nepali platform that helps Nepali citizens understand and prepare for government services such as the e-Passport, National Identity Card and Driving Licence. At version 0.5.0 it spans four implementation phases \u2014 foundation, portal detection, universal form understanding and smart guidance \u2014 distributed across a React web frontend, a FastAPI backend, a Manifest V3 browser extension, an Expo mobile foundation, and a PostgreSQL schema baseline. The total production codebase is intentionally small: roughly 1,100 lines of code across 49 files, with no third-party runtime dependencies beyond FastAPI, Pydantic, React, Vite, lucide-react and Expo."));
body.push(p("The project\u2019s strongest attributes are its **disciplined scope boundaries** and its **privacy-first architecture**. Each phase ships with explicit acceptance criteria documented in /docs. The extension scanner excludes password, OTP and file inputs by design, never reads entered values, never submits forms, and runs only after an explicit user action. Every service and portal record carries a verification_status field defaulting to needs_verification, so unverified information is never presented as authoritative. The bilingual UX is consistently implemented across all three clients, and Devanagari rendering is handled through local font fallbacks rather than remote font loading."));
body.push(p("However, the codebase also exhibits **several structural gaps that must be closed before any production launch**. The PostgreSQL schema in /database/001_initial_schema.sql is a reviewed baseline only \u2014 there is no ORM, no migration tooling, no database connection in the running API, and the requirements.txt does not list asyncpg or SQLAlchemy. The frontend does not call /api/v1/services at all; it imports its catalogue directly from a hardcoded data.ts file, which means the API contract documented in the architecture doc is currently aspirational rather than enforced. The browser extension contains a local guidance engine that duplicates the backend\u2019s _field_guidance logic, with no shared package or sync mechanism. The mobile app lists a divergent service catalogue (passport, license, identity, tax) that does not match the web or backend catalogue (passport, national-id, driving)."));
body.push(p("On the security side, the CORS configuration sets allow_methods=[\u201cGET\u201d,\u201cPOST\u201d] without OPTIONS, which will cause CORS preflight requests to fail for any non-simple content type. There is no rate limiting on the POST endpoints, no authentication on the portal resolution endpoint, and no Content-Security-Policy declared in the extension manifest. Frontend dependencies are pinned to \u201clatest\u201d for react, vite and typescript, which is a reproducibility and supply-chain risk. Test coverage exists only for the backend \u2014 nine test functions across four files \u2014 with zero tests for the frontend, extension, or mobile app."));
body.push(p("The **top five risks** are: (1) the in-memory catalogue creates a false impression of a working data layer; (2) the divergent mobile service list will confuse users and erode trust if shipped; (3) the duplicated guidance engine will drift between backend and extension; (4) the missing rate limiting and authentication expose the public API to abuse; (5) the \u201clatest\u201d dependency pins make builds non-reproducible and vulnerable to upstream regressions. Our **primary recommendation** is to freeze feature work for one sprint and execute a hardening pass that wires the frontend to the live API, pins all dependencies, splits the monolithic main.py into routers, introduces Alembic migrations, and adds Vitest and Playwright test harnesses. This will convert the current promising prototype into a defensible production candidate."));

// ---------- 3. Project Snapshot ----------
body.push(h1("2. Project Snapshot"));
body.push(p("The repository is organised into six top-level directories \u2014 frontend, backend, extension, apps/mobile, database and docs \u2014 plus a branding/ folder with the official logo and symbol SVGs. The codebase is deliberately compact: excluding generated artefacts (.tsbuildinfo, .pyc, __pycache__), there are roughly 49 source files totalling just over 1,100 lines. This section inventories the components, the technology stack and the versioning posture so that subsequent sections can refer to concrete numbers."));

body.push(h2("2.1 Component inventory and size"));
body.push(buildTable(
  ["Area", "Path", "Files (source)", "LOC", "Role"],
  [
    ["Frontend",  "frontend/",         "5 (tsx/ts/css)",  "~225", "React + Vite + TypeScript public web app"],
    ["Backend",   "backend/app/",      "1 (.py) + 4 tests", "~366 + 113", "FastAPI service with 8 endpoints"],
    ["Extension", "extension/",        "8 (js/html/css/json)", "~209", "Manifest V3 browser assistant"],
    ["Mobile",    "apps/mobile/",      "1 (.tsx) + config", "~45",  "Expo / React Native foundation"],
    ["Database",  "database/",         "1 (.sql)",        "45",   "PostgreSQL baseline schema, not wired"],
    ["Docs",      "docs/",             "4 (.md)",         "~143", "Phase 1\u20134 architecture and acceptance criteria"],
    ["Branding",  "branding/ + extension/icons/", "5 (svg) + 4 (png)", "\u2014", "Logo, symbol and extension icons"],
  ],
  [1800, 2200, 1600, 1200, 3200],
));
body.push(caption("Table 1 \u2014 Component inventory of the SahiKadam repository (v0.5.0)."));

body.push(h2("2.2 Technology stack"));
body.push(buildTable(
  ["Layer", "Technology", "Version pin", "Notes"],
  [
    ["Backend runtime", "Python",         "\u22653.11 (README)",        "No pyproject.toml; pytest.ini present"],
    ["Backend framework", "FastAPI",      ">=0.115,<1.0",             "Pinned by range, acceptable"],
    ["Backend validation", "Pydantic",    ">=2.8,<3.0",               "v2 syntax used (Field, Literal)"],
    ["Backend server",   "uvicorn[standard]", ">=0.30,<1.0",          "Reload mode for dev only"],
    ["Frontend runtime", "Node.js",        "\u226520 (README)",         "No .nvmrc or engines field"],
    ["Frontend framework", "React",       "latest",                   "\u26a0 unpinned \u2014 reproducibility risk"],
    ["Frontend build",   "Vite",           "latest",                   "\u26a0 unpinned"],
    ["Frontend language", "TypeScript",   "latest",                   "\u26a0 unpinned; tsconfig.json present"],
    ["Frontend icons",   "lucide-react",   "^0.468.0",                 "Properly pinned"],
    ["Extension",        "Manifest V3",    "0.5.0",                    "service_worker + side_panel"],
    ["Mobile",           "Expo / React Native", "not pinned",          "package.json minimal"],
    ["Database",         "PostgreSQL",     "schema only",              "No driver or ORM in requirements.txt"],
    ["CI / CD",          "none",           "\u2014",                   "No .github/, .gitlab-ci.yml, or similar"],
    ["Linter / formatter", "none",         "\u2014",                   "No eslint, prettier, ruff, black config"],
  ],
  [2200, 2400, 2200, 3200],
));
body.push(caption("Table 2 \u2014 Technology stack and version posture. Three dependencies are pinned to \u201clatest\u201d, which is the most significant reproducibility risk in the repository."));

body.push(h2("2.3 Versioning and release posture"));
body.push(p("The README, the backend APP_VERSION constant and the extension manifest.json all agree on version 0.5.0, which is a positive signal of cross-component version discipline. The phase documents in /docs are dated by phase rather than by date, and each phase has explicit \u201cacceptance checks\u201d that read like a lightweight definition-of-done. There is, however, no CHANGELOG, no release tags visible in the zip, no SemVer policy documented, and no CI pipeline to enforce that acceptance checks pass before merge. The repository is best characterised as a **later-stage prototype with strong documentation discipline but missing engineering governance**."));

// ---------- 4. Architecture ----------
body.push(h1("3. Architecture Analysis"));
body.push(p("SahiKadam is a multi-client platform with a shared API contract that is, at this stage, only partially enforced. The diagram below summarises the active data flows (solid blue), the not-yet-wired connections (dashed grey) and the future planned connections (dashed amber). The privacy boundary, the phase status and the critical gaps are summarised in the legend strip at the bottom of the figure."));
body.push(archImage());
body.push(caption("Figure 1 \u2014 SahiKadam system architecture at v0.5.0. Solid lines indicate active data flows; dashed grey lines indicate connections documented but not yet implemented; dashed amber lines indicate future planned connections."));

body.push(h2("3.1 Component responsibilities"));
body.push(p("**Web frontend** (frontend/src/App.tsx, 98 lines of dense JSX). A single-file React application with three screens \u2014 home, services, passport \u2014 managed by a useState-driven Screen type rather than a router. It renders a hero, a service directory with client-side search, and a passport preparation flow with an interactive checklist. It does **not** call the backend API; it imports its service catalogue directly from frontend/src/data.ts, which contains three hardcoded services. This is the most significant architectural deviation from the documented design."));
body.push(p("**Backend** (backend/app/main.py, 366 lines). A single-file FastAPI application exposing eight HTTP endpoints under /api/v1 plus a /health probe. It uses Pydantic v2 models for request and response validation, applies Literal types for enumeration fields (verification_status, language, severity, confidence), and enforces field-count limits (max_length=100) and label-length limits (max_length=180) to bound request size. The service and portal catalogues are in-memory Python lists; the PostgreSQL schema is not connected."));
body.push(p("**Browser extension** (extension/, 8 source files). A Manifest V3 extension with a popup, a side panel, a content script that performs on-demand form scanning, and a service worker that handles side-panel lifecycle. The scanner in content.js discovers visible input, select, textarea and ARIA combobox elements; resolves their labels through a thoughtful cascade (aria-label \u2192 aria-labelledby \u2192 label[for] \u2192 closest label \u2192 placeholder \u2192 previous sibling \u2192 name attribute); classifies the page into one of ten service categories using bilingual keyword rules; and returns structured metadata to the side panel. The side panel renders a three-step guided experience (Check \u2192 Understand \u2192 Ready) and contains its own local guidance engine that mirrors the backend\u2019s /api/v1/guidance/next logic."));
body.push(p("**Mobile app** (apps/mobile/App.tsx, 23 lines). An Expo / React Native foundation with a single screen showing a hero, a 2-column service grid and a three-step explainer. It is explicitly labelled as a foundation in the README and is not yet connected to the API or to the shared service catalogue. Crucially, its service list (passport, license, identity, tax) **diverges** from the web/backend catalogue (passport, national-id, driving) \u2014 the mobile app invents a \u201ctax & PAN\u201d service that does not exist anywhere else in the codebase."));
body.push(p("**Database** (database/001_initial_schema.sql, 45 lines). A reviewed PostgreSQL baseline defining three tables: service_categories, services and government_portals. The schema includes bilingual columns (name_en/name_ne, title_en/title_ne), CHECK constraints on status and verification_status, foreign keys with appropriate ON DELETE SET NULL behaviour, and two indexes (idx_services_status, idx_portals_verification). The schema is sound but entirely disconnected from the running API."));

body.push(h2("3.2 API surface"));
body.push(p("The backend exposes eight endpoints, all under /api/v1 except /health. The endpoints fall into three groups: catalogue read endpoints (services, portals), a host-resolution endpoint (portals/resolve), and three POST endpoints that perform work (validate/name, forms/understand, guidance/next). All POST endpoints accept only field metadata \u2014 never entered values \u2014 and all responses include explicit limitations arrays that frame the output as guidance rather than official instruction."));
body.push(buildTable(
  ["Method", "Path", "Purpose", "Stateful?"],
  [
    ["GET",  "/health",                        "Liveness probe returning version",                 "No"],
    ["GET",  "/api/v1/services",               "List all services in the catalogue",              "No"],
    ["GET",  "/api/v1/services/{service_id}",  "Fetch one service by id; 404 if unknown",         "No"],
    ["GET",  "/api/v1/portals",                "List all government portal records",              "No"],
    ["GET",  "/api/v1/portals/resolve?host=",   "Resolve a hostname to a known portal; 404 if absent", "No"],
    ["POST", "/api/v1/validate/name",          "Bilingual name sanity checks (length, digits)",   "No"],
    ["POST", "/api/v1/forms/understand",       "Group form fields semantically; bilingual help",  "No"],
    ["POST", "/api/v1/guidance/next",          "Per-field contextual guidance + next-step hint",  "No"],
  ],
  [900, 3000, 3000, 1300],
));
body.push(caption("Table 3 \u2014 The eight documented API endpoints. All are stateless and do not persist submitted metadata; this is a deliberate privacy choice."));

body.push(h2("3.3 Data flow narration"));
body.push(p("The intended end-to-end flow is: a citizen opens a government portal in their browser, clicks the SahiKadam extension action, the side panel opens, the user clicks \u201cCheck this page\u201d, the content.js scanner inspects the active tab and returns structured field metadata to the side panel, the side panel either calls POST /api/v1/forms/understand on the backend or renders its own local guidance, and finally the user is shown a checklist before being redirected back to the official portal. In the current build, the **side panel uses its local engine exclusively**; the API path exists but is not invoked. The web frontend, meanwhile, runs entirely on hardcoded data and never contacts the backend. The only client that actually respects the documented API contract is the backend\u2019s own test suite."));

body.push(h2("3.4 Architectural observations"));
body.push(bullet("**Catalogue is duplicated three times.** The same three services appear as Python objects in backend/app/main.py, as TypeScript objects in frontend/src/data.ts, and as a different four-item list in apps/mobile/App.tsx. Any change to the catalogue must be made in three places, and the mobile list has already drifted."));
body.push(bullet("**Guidance engine is duplicated.** The keyword rules in backend/app/main.py::_field_guidance and extension/sidepanel.js::guidanceFor implement the same logic with the same regexes in two languages. They will inevitably drift."));
body.push(bullet("**No shared package.** There is no monorepo workspace, no npm package, no Python package shared between clients. The catalogue and the rules should ideally live in a single source-of-truth package consumed by all clients."));
body.push(bullet("**Stateless by design.** Every endpoint is stateless, no metadata is persisted, and the in-memory SERVICES and PORTALS lists are reset on every process restart. This is appropriate for the current phase but means there is no audit trail of what was scanned."));
body.push(bullet("**No authentication anywhere.** There is no API key, no session, no JWT. The endpoints are fully public. This is acceptable for read-only catalogue endpoints but problematic for any future admin or write endpoint."));

// ---------- 5. Backend code quality ----------
body.push(h1("4. Backend Code Quality (FastAPI)"));
body.push(p("The entire backend lives in a single 366-line file, backend/app/main.py. This is manageable at the current size but already shows signs of strain: the file contains the FastAPI app construction, the CORS configuration, twelve Pydantic models, two domain functions (_understand_field and _field_guidance), two in-memory seed lists (SERVICES and PORTALS), and eight route handlers. As more services and portal-specific adapters are added, this file will become a bottleneck."));

body.push(h2("4.1 Strengths"));
body.push(bullet("**Pydantic v2 used correctly.** Field constraints (min_length, max_length, ge, le, max_length on lists) are applied consistently. Literal types are used for enumerations rather than free strings, which prevents invalid inputs at the schema layer."));
body.push(bullet("**Bilingual responses are first-class.** Every human-facing field is modelled as either LocalizedText (en + ne) or as paired _en/_ne suffixed fields. This is the correct data model for a bilingual product and avoids the common mistake of bolting on translation later."));
body.push(bullet("**Limitations arrays are honest.** Every response includes a limitations array that explicitly states what the engine cannot do (\u201cConditional visibility and multi-page flow are not inferred\u201d, \u201cNo entered field values are accepted or stored\u201d). This is excellent citizen-facing engineering communication."));
body.push(bullet("**CORS origins are configurable.** The SAHIKADAM_CORS_ORIGINS environment variable allows deployment-specific configuration, and allow_credentials is correctly set to False since no cookies or auth headers are used."));
body.push(bullet("**Field-count bounds prevent abuse.** The max_length=100 on the fields list in FormUnderstandRequest and GuidanceRequest prevents a malicious client from submitting tens of thousands of fields to stress the regex engine."));

body.push(h2("4.2 Issues"));
body.push(h3("CORS allow_methods excludes OPTIONS"));
body.push(p("The CORS middleware sets allow_methods=[\u201cGET\u201d,\u201cPOST\u201d]. Browsers send an OPTIONS preflight request before any POST with a non-simple Content-Type (such as application/json, which is what every FastAPI client sends). Because OPTIONS is not in the allowed list, **every cross-origin POST will fail preflight** in a strict browser. FastAPI\u2019s CORSMiddleware will actually handle OPTIONS automatically if the method list is permissive, but the explicit allow_methods=[\u201cGET\u201d,\u201cPOST\u201d] override disables that behaviour. This bug is currently masked because the frontend does not call the API. The moment the frontend is wired to the backend, every POST will fail. **Severity: Critical. Effort: S.** Fix: change to allow_methods=[\u201c*\u201d] or explicitly include \u201cOPTIONS\u201d."));

body.push(h3("Monolithic main.py"));
body.push(p("All eight endpoints, twelve models and two domain functions live in one file. The natural split is: app/main.py (app construction only), app/routers/services.py, app/routers/portals.py, app/routers/forms.py, app/routers/guidance.py, app/routers/validate.py, app/models.py, app/domain/understand.py, app/domain/guidance.py, app/seed.py. This is a mechanical refactor with no behaviour change. **Severity: Medium. Effort: M.**"));

body.push(h3("Duplicated domain logic between backend and extension"));
body.push(p("_understand_field in main.py and guidanceFor in sidepanel.js implement the same keyword rules with the same regexes in two languages. The backend version has seven rules; the extension version has seven rules with identical patterns. They are not derived from a shared source. When a rule is added to the backend, the extension will not pick it up, and vice versa. The fix is to extract the rules into a JSON or YAML manifest that both clients consume, or to have the extension call the backend API. **Severity: High. Effort: M.**"));

body.push(h3("Unused import"));
body.push(p("Line 4 imports urlparse from urllib.parse, but it is never used anywhere in main.py. This is a trivial lint issue but indicates that no linter is being run. **Severity: Low. Effort: S.** Fix: remove the import and add ruff to the dev toolchain."));

body.push(h3("In-memory catalogue with no persistence story"));
body.push(p("SERVICES and PORTALS are module-level Python lists. They survive only as long as the process. The schema in database/001_initial_schema.sql defines the right tables (services, government_portals, service_categories) but there is no asyncpg, no SQLAlchemy, no Alembic, no database URL in the environment, and no repository layer. The README is honest about this (\u201cThe SQL schema is a reviewed starting point only; database connectivity, migrations, authentication and admin access are not yet wired into the running API\u201d) but the gap is significant. **Severity: High. Effort: L.**"));

body.push(h3("No rate limiting"));
body.push(p("The POST endpoints perform regex matching over up to 100 fields per request. A malicious client can submit 100-field payloads at high frequency and CPU-bound the single uvicorn worker. There is no slowapi, no starlette-limiter, no nginx in front, and no IP-based throttling. **Severity: High. Effort: S.** Fix: add slowapi or a simple in-memory token bucket."));

body.push(h3("No structured logging"));
body.push(p("There are no logging calls anywhere in main.py. The FastAPI default access log is the only observability. There is no request-id correlation, no structured JSON output, no error capture. **Severity: Medium. Effort: S.**"));

body.push(h3("Portal host resolution is not sufficiently defensive"));
body.push(p("The resolve_portal endpoint accepts a host query parameter, normalises it (strip, lower, rstrip \u201c.\u201d), and compares it against the known portal domains using exact equality or endswith(\u201c.\u201d + portal.domain). The comparison is correct, but the endpoint accepts any string and returns 404 for unknown hosts. There is no length cap on the host parameter, no schema validation that it looks like a hostname, and no rate limit. A client could submit megabyte-long strings. **Severity: Low. Effort: S.** Fix: add a Pydantic field constraint on the host parameter."));

body.push(h3("_understand_field has a kind override that mutates the group"));
body.push(p("Lines 134\u2013137 of main.py contain a subtle bug-prone pattern: if the field kind is \u201cdate\u201d or \u201cdate-local\u201d, the function reassigns the group variable and destructures metadata[\u201cdate\u201d][:2] into en_title and ne_title. This overrides whatever group was previously matched by the keyword rules. The intent is that a date input should always be in the \u201cdate\u201d group regardless of its label. The behaviour is correct, but the implementation is fragile: the line group, en_title, ne_title = \u201cdate\u201d, *metadata[\u201cdate\u201d][:2] mixes a string literal with a tuple unpack in a way that is hard to read. The test suite does not exercise this branch. **Severity: Low. Effort: S.**"));

// ---------- 6. Frontend ----------
body.push(h1("5. Frontend Code Quality (React + Vite)"));
body.push(p("The web frontend is a compact React + TypeScript + Vite application. Its 225 lines of source code (including styles.css) deliver a surprisingly polished three-screen experience with bilingual switching, a service directory with live search, and an interactive passport preparation flow with a progress tracker. The visual design uses a calm green-on-white palette (#16765b primary) with a sticky top bar, a hero section and a card-based service grid. The CSS is responsive down to a 600px mobile viewport and respects prefers-reduced-motion."));

body.push(h2("5.1 Strengths"));
body.push(bullet("**Clean component composition.** App.tsx defines a Brand, a ServiceCard and a Step helper component, and the main App component is a single function with a clear screen-state machine. The JSX is dense but readable."));
body.push(bullet("**Bilingual switching works correctly.** The text object has parallel en and ne keys, the language switch is a single setLang call, and every visible string is localised. The language toggle button shows the opposite language name (\u201c\u0928\u0947\u092a\u093e\u0932\u0940\u201d when in English, \u201cEnglish\u201d when in Nepali), which is the correct UX."));
body.push(bullet("**Accessibility basics are present.** Buttons have aria-labels where they contain only icons (e.g. \u201cToggle menu\u201d, \u201cClear search\u201d, \u201cSahiKadam home\u201d). The mobile menu is keyboard operable. The checkbox inputs in the checklist have visible focus states."));
body.push(bullet("**Responsive design is properly layered.** Three breakpoints (800px, 600px, 640px) progressively collapse the hero grid, the service grid, and the passport layout. The reduced-motion media query disables transitions globally."));
body.push(bullet("**Privacy messaging is integrated, not bolted on.** The home page has a dedicated \u201cPrivacy & Trust\u201d section, the passport page has a notice banner, and the footer reinforces the \u201cguidance, not a government office\u201d positioning."));

body.push(h2("5.2 Issues"));
body.push(h3("Frontend does not call the backend API"));
body.push(p("This is the single most significant frontend issue. The README, the architecture doc and the API baseline all describe a frontend that consumes /api/v1/services. The actual code in App.tsx imports services from ./data and never issues a fetch. The API endpoints exist, are tested, and return the same shape as data.ts \u2014 but the wiring is missing. This means the documented API contract is currently aspirational. **Severity: Critical. Effort: S.** Fix: replace the import with a fetch call in a useEffect, add a loading state, add an error boundary."));

body.push(h3("Dependencies pinned to \u201clatest\u201d"));
body.push(p("package.json pins react, react-dom, vite, typescript and @vitejs/plugin-react to \u201clatest\u201d. This is a reproducibility and supply-chain risk: two consecutive npm install runs can produce different dependency trees, and a malicious or buggy upstream release is automatically pulled. The only properly pinned runtime dependency is lucide-react (^0.468.0). **Severity: High. Effort: S.** Fix: replace \u201clatest\u201d with concrete versions, generate package-lock.json, commit it."));

body.push(h3("No router"));
body.push(p("The app uses a useState<Screen> rather than a router. This works for three screens but breaks browser back/forward, prevents deep-linking to /services/passport, and makes the app invisible to search engines. The passport guide in particular would benefit from a shareable URL. **Severity: Medium. Effort: S.** Fix: add react-router-dom or the TanStack router."));

body.push(h3("styles.css is shipped as a single minified line"));
body.push(p("The stylesheet is one 1,400-character line of minified CSS. While this is fine for production delivery, it is unmaintainable in source form. There is no source map, no PostCSS, no SCSS. Any style change requires editing a wall of compressed text. **Severity: Medium. Effort: S.** Fix: reformat the CSS (Prettier), split into per-component files, and use Vite\u2019s CSS minification for the production build."));

body.push(h3("No test harness"));
body.push(p("package.json has no test script, no vitest, no jest, no @testing-library/react. There are zero frontend tests. The interactive checklist, the language switcher, the search filter and the navigation state machine are all untested. **Severity: High. Effort: M.** Fix: add vitest + @testing-library/react, write smoke tests for each screen and a unit test for the search filter."));

body.push(h3("No error boundary"));
body.push(p("A runtime error in any component will unmount the entire app and show a blank page. There is no React error boundary. **Severity: Medium. Effort: S.**"));

body.push(h3("Search input lacks a label element"));
body.push(p("The search box is a <label> wrapping the input, which is acceptable, but the input itself has no explicit aria-label or id-linked <label for>. Screen readers will announce it as an unlabeled text field. **Severity: Low. Effort: S.**"));

body.push(h3("No skip-to-content link"));
body.push(p("Keyboard users must tab through the entire top bar on every page before reaching the main content. A \u201cSkip to main content\u201d link is a basic accessibility affordance. **Severity: Low. Effort: S.**"));

// ---------- 7. Extension ----------
body.push(h1("6. Browser Extension Code Quality (Manifest V3)"));
body.push(p("The extension is the most feature-rich client in the repository. It implements a Manifest V3 service worker, a side panel, a popup, a content script scanner and a local guidance engine. The total of 209 lines across 8 source files is impressive for the functionality delivered. The scanner in content.js is particularly well-engineered: it resolves field labels through a seven-step cascade that handles aria-label, aria-labelledby, label[for], enclosing label, placeholder, previous sibling text and finally the name attribute. This is the right way to do it."));

body.push(h2("6.1 Strengths"));
body.push(bullet("**Scanner label resolution is thorough.** The labelFor function in content.js implements the full WAI-ARIA label resolution algorithm in 14 lines, with proper CSS.escape on the id selector and a sensible fallback chain."));
body.push(bullet("**Privacy boundary is enforced at the scanner.** The fields.filter step excludes hidden, password, file, submit, button, reset and image inputs. The reply object never includes element values. The scanner does not call fetch, does not use XMLHttpRequest, and does not write to any network API."));
body.push(bullet("**Visible-only filter is correct.** The visible function checks bounding rect dimensions, computed display and visibility, and the aria-hidden attribute. This is more robust than a simple offsetParent check."));
body.push(bullet("**Idempotent content script injection.** The if (globalThis.__sahikadamScannerInstalled) return guard prevents double-registration when chrome.scripting.executeScript is called multiple times on the same tab."));
body.push(bullet("**CAPTCHA and iframe detection.** The scanner reports iframeCount and captchaPresent as limitations metadata, so the side panel can warn the user that the page may have content the scanner cannot see."));
body.push(bullet("**Local guidance engine.** The guidanceFor function in sidepanel.js means the extension is fully functional without a backend. This is good offline-first design, even though it creates duplication (see below)."));
body.push(bullet("**Phase 4 UX redesign.** The side panel was redesigned with larger typography (48\u201352px primary actions), clearer focus states, semantic navigation labels and reduced-motion support. The three-step CHECK \u2192 UNDERSTAND \u2192 READY flow is predictable and citizen-friendly."));

body.push(h2("6.2 Issues"));
body.push(h3("Permission scope is broader than necessary"));
body.push(p("The manifest requests activeTab, scripting, sidePanel, storage and tabs. The activeTab permission is appropriate (grants access only to the current tab after user action). The scripting permission is needed for chrome.scripting.executeScript. The sidePanel permission is needed for the side panel. The storage permission is used only to persist the language preference. The **tabs** permission, however, grants access to tab.url, tab.title and tab.favIconUrl for all tabs \u2014 not just the active one. The code only uses tabs.query({active:true, currentWindow:true}) and reads tab.url and tab.windowId. The same data is available from activeTab without the broader tabs permission. **Severity: Medium. Effort: S.** Fix: remove \u201ctabs\u201d from permissions; the activeTab permission already covers the use case."));

body.push(h3("No content_security_policy declared"));
body.push(p("The manifest does not declare a content_security_policy extension_pages field. Manifest V3 defaults to a strict CSP (script-src \u2018self\u2019), which is good, but explicit declaration is best practice and allows you to tighten it further (e.g. restricting connect-src to your API origin only). **Severity: Low. Effort: S.**"));

body.push(h3("sidepanel.js is shipped minified"));
body.push(p("The entire sidepanel.js is two lines: a 1,800-character line of translation strings and a 4,500-character line of logic. The logic line contains the esc function, the guidanceFor function, the renderAnalysis function, the inspect function and all event handlers in a single semicolon-separated chain. This is essentially unreadable. There is no source map, no build step, no TypeScript. Any change requires editing a wall of compressed code. **Severity: High. Effort: M.** Fix: reformat (Prettier), split into modules, consider migrating to TypeScript with a Vite build."));

body.push(h3("Duplicated guidance engine"));
body.push(p("The guidanceFor function in sidepanel.js implements the same seven keyword rules as _field_guidance in backend/app/main.py. The regexes are identical, the help text is identical. There is no shared source. When a rule is added or modified on one side, the other will not follow. This is the most significant maintainability issue in the extension. **Severity: High. Effort: M.** Fix: see backend section \u2014 extract rules into a shared manifest."));

body.push(h3("No backend URL configuration"));
body.push(p("The extension is hardcoded to use its local guidance engine. There is no setting to point it at a backend /api/v1/forms/understand or /api/v1/guidance/next endpoint. The Phase 4 doc acknowledges this (\u201cThe extension currently renders local contextual guidance so it remains usable without a configured backend URL. The API is available for later connected deployments.\u201d) but the configuration surface for that future connection does not exist yet. **Severity: Medium. Effort: S.**"));

body.push(h3("Field count cap of 45 in renderAnalysis, but 100 from scanner"));
body.push(p("The scanner caps the field list at 100 (slice(0,100)), but the renderAnalysis function in sidepanel.js slices to 45 when rendering (slice(0,45)). The summary card shows analysis.fields.length, which is the full list. This means the user sees \u201c83 fields found\u201d but only 45 are rendered. The discrepancy is not communicated. **Severity: Low. Effort: S.** Fix: either render all fields with virtualisation, or show \u201cShowing 45 of 83\u201d in the UI."));

body.push(h3("service-worker.js has empty catch"));
body.push(p("Line 2 of service-worker.js: chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: false }).catch(() => {}). The empty catch swallows any error silently. If the side panel behaviour fails to set, the extension will appear broken with no diagnostic. **Severity: Low. Effort: S.** Fix: log the error to the console."));

// ---------- 8. Mobile ----------
body.push(h1("7. Mobile App Code Quality (Expo / React Native)"));
body.push(p("The mobile app is the thinnest client in the repository. apps/mobile/App.tsx is 23 lines of densely packed JSX that renders a single screen: a header with the SahiKadam logo, a hero card with a CTA, a 2-column service grid, a three-step explainer, and a privacy footer. There is no navigation library, no API client, no checklist port from the web, and no error handling. The README explicitly labels it as a foundation: \u201cThe repository retains the earlier Expo / React Native foundation in apps/mobile/. They are not yet fully integrated with the Phase 1 API and catalogue.\u201d"));

body.push(h2("7.1 Strengths"));
body.push(bullet("**Bilingual switching works.** The words object has parallel en and ne keys, the language toggle is a Pressable, and the brand name \u0938\u0939\u0940\u0915\u0926\u092e is shown in both languages."));
body.push(bullet("**Visual hierarchy is clean.** The hero card uses a navy background (#173b60) with white text and a white CTA button. The service grid uses white cards with a thin border and a selected state. The privacy footer is a green-tinted card."));
body.push(bullet("**SafeAreaView and StatusBar are handled.** The SafeAreaView wraps the scroll view, and both expo-status-bar and react-native StatusBar are configured for dark content."));
body.push(bullet("**Coming-soon state is honest.** Selecting a service shows a \u201cComing next\u201d card rather than pretending the feature works. This is the right UX for an unreleased feature."));

body.push(h2("7.2 Issues"));
body.push(h3("Divergent service catalogue"));
body.push(p("The mobile app lists four services: passport, license, identity, tax. The web and backend catalogues list three: passport, national-id, driving. The names differ (\u201clicense\u201d vs \u201cdriving\u201d, \u201cidentity\u201d vs \u201cnational-id\u201d) and the mobile app invents a \u201ctax & PAN\u201d service that does not exist anywhere else in the codebase. This divergence will confuse users who switch between the web and the mobile app, and it undermines the single-source-of-truth principle. **Severity: High. Effort: S.** Fix: align the mobile service list with the shared catalogue (ideally by fetching from the API)."));

body.push(h3("Emoji service icons"));
body.push(p("The service grid uses emoji as icons: \u2708 (airplane) for passport, \U0001f697 (car) for license, \u25a3 (white square containing black small square) for identity, and \u0930\u0941 (the Nepali rupee sign) for tax. Emoji rendering varies across platforms and the \u25a3 and \u0930\u0941 characters are not standard emoji. The web app uses the lucide-react FileText icon consistently. **Severity: Low. Effort: S.** Fix: use a consistent icon library (e.g. @expo/vector-icons/MaterialCommunityIcons)."));

body.push(h3("No navigation library"));
body.push(p("The app has a single screen. There is no react-navigation or expo-router. The selected service state shows a \u201ccoming next\u201d card rather than navigating to a detail screen. **Severity: Medium. Effort: M.** Fix: add expo-router (file-based routing) or react-navigation."));

body.push(h3("No API client"));
body.push(p("There is no fetch, no axios, no API client abstraction. The mobile app is entirely static. **Severity: Medium. Effort: S.** Fix: add a simple fetch wrapper that calls /api/v1/services."));

body.push(h3("Dense single-line JSX"));
body.push(p("The entire App component return statement is a single line of JSX with nested View, Text and Pressable components. The StyleSheet.create call at the end is similarly compressed into one line. This is hard to read and modify. **Severity: Low. Effort: S.** Fix: reformat with Prettier."));

body.push(h3("No tests"));
body.push(p("There are no tests for the mobile app. No jest-expo, no @testing-library/react-native. **Severity: Medium. Effort: M.**"));

// ---------- 9. Security & Privacy ----------
body.push(h1("8. Security & Privacy Analysis"));
body.push(p("SahiKadam operates in a sensitive domain \u2014 government services in a developing country \u2014 and the codebase reflects an unusually mature privacy posture for a v0.5.0 prototype. The scanner is conservative, the API accepts only metadata, the verification_status field is explicit, and the limitations arrays are honest. However, several issues must be addressed before any production launch."));

body.push(h2("8.1 Privacy boundary (strengths)"));
body.push(p("**The scanner is the most security-sensitive component, and it is well-designed.** The content.js scanner: (1) runs only after an explicit user click on the extension action; (2) excludes password, OTP, file, hidden, submit, button, reset and image inputs by tag and type; (3) never reads the .value property of any element; (4) never calls fetch, XMLHttpRequest or any network API; (5) limits select option text to 30 options per select and 110 characters per option; (6) limits the total field count to 100; (7) reports its own limitations (iframeCount, captchaPresent, shadowRootsMayBePresent) so the UI can warn the user."));
body.push(p("**The API accepts only metadata.** The FormUnderstandRequest and GuidanceRequest models accept field id, label, kind, required, disabled and options \u2014 never values. The limitations arrays in every response explicitly state \u201cNo entered field values are accepted or stored by this endpoint.\u201d The endpoints are stateless and do not persist submitted metadata."));
body.push(p("**Verification status is explicit.** Every Service and Portal record carries a verification_status field defaulting to needs_verification. The README, the architecture doc and the test suite all enforce that unknown portals return 404 rather than being assumed official. A .gov.np domain pattern is treated as a signal only, not as proof of ownership."));
body.push(p("**CORS credentials are disabled.** allow_credentials=False means the API will not accept cookies or Authorization headers from cross-origin requests, which closes the CSRF surface for the POST endpoints."));

body.push(h2("8.2 Security issues"));
body.push(h3("CORS allow_methods excludes OPTIONS (Critical)"));
body.push(p("As detailed in the backend section, allow_methods=[\u201cGET\u201d,\u201cPOST\u201d] will cause every cross-origin POST preflight to fail. This is currently masked because the frontend does not call the API. **Severity: Critical. Effort: S.**"));

body.push(h3("No rate limiting (High)"));
body.push(p("The POST endpoints perform regex matching over up to 100 fields per request. A single uvicorn worker can be CPU-bound by ~50 concurrent requests. There is no slowapi, no starlette-limiter, no IP-based throttling, no nginx in front. A malicious client can trivially DoS the API. **Severity: High. Effort: S.** Fix: pip install slowapi, configure a 30-requests-per-minute limit per IP on the POST endpoints."));

body.push(h3("No authentication (High for future, Low for current)"));
body.push(p("There is no API key, no session, no JWT. The endpoints are fully public. This is acceptable for the current read-only catalogue and stateless guidance endpoints, but any future admin endpoint (e.g. to verify a portal, edit a service, review submissions) will require authentication. The architecture doc should specify the auth model before any write endpoint is added. **Severity: High (for future). Effort: L.**"));

body.push(h3("Extension permission scope (Medium)"));
body.push(p("The tabs permission grants access to tab metadata for all tabs, not just the active one. The code only needs activeTab. **Severity: Medium. Effort: S.**"));

body.push(h3("No Content-Security-Policy in extension manifest (Low)"));
body.push(p("Manifest V3 defaults to a strict CSP, but explicit declaration is best practice. The connect-src directive in particular should be tightened to your API origin only once the extension calls the backend. **Severity: Low. Effort: S.**"));

body.push(h3("Host parameter not validated (Low)"));
body.push(p("The /api/v1/portals/resolve endpoint accepts an arbitrary string as the host query parameter. There is no length cap, no schema validation. A client could submit megabyte-long strings. The comparison logic is correct (it will simply not match), but the endpoint should reject malformed input early. **Severity: Low. Effort: S.**"));

body.push(h3("No SQL injection surface (currently N/A)"));
body.push(p("Because the database is not wired, there is no SQL injection surface today. When the database is connected, the schema uses parameterised foreign keys and CHECK constraints, which is good. The risk will arise if raw SQL is used in the repository layer \u2014 the recommendation is to use SQLAlchemy\u2019s ORM or asyncpg\u2019s parameterised queries exclusively."));

body.push(h3("No audit logging (Medium)"));
body.push(p("There is no logging of API requests, no audit trail of what was scanned, no record of which portals were queried. For a government-services adjacent product, an audit trail of \u201cwhich hostnames were resolved\u201d and \u201cwhich form structures were submitted for understanding\u201d (without the field values) would be valuable for both debugging and for demonstrating the privacy boundary to regulators. **Severity: Medium. Effort: M.**"));

body.push(h3("No HTTPS enforcement (Medium)"));
body.push(p("FastAPI does not enforce HTTPS by default. The uvicorn --reload command in the README runs over HTTP. Production deployment should put the API behind a TLS-terminating reverse proxy (nginx, Caddy) and add HSTS. **Severity: Medium. Effort: S.**"));

body.push(h2("8.3 Privacy recommendations"));
body.push(bullet("**Add a privacy.txt or /privacy endpoint** that declares exactly what the API logs and retains. Currently nothing is retained, which is the strongest possible privacy posture \u2014 document it."));
body.push(bullet("**Add a data-retention policy** for the future audit log: 30 days of hostname-resolution records, no field metadata, no IP addresses after 24 hours."));
body.push(bullet("**Run a third-party privacy review** before any feature that accepts field values, OCR, or government submissions. The architecture doc correctly defers these to later phases with separate privacy review."));
body.push(bullet("**Publish the extension\u2019s permission justification** in the Chrome Web Store listing: explain why each permission is needed and what data each permission accesses."));

// ---------- 10. Test coverage ----------
body.push(h1("9. Test Coverage Audit"));
body.push(p("The backend has nine test functions across four files in backend/tests/. The frontend, extension and mobile app have zero tests. The existing backend tests are well-written \u2014 they use FastAPI\u2019s TestClient, they assert on both status codes and response shape, and they cover the most important privacy guarantees (\u201cNo entered field values\u201d appears in the limitations array). The gaps are significant, however."));

body.push(h2("9.1 Coverage matrix"));
body.push(buildTable(
  ["Component", "Test files", "Test functions", "What is covered", "What is missing"],
  [
    ["Backend \u2014 health/services",  "test_validation.py",   "4", "Health, list, detail, 404, short-name",  "CORS preflight, OPTIONS, unknown language"],
    ["Backend \u2014 portals",          "test_portals.py",      "3", "List unverified, resolve known, 404 unknown", "Subdomain match (foo.nepalpassport.gov.np), host normalisation (trailing dot)"],
    ["Backend \u2014 forms/understand", "test_form_understanding.py", "2", "Bilingual grouping, oversize rejection", "kind=date override, dropdown options, confidence levels"],
    ["Backend \u2014 guidance/next",    "test_guidance.py",     "2", "Bilingual next-step, oversize rejection", "Required-field suffix, unknown-kind fallback, dropdown branch"],
    ["Frontend",                       "none",                 "0", "\u2014", "All screens, search filter, language switch, checklist toggle, navigation"],
    ["Extension",                      "none",                 "0", "\u2014", "Scanner label resolution, kind classification, exclusion of password/file inputs, side-panel rendering"],
    ["Mobile",                         "none",                 "0", "\u2014", "Bilingual switch, service selection, navigation (when added)"],
    ["End-to-end",                     "none",                 "0", "\u2014", "Full scan \u2192 understand \u2192 guidance \u2192 checklist flow"],
  ],
  [1800, 1700, 900, 2200, 3400],
));
body.push(caption("Table 4 \u2014 Test coverage matrix. The backend has functional coverage; the three clients have none."));

body.push(h2("9.2 Specific test gaps"));
body.push(bullet("**CORS preflight test.** Add a test that sends OPTIONS /api/v1/forms/understand with an Origin header and asserts that the response includes the Access-Control-Allow-Methods header. This test would have caught the missing OPTIONS in allow_methods."));
body.push(bullet("**Subdomain resolution test.** Add a test that calls /api/v1/portals/resolve?host=apply.nepalpassport.gov.np and asserts that it resolves to the passport portal. The current code uses endswith(\u201c.\u201d + portal.domain), which should match, but it is untested."));
body.push(bullet("**Host normalisation test.** Add a test that calls /api/v1/portals/resolve?host=NepalPassport.gov.np. (uppercase) and asserts that it resolves. The current code lowercases the input, but it is untested."));
body.push(bullet("**kind=date override test.** Add a test that submits a field with label \u201cMobile number\u201d and kind \u201cdate\u201d and asserts that the group is \u201cdate\u201d (because of the kind override), not \u201ccontact\u201d (which the keyword rules would match). This branch in _understand_field is untested."));
body.push(bullet("**Required-field suffix test.** Add a test that submits a required field and asserts that before_you_continue_en ends with \u201cIt is marked as required.\u201d"));
body.push(bullet("**Unknown-kind fallback test.** Add a test that submits a field with an unfamiliar kind (e.g. \u201ccolor\u201d) and asserts that the confidence is \u201cmedium\u201d (if label is present) or \u201clow\u201d (if label is empty)."));
body.push(bullet("**Frontend smoke tests.** Add Vitest + @testing-library/react. Write one test per screen (home, services, passport) that renders the screen and asserts that key text is present. Write one test for the search filter (type \u201cpass\u201d, assert one card visible). Write one test for the language switch (click \u201c\u0928\u0947\u092a\u093e\u0932\u0940\u201d, assert Nepali text)."));
body.push(bullet("**Extension unit tests.** Extract the labelFor and classify functions from content.js into a separate module that can be imported by Jest. Write tests for each label-resolution branch (aria-label, aria-labelledby, label[for], enclosing label, placeholder, previous sibling, name attribute)."));
body.push(bullet("**Playwright E2E test.** Spin up the backend, the frontend and a test HTML page with a known form. Click \u201cCheck this page\u201d, assert that the side panel shows the expected field count and category."));

body.push(h2("9.3 Test infrastructure recommendations"));
body.push(bullet("**Add pytest-cov** to measure backend coverage. Target: 90% line coverage on app/main.py before adding any new endpoint."));
body.push(bullet("**Add Vitest** with jsdom environment for the frontend."));
body.push(bullet("**Add Jest** with jest-environment-jsdom for the extension (extract scanner logic into a testable module first)."));
body.push(bullet("**Add Playwright** for end-to-end tests of the full scan \u2192 guidance \u2192 checklist flow."));
body.push(bullet("**Add a CI workflow** (GitHub Actions) that runs pytest, vitest, jest and playwright on every push and pull request."));

// ---------- 11. i18n / UX ----------
body.push(h1("10. Internationalization & UX Review"));
body.push(p("Bilingual support is the core differentiator of SahiKadam, and it is implemented consistently across all three clients. Every citizen-facing string has an English and a Nepali (Devanagari) variant, and the language switch is a single toggle in every client. This is a strong foundation. The details below identify areas where the i18n and UX can be tightened."));

body.push(h2("10.1 Bilingual implementation"));
body.push(p("**Web frontend.** The text object in App.tsx has parallel en and ne keys for every string. The language switch is a button that toggles the lang state between \u2018en\u2019 and \u2018ne\u2019. The services, passportTypes and checklist arrays in data.ts each have parallel en and ne fields. The brand name \u0938\u0939\u0940\u0915\u0926\u092e and tagline \u0917\u0932\u094d\u0924\u0940 \u0939\u0941\u0928\u0941\u0905\u0918\u093f, \u0938\u0939\u0940 \u0915\u0926\u092e are shown in both languages regardless of the selected language, which is the correct treatment for a brand asset."));
body.push(p("**Extension.** The T object in sidepanel.js has parallel en and ne keys, including a nested categories object with bilingual category labels (e.g. passport: \u201cPassport / \u0930\u093e\u0939\u0926\u093e\u0928\u0940\u201d). The popup.js copy object has parallel en and ne keys. The side panel sets document.documentElement.lang on language change, which is correct for screen readers."));
body.push(p("**Mobile.** The words object in App.tsx has parallel en and ne keys. The brand name and tagline are shown in both languages."));
body.push(p("**Backend.** The LocalizedText model (en + ne fields) is used for service titles and descriptions. The ValidationIssue, FieldGuidance and UnderstoodField models all use paired _en and _ne suffixed fields. The limitations arrays are English-only, which is a minor gap."));

body.push(h2("10.2 Devanagari rendering"));
body.push(p("The web frontend\u2019s styles.css declares font-family: \u2018DM Sans\u2019, \u2018Noto Sans Devanagari\u2019, sans-serif. DM Sans is a Latin-only font; Noto Sans Devanagari will be used for Nepali text if installed on the user\u2019s system. The README states \u201cNo remote font loading; typography uses local/system font fallbacks.\u201d This is good for performance and privacy, but it means Devanagari rendering depends on the user\u2019s operating system having Noto Sans Devanagari installed. Most modern Linux distributions, macOS and Windows 10+ ship with Devanagari fonts, but older Android devices may not. **Recommendation: test on a clean Android device, and consider bundling a small Devanagari webfont if rendering is inconsistent.**"));

body.push(h2("10.3 Search and Nepali normalization"));
body.push(p("The web service directory uses a client-side substring search: services.filter(s => `${s.title.en} ${s.title.ne} ${s.category}`.toLowerCase().includes(query.toLowerCase())). This works for English, but **Devanagari has combining marks and visually identical characters with different Unicode code points**. A user typing \u0930\u093e\u0939\u0926\u093e\u0928\u0940 may produce different byte sequences depending on their input method (composed vs decomposed). The String.includes method is byte-exact and will not match visually identical strings with different compositions. **Recommendation: normalise both the query and the search corpus with String.normalize(\u2018NFC\u2019) before comparison.** Effort: S."));

body.push(h2("10.4 Accessibility"));
body.push(bullet("**Web.** The top bar has no skip-to-content link. The search input lacks an explicit label element (it is wrapped in a <label>, which is acceptable, but an aria-label would be more robust). The mobile menu toggle has an aria-label. The checkboxes in the passport checklist have visible focus states. The reduced-motion media query is implemented."));
body.push(bullet("**Extension.** The Phase 4 redesign added \u201cclearer keyboard focus states, semantic navigation labels, responsive narrow-panel layout, and reduced-motion support\u201d. The side panel uses aria-labelledby on each screen section. The step-progress nav has an aria-label. This is above average for a browser extension."));
body.push(bullet("**Mobile.** The Pressable components do not have accessibilityLabel or accessibilityRole props. The emoji service icons do not have accessibilityLabel. **Recommendation: add accessibilityLabel to every Pressable and Text that serves as a control.**"));

body.push(h2("10.5 Cultural and UX nuances"));
body.push(bullet("**Bikram Sambat vs Gregorian dates.** The guidance engine correctly warns users to check whether the website expects Bikram Sambat (BS) or Gregorian (AD) dates. This is a real source of errors in Nepali government forms. Good."));
body.push(bullet("**Currency symbol \u0930\u0941 in mobile.** The mobile app uses \u0930\u0941 (Nepali rupee sign) as the icon for the tax & PAN service. \u0930\u0941 is a currency symbol, not a tax icon. This is a minor semantic mismatch. Consider using a document or percentage icon instead."));
body.push(bullet("**Mixed-script labels.** The extension uses labels like \u201cPassport / \u0930\u093e\u0939\u0926\u093e\u0928\u0940\u201d which is helpful for bilingual users but may be visually noisy. The web and mobile apps keep the two languages separate, which is cleaner."));
body.push(bullet("**\u201cFREE\u201d pill in extension popup.** The popup shows a small \u201cFREE\u201d pill next to the logo. This is a consumer-marketing signal that may be appropriate for the Chrome Web Store listing but is slightly out of tone for a citizen-services tool. Consider removing or replacing with \u201cOpen source\u201d."));

// ---------- 12. Gaps & roadmap ----------
body.push(h1("11. Gaps & Phase 5+ Roadmap"));
body.push(p("The architecture docs are explicit about what is in scope for each phase and what is deferred. This section catalogues the deferred items, maps them to a proposed phase roadmap, and provides rough effort estimates. The estimates assume a single full-stack engineer; pair-programming or a larger team can compress them."));

body.push(h2("11.1 Catalogue of explicit stubs"));
body.push(buildTable(
  ["Gap", "Where", "Documented?", "Impact if shipped as-is"],
  [
    ["PostgreSQL not wired",            "backend/app/main.py (in-memory)",      "Yes (README, PHASE_1)", "Catalogue lost on restart; no admin; no audit"],
    ["Frontend does not call API",       "frontend/src/App.tsx (imports data.ts)", "No (architecture doc implies it should)", "Documented API contract is aspirational"],
    ["Mobile divergent service list",   "apps/mobile/App.tsx",                   "No",                    "User confusion, trust erosion"],
    ["Extension duplicates guidance",   "extension/sidepanel.js (guidanceFor)",  "Yes (PHASE_4)",         "Logic drift between backend and extension"],
    ["No auth / admin",                  "backend (none)",                        "Yes (PHASE_1)",         "Cannot verify portals or edit catalogue safely"],
    ["No analytics / telemetry",         "all clients (none)",                    "Yes (PHASE_1)",         "Cannot measure impact or diagnose issues"],
    ["No CI / CD",                       "repo root (none)",                      "No",                    "No automated quality gate"],
    ["No linter / formatter",            "repo root (none)",                      "No",                    "Style drift, preventable bugs"],
    ["No monitoring / alerting",         "backend (none)",                        "No",                    "Cannot detect outages or abuse"],
    ["No HTTPS enforcement",             "backend (uvicorn --reload)",            "No",                    "Man-in-the-middle exposure in production"],
    ["No rate limiting",                 "backend (none)",                        "No",                    "DoS exposure on POST endpoints"],
    ["No DB migrations",                 "database/ (only baseline schema)",      "Yes (PHASE_1)",         "No schema evolution story"],
  ],
  [2400, 2400, 1800, 3400],
));
body.push(caption("Table 5 \u2014 Catalogue of explicit stubs and gaps. \u201cDocumented?\u201d = yes if a phase doc or the README acknowledges the gap."));

body.push(h2("11.2 Proposed Phase 5+ roadmap"));
body.push(buildTable(
  ["Phase", "Scope", "Dependencies", "Effort", "Exit criteria"],
  [
    ["Phase 5 \u2014 Data layer",
     "Wire PostgreSQL: add asyncpg + SQLAlchemy 2.0 async; add Alembic migrations; introduce repository layer; move SERVICES and PORTALS from in-memory to DB; seed from SQL.",
     "None",
     "L (2\u20133 weeks)",
     "/api/v1/services reads from DB; migrations reproducible from empty DB; existing tests still pass."],
    ["Phase 6 \u2014 Auth & admin",
     "Add OAuth2 + JWT (or magic-link email); add /api/v1/admin/* endpoints for portal verification, service editing; add audit log.",
     "Phase 5",
     "L (3\u20134 weeks)",
     "Admin can mark a portal verified; every admin action recorded in audit log; rate limiting on auth endpoints."],
    ["Phase 7 \u2014 Extension \u2194 API integration",
     "Add backend URL setting to extension; call /api/v1/forms/understand and /api/v1/guidance/next when configured; fall back to local engine when offline; extract shared rules manifest.",
     "Phase 5",
     "M (1\u20132 weeks)",
     "Extension respects a configured backend URL; shared rules package consumed by both backend and extension."],
    ["Phase 8 \u2014 Mobile parity",
     "Replace hardcoded service list with API fetch; add expo-router; port the passport checklist from web; align icon library.",
     "Phase 5",
     "M (2 weeks)",
     "Mobile service list matches API; passport guide available offline; navigation works."],
    ["Phase 9 \u2014 Analytics & observability",
     "Add structured JSON logging (structlog); add OpenTelemetry tracing; add a /metrics endpoint for Prometheus; add an admin dashboard for scan-volume (no PII).",
     "Phase 5",
     "M (1\u20132 weeks)",
     "Logs are structured and queryable; scan volume visible without exposing any user data."],
    ["Phase 10 \u2014 Production hardening",
     "TLS termination (nginx/Caddy); HSTS; CSP for extension; rate limiting (slowapi); dependency pinning; CI pipeline (GitHub Actions); Playwright E2E; load test.",
     "Phases 5\u20139",
     "L (2\u20133 weeks)",
     "API serves 100 RPS with p99 < 200ms; zero Critical vulnerabilities from a third-party security review."],
    ["Phase 11+ \u2014 Future features",
     "Conditional form logic; multi-step workflows; OCR for document upload (with privacy review); pre-fill assistance (with explicit consent); government submission partnerships.",
     "Phases 5\u201310",
     "XL (quarterly)",
     "Each feature has its own privacy review, threat model and acceptance criteria."],
  ],
  [1600, 3400, 1200, 1100, 3200],
));
body.push(caption("Table 6 \u2014 Proposed Phase 5+ roadmap. Effort estimates assume one full-stack engineer; S = days, M = weeks, L = 2\u20134 weeks, XL = quarterly."));

body.push(h2("11.3 Sequencing rationale"));
body.push(p("**Phase 5 (data layer) must precede everything else** because every other phase depends on a persistent catalogue. **Phase 6 (auth) and Phase 7 (extension \u2194 API) can proceed in parallel** once Phase 5 is complete, because they touch different code paths. **Phase 8 (mobile parity) is independent** and can proceed at any time after Phase 5. **Phase 9 (observability) should follow Phase 5** so that the new data layer is monitorable from day one. **Phase 10 (hardening) must be last** because it depends on all prior phases being feature-complete."));

// ---------- 13. Recommendations ----------
body.push(h1("12. Prioritized Recommendations"));
body.push(p("The following fifteen recommendations are ordered by severity. Each item identifies the issue, the severity (Critical / High / Medium / Low), the effort (S = hours, M = days, L = weeks), and a suggested owner. Items 1\u20135 should be addressed before any further feature work."));

const recs = [
  ["1",  "Pin frontend dependencies",              "package.json pins react, vite, typescript to \u201clatest\u201d",                      "Critical", "S", "Frontend lead"],
  ["2",  "Add OPTIONS to CORS allow_methods",      "Cross-origin POST preflight will fail",                                            "Critical", "S", "Backend lead"],
  ["3",  "Wire frontend to /api/v1/services",      "Documented API contract is currently aspirational",                                "Critical", "S", "Frontend lead"],
  ["4",  "Add rate limiting on POST endpoints",    "slowapi or starlette-limiter; 30 req/min per IP",                                 "High",     "S", "Backend lead"],
  ["5",  "Align mobile service list with API",     "Mobile lists passport/license/identity/tax; API has passport/national-id/driving", "High",     "S", "Mobile lead"],
  ["6",  "Extract shared rules manifest",           "Backend and extension duplicate the same seven keyword rules",                    "High",     "M", "Backend lead"],
  ["7",  "Split main.py into routers",              "Single 366-line file; split by domain (services, portals, forms, guidance)",     "High",     "M", "Backend lead"],
  ["8",  "Add Vitest + @testing-library/react",    "Zero frontend tests; add smoke tests per screen + search filter test",            "High",     "M", "Frontend lead"],
  ["9",  "Wire PostgreSQL + Alembic",              "Schema exists but is not connected; add asyncpg, migrations, repository layer",   "High",     "L", "Backend lead"],
  ["10", "Add CI workflow (GitHub Actions)",       "No automated quality gate; run pytest, vitest, ruff, eslint on every PR",         "High",     "S", "DevOps"],
  ["11", "Reformat minified files",                "styles.css and sidepanel.js are shipped as single-line minified files",            "Medium",   "S", "Frontend / Extension lead"],
  ["12", "Add CSP to extension manifest",          "Tighten connect-src to your API origin only",                                     "Medium",   "S", "Extension lead"],
  ["13", "Remove \u201ctabs\u201d permission from extension",     "activeTab covers the use case; tabs is overly broad",                "Medium",   "S", "Extension lead"],
  ["14", "Normalise Nepali search input",          "Use String.normalize(\u2018NFC\u2019) on query and corpus before comparison",      "Medium",   "S", "Frontend lead"],
  ["15", "Add expo-router + API client to mobile", "Single screen, no navigation, no API; align with web architecture",                "Medium",   "M", "Mobile lead"],
];
body.push(buildTable(
  ["#", "Recommendation", "Issue", "Severity", "Effort", "Owner"],
  recs.map(r => [r[0], r[1], r[2], r[3], r[4], r[5]]),
  [400, 2200, 3000, 900, 700, 1500],
));
body.push(caption("Table 7 \u2014 Top 15 prioritized recommendations. Items 1\u20135 are Critical or High severity with Small effort and should be executed in the next sprint."));

body.push(h2("12.1 Quick wins (next sprint)"));
body.push(p("Five items can be completed in a single sprint with no architectural changes:"));
body.push(bullet("Pin frontend dependencies (replace \u201clatest\u201d with concrete versions, generate and commit package-lock.json)."));
body.push(bullet("Add OPTIONS to CORS allow_methods (one-line change in main.py, add a regression test)."));
body.push(bullet("Wire frontend to /api/v1/services (replace the data.ts import with a fetch call, add a loading state, add an error boundary)."));
body.push(bullet("Add slowapi rate limiting (pip install slowapi, add a 30 req/min limiter on the three POST endpoints)."));
body.push(bullet("Align the mobile service list with the web/backend catalogue (replace passport/license/identity/tax with passport/national-id/driving)."));

body.push(h2("12.2 Medium-term (next quarter)"));
body.push(p("Three items require coordinated work across the team but deliver disproportionate value:"));
body.push(bullet("Extract the shared rules manifest (a JSON or YAML file consumed by both the backend and the extension). This single change eliminates the duplication that is the biggest maintainability risk in the codebase."));
body.push(bullet("Wire PostgreSQL with Alembic and a repository layer. This unlocks every future phase that depends on persistent data."));
body.push(bullet("Add Vitest, Jest and Playwright test harnesses. This is the difference between a prototype and a production codebase."));

body.push(h2("12.3 Long-term (next 6 months)"));
body.push(p("Two strategic investments should be planned but not rushed:"));
body.push(bullet("Introduce authentication and an admin workflow for portal verification. This is a prerequisite for any partnership with a government office and for accepting user-submitted portal registrations."));
body.push(bullet("Run a third-party security and privacy review before any feature that accepts field values, OCR, or government submissions. The current privacy boundary is excellent; any feature that crosses it must be designed with a documented privacy review."));

// ---------- 14. Appendix ----------
body.push(h1("13. Appendix A \u2014 Risk Register & File Inventory"));

body.push(h2("13.1 Risk register"));
body.push(buildTable(
  ["#", "Risk", "Likelihood", "Impact", "Mitigation"],
  [
    ["R1",  "Frontend build is non-reproducible (\u201clatest\u201d deps)",            "High",   "Medium",  "Pin all deps; commit lockfile"],
    ["R2",  "Cross-origin POST fails preflight in production",                       "Certain", "High",    "Add OPTIONS to allow_methods"],
    ["R3",  "API is DoS\u2019d via repeated 100-field POSTs",                         "Medium", "High",    "Add rate limiting; consider request size cap"],
    ["R4",  "Mobile and web show different service catalogues",                     "Certain", "Medium",  "Align mobile list; fetch from API"],
    ["R5",  "Backend and extension guidance logic drifts",                          "Likely", "Medium",  "Extract shared rules manifest"],
    ["R6",  "In-memory catalogue is lost on restart",                               "Certain", "Low",    "Wire PostgreSQL (Phase 5)"],
    ["R7",  "No audit trail of API usage",                                           "Certain", "Medium",  "Add structured logging + audit table"],
    ["R8",  "Extension permission scope is broader than needed",                    "Likely", "Low",     "Remove \u201ctabs\u201d permission"],
    ["R9",  "Devanagari search fails on composed/decomposed input",                 "Likely", "Low",     "Normalise with String.normalize(\u2018NFC\u2019)"],
    ["R10", "A phase is shipped without its acceptance criteria being verified",     "Medium", "High",    "Add CI workflow that runs acceptance tests"],
    ["R11", "A future write endpoint ships without authentication",                 "Medium", "Critical", "Specify auth model before any write endpoint"],
    ["R12", "A future feature accepts field values without a privacy review",       "Medium", "Critical", "Mandate privacy review for any value-accepting feature"],
  ],
  [400, 3200, 1200, 1100, 3600],
));
body.push(caption("Table 8 \u2014 Risk register. Likelihood and Impact are qualitative; \u201cCertain\u201d means the risk is currently realised in the codebase."));

body.push(h2("13.2 File inventory"));
body.push(buildTable(
  ["Path", "LOC", "Role"],
  [
    ["README.md",                                "102", "Project overview, run instructions, scope boundaries"],
    ["docs/PHASE_1_ARCHITECTURE.md",             "54",  "Architecture principles, API baseline, acceptance criteria"],
    ["docs/PHASE_2_PORTAL_DETECTION.md",         "29",  "Portal and form detection implementation boundaries"],
    ["docs/PHASE_3_FORM_UNDERSTANDING.md",       "43",  "Universal form understanding engine API and limits"],
    ["docs/PHASE_4_SMART_GUIDANCE.md",           "20",  "Smart guidance engine and extension UX redesign"],
    ["backend/app/main.py",                      "366", "FastAPI app, 8 endpoints, 12 Pydantic models, 2 domain fns"],
    ["backend/app/__init__.py",                  "0",   "Empty package marker"],
    ["backend/requirements.txt",                 "3",   "fastapi, uvicorn, pydantic"],
    ["backend/pytest.ini",                       "(\u2014)", "Pytest configuration"],
    ["backend/tests/test_validation.py",         "31",  "Health, services, name validation tests"],
    ["backend/tests/test_portals.py",            "23",  "Portal registry and resolution tests"],
    ["backend/tests/test_form_understanding.py", "31",  "Form understanding endpoint tests"],
    ["backend/tests/test_guidance.py",           "25",  "Guidance endpoint tests"],
    ["database/001_initial_schema.sql",          "45",  "PostgreSQL baseline schema (3 tables, 2 indexes)"],
    ["frontend/src/App.tsx",                     "98",  "React app, 3 screens, no router"],
    ["frontend/src/main.tsx",                    "(\u2014)", "React entry point"],
    ["frontend/src/data.ts",                     "53",  "Hardcoded catalogue (3 services, 5 passport types, 5 checklist items)"],
    ["frontend/src/styles.css",                  "6",   "Minified single-line stylesheet"],
    ["frontend/package.json",                    "19",  "Dependencies pinned to \u201clatest\u201d"],
    ["frontend/index.html",                      "(\u2014)", "HTML entry"],
    ["frontend/vite.config.ts",                  "(\u2014)", "Vite configuration"],
    ["frontend/tsconfig.json",                   "(\u2014)", "TypeScript configuration"],
    ["extension/manifest.json",                  "35",  "Manifest V3, 5 permissions"],
    ["extension/content.js",                     "93",  "Form scanner, label resolution, classification"],
    ["extension/sidepanel.js",                   "14",  "Side panel logic (minified)"],
    ["extension/sidepanel.html",                 "9",   "Side panel markup"],
    ["extension/popup.html",                     "6",   "Popup markup"],
    ["extension/popup.js",                       "6",   "Popup logic"],
    ["extension/service-worker.js",              "10",  "Background service worker"],
    ["extension/ui.css",                         "(\u2014)", "Shared styles for popup + side panel"],
    ["extension/README.md",                      "(\u2014)", "Extension documentation"],
    ["apps/mobile/App.tsx",                      "23",  "Expo / React Native foundation"],
    ["apps/mobile/app.json",                     "(\u2014)", "Expo configuration"],
    ["apps/mobile/package.json",                 "(\u2014)", "Mobile dependencies"],
    ["apps/mobile/tsconfig.json",                "(\u2014)", "TypeScript configuration"],
    ["branding/sahikadam-logo.svg",              "(\u2014)", "Horizontal logo lockup"],
    ["branding/sahikadam-symbol.svg",            "(\u2014)", "Compact symbol mark"],
    ["branding/README.md",                       "(\u2014)", "Brand asset documentation"],
  ],
  [3400, 800, 5400],
));
body.push(caption("Table 9 \u2014 File inventory. LOC shown where meaningful; \u2014 indicates config or binary files."));

body.push(h2("13.3 Glossary of Nepali terms used in the codebase"));
body.push(buildTable(
  ["Nepali", "Romanised", "English meaning"],
  [
    ["\u0938\u0939\u0940\u0915\u0926\u092e",            "SahiKadam",       "The right step"],
    ["\u0917\u0932\u094d\u0924\u0940 \u0939\u0941\u0928\u0941\u0905\u0918\u093f, \u0938\u0939\u0940 \u0915\u0926\u092e", "Galti hunuaghi, sahi kadam", "Before the mistake, the right step (tagline)"],
    ["\u0935\u093f\u0926\u094d\u092f\u0941\u0924\u0940\u092f \u0930\u093e\u0939\u0926\u093e\u0928\u0940", "Widyutiya rahadani", "Electronic passport (e-Passport)"],
    ["\u0930\u093e\u0937\u094d\u091f\u094d\u0930\u093f\u092f \u092a\u0930\u093f\u091a\u092f\u092a\u0924\u094d\u0930", "Rastriya parichayapatra", "National identity card"],
    ["\u0938\u0935\u093e\u0930\u0940 \u091a\u093e\u0932\u0915 \u0905\u0928\u0941\u092e\u0924\u093f\u092a\u0924\u094d\u0930", "Sawari chalak anumtipatra", "Driving licence"],
    ["\u0928\u093e\u0917\u0930\u093f\u0915\u0924\u093e",  "Nagarikta",       "Citizenship (certificate)"],
    ["\u092e\u093f\u0924\u093f",                          "Miti",            "Date"],
    ["\u091c\u0928\u094d\u092e",                          "Janma",           "Birth"],
    ["\u0920\u0947\u0917\u093e\u0928\u093e",              "Thegaana",        "Address"],
    ["\u0935\u093f\u0915\u094d\u0930\u092e \u0938\u0902\u0935\u0924", "Wikram Sambat", "Bikram Sambat (Nepali calendar era)"],
  ],
  [2400, 2400, 4600],
));
body.push(caption("Table 10 \u2014 Glossary of Nepali (Devanagari) terms used in the codebase, with Romanisation and English meaning."));

body.push(h2("13.4 Method note and limitations"));
body.push(p("This analysis is based on a static review of the SahiKadam v0.5.0 source code as provided in the SahiKadam.zip archive. No code was executed, no API was called, no extension was installed, and no government portal was scanned. The architecture diagram was reconstructed from the source code and the phase documentation. The threat model is heuristic and does not constitute a formal security audit. Effort estimates are rough orders of magnitude and assume a single full-stack engineer familiar with the stack. The recommendations are prescriptive but should be validated against the team\u2019s actual capacity, the product roadmap, and any constraints imposed by partners or regulators. All file paths and line counts refer to the v0.5.0 snapshot and may drift in future versions."));

// ============================================================ assemble
const doc = new Document({
  creator: "SahiKadam Engineering Review",
  title: "SahiKadam \u2014 Deep Project Analysis",
  description: "Architecture, code quality, security, i18n, tests and Phase 5+ roadmap for SahiKadam v0.5.0",
  styles: {
    default: {
      document: {
        run: { font: { ascii: "Times New Roman", eastAsia: "SimSun" }, size: 22, color: c("#" + P.body) },
        paragraph: { spacing: { line: 312 } },
      },
    },
  },
  sections: [
    // 1. Cover
    {
      properties: {
        page: {
          size: { width: 11906, height: 16838 },
          margin: { top: 0, bottom: 0, left: 0, right: 0 },
        },
      },
      children: buildCover(),
    },
    // 2. TOC (own section, no page number)
    {
      properties: {
        page: {
          size: { width: 11906, height: 16838 },
          margin: { top: 1440, bottom: 1440, left: 1701, right: 1417 },
        },
      },
      headers: {
        default: new Header({
          children: [new Paragraph({
            alignment: AlignmentType.RIGHT,
            children: [new TextRun({
              text: "SahiKadam \u00b7 Deep Project Analysis",
              size: 18, color: P.secondary, font: { ascii: "Arial" },
            })],
          })],
        }),
      },
      children: tocSection(),
    },
    // 3. Body (new section, page numbers start at 1)
    {
      properties: {
        page: {
          size: { width: 11906, height: 16838 },
          margin: { top: 1440, bottom: 1440, left: 1701, right: 1417 },
          pageNumbers: { start: 1 },
        },
      },
      headers: {
        default: new Header({
          children: [new Paragraph({
            alignment: AlignmentType.RIGHT,
            children: [new TextRun({
              text: "SahiKadam \u00b7 Deep Project Analysis",
              size: 18, color: P.secondary, font: { ascii: "Arial" },
            })],
          })],
        }),
      },
      footers: {
        default: new Footer({
          children: [new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [new TextRun({
              children: [PageNumber.CURRENT],
              size: 18, color: P.secondary, font: { ascii: "Arial" },
            })],
          })],
        }),
      },
      children: body,
    },
  ],
});

const outPath = "/home/z/my-project/download/SahiKadam_Deep_Analysis.docx";
Packer.toBuffer(doc).then(buf => {
  fs.writeFileSync(outPath, buf);
  console.log("Wrote:", outPath, "size:", buf.length, "bytes");
  console.log("Body paragraphs:", body.length);
});
