#!/usr/bin/env python3
"""Generate the SahiKadam architecture diagram as a PNG for the docx report."""
import os
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch, FancyArrowPatch
from matplotlib.lines import Line2D

import matplotlib.font_manager as fm
try:
    fm.fontManager.addfont("/usr/share/fonts/truetype/chinese/NotoSansSC-Regular.ttf")
except Exception:
    pass
plt.rcParams["font.sans-serif"] = ["DejaVu Sans", "Noto Sans SC"]
plt.rcParams["axes.unicode_minus"] = False

fig, ax = plt.subplots(figsize=(11.5, 7.5), constrained_layout=True)
ax.set_xlim(0, 100)
ax.set_ylim(0, 70)
ax.set_axis_off()

INK     = "#0A1628"
ACCENT  = "#5B8DB8"
SOFT    = "#F4F8FC"
GREEN   = "#16765B"
NAVY    = "#183A52"
GREY    = "#6878A0"
BG      = "#FFFFFF"

ax.add_patch(plt.Rectangle((0, 0), 100, 70, facecolor=BG, edgecolor="none", zorder=0))

def box(x, y, w, h, label, sub=None, *, face=SOFT, edge=ACCENT, title_color=INK, lw=1.4):
    p = FancyBboxPatch((x, y), w, h,
                       boxstyle="round,pad=0.18,rounding_size=1.2",
                       linewidth=lw, edgecolor=edge, facecolor=face, zorder=2)
    ax.add_patch(p)
    ax.text(x + w/2, y + h/2 + (1.0 if sub else 0), label,
            ha="center", va="center", fontsize=10.5, fontweight="bold", color=title_color, zorder=3)
    if sub:
        ax.text(x + w/2, y + h/2 - 1.6, sub,
                ha="center", va="center", fontsize=7.8, color=GREY, zorder=3)

def arrow(x1, y1, x2, y2, label=None, color=ACCENT, style="-|>", lw=1.4, ls="-"):
    a = FancyArrowPatch((x1, y1), (x2, y2),
                        arrowstyle=style, mutation_scale=14,
                        linewidth=lw, color=color, linestyle=ls, zorder=4)
    ax.add_patch(a)
    if label:
        ax.text((x1 + x2)/2, (y1 + y2)/2 + 0.9, label,
                ha="center", va="center", fontsize=7.4, color=INK, style="italic",
                bbox=dict(boxstyle="round,pad=0.18", fc="white", ec="none"), zorder=5)

ax.text(50, 67.0, "SahiKadam \u2014 System Architecture (v0.5.0, Phases 1\u20134)",
        ha="center", va="center", fontsize=14, fontweight="bold", color=INK)
ax.text(50, 64.3, "Bilingual (EN/NE) government-services preparation platform \u00b7 Nepal",
        ha="center", va="center", fontsize=9, color=GREY)

# Tier 1: Clients
box(4,  48, 21, 9, "Web Frontend",      "React + Vite + TS",        face="#EAF2F7", edge=ACCENT)
box(28, 48, 21, 9, "Browser Extension", "Manifest V3 \u00b7 side panel", face="#EAF2F7", edge=ACCENT)
box(52, 48, 21, 9, "Mobile App",        "Expo / React Native",      face="#EAF2F7", edge=ACCENT, title_color=GREY)
box(76, 48, 21, 9, "Docs & Branding",   "Markdown + SVG",           face="#F2F4F6", edge=GREY,   title_color=GREY)

ax.text(14.5, 45.5, "3 screens \u00b7 0 API calls\ncatalogue hard-coded in data.ts",
        ha="center", va="top", fontsize=7.0, color=GREY)
ax.text(38.5, 45.5, "content.js scanner +\nlocal guidance engine",
        ha="center", va="top", fontsize=7.0, color=GREY)
ax.text(62.5, 45.5, "Foundation only \u00b7\ndivergent service list",
        ha="center", va="top", fontsize=7.0, color=GREY)
ax.text(86.5, 45.5, "4 phase docs\nlogo + symbol SVG",
        ha="center", va="top", fontsize=7.0, color=GREY)

# Tier 2: API
box(20, 30, 60, 9, "FastAPI Backend  \u00b7  /api/v1",
    "8 endpoints \u00b7 in-memory catalogue \u00b7 Pydantic v2 \u00b7 CORS via env",
    face="#FFFFFF", edge=GREEN, lw=1.8)

endpoints = [
    "GET  /health",
    "GET  /api/v1/services",
    "GET  /api/v1/services/{id}",
    "GET  /api/v1/portals",
    "GET  /api/v1/portals/resolve?host=",
    "POST /api/v1/validate/name",
    "POST /api/v1/forms/understand",
    "POST /api/v1/guidance/next",
]
ax.text(78, 34.6, "Endpoints", fontsize=8, fontweight="bold", color=INK, ha="left")
for i, ep in enumerate(endpoints):
    ax.text(78, 33.4 - i*0.95, ep, fontsize=6.8, color=INK, family="monospace", ha="left")

# Tier 3: Data
box(20, 14, 28, 9, "PostgreSQL  (schema only)",
    "001_initial_schema.sql\nNOT wired \u00b7 no ORM \u00b7 no migrations",
    face="#FBF6E8", edge="#C89F62", title_color="#5C4A1E")
box(56, 14, 24, 9, "In-memory Seed Data",
    "SERVICES[3] \u00b7 PORTALS[3]\nneeds_verification by default",
    face="#F5F8FC", edge=ACCENT)

# Arrows
arrow(14.5, 48, 30, 39, label="not yet wired", color=GREY, ls="--")
arrow(38.5, 48, 42, 39, label="local-only", color=GREY, ls="--")
arrow(62.5, 48, 58, 39, label="not yet wired", color=GREY, ls="--")
arrow(34, 30, 34, 23, label="future", color="#C89F62", ls="--")
arrow(50, 30, 50, 23, label="reads", color=ACCENT)

# Legend strip
ax.add_patch(plt.Rectangle((4, 2), 92, 7.5, facecolor=SOFT, edgecolor=ACCENT, linewidth=0.8, zorder=1))
ax.text(6, 8.0, "Privacy boundary", fontsize=8.5, fontweight="bold", color=GREEN)
ax.text(6, 5.5,
        "Scanner excludes password / OTP / file inputs.\nNo entered values are read, stored, or transmitted.\nInspection runs only after a user action.",
        fontsize=7.0, color=INK, va="center")

ax.text(40, 8.0, "Phase status", fontsize=8.5, fontweight="bold", color=GREEN)
ax.text(40, 5.5,
        "Phase 1 Foundation      \u2713\nPhase 2 Portal detection \u2713\nPhase 3 Form understanding \u2713\nPhase 4 Smart guidance \u2713",
        fontsize=7.0, color=INK, va="center", family="monospace")

ax.text(72, 8.0, "Critical gaps", fontsize=8.5, fontweight="bold", color="#A04040")
ax.text(72, 5.5,
        "DB not connected\nMobile divergent\nExtension duplicates engine\nNo auth / rate-limit / CI",
        fontsize=7.0, color=INK, va="center")

legend_lines = [
    Line2D([0], [0], color=ACCENT, lw=1.4, label="data flow (active)"),
    Line2D([0], [0], color=GREY, lw=1.4, linestyle="--", label="not yet wired"),
    Line2D([0], [0], color="#C89F62", lw=1.4, linestyle="--", label="future / planned"),
]
ax.legend(handles=legend_lines, loc="lower center", bbox_to_anchor=(0.5, -0.02),
          ncol=3, frameon=False, fontsize=7.5)

out_path = "/home/z/my-project/download/_assets/sahikadam_architecture.png"
os.makedirs(os.path.dirname(out_path), exist_ok=True)
fig.savefig(out_path, dpi=180, facecolor=BG)
print("Wrote:", out_path, "size:", os.path.getsize(out_path), "bytes")
