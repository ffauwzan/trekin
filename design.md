---
version: alpha
name: Trekin SNBT 2027 — Tactile Study Studio
description: Neutral, tactile, mobile-first design system for Indonesian high school students preparing for SNBT 2027. Cool off-white canvas, cream landing surface, one emerald accent, and physical press feedback.
colors:
  background: "#f7f8f7"
  landing: "#faf6e9"
  surface: "#ffffff"
  foreground: "#15181a"
  card: "#ffffff"
  card-foreground: "#15181a"
  muted: "#e9ecea"
  muted-foreground: "#5b6166"
  border: "#e5e7eb"
  border-strong: "#d3d7dc"
  input: "#d3d7dc"
  ring: "#047857"
  primary: "#047857"
  primary-hover: "#036c4e"
  primary-active: "#03543d"
  primary-soft: "#e8f4ef"
  primary-foreground: "#ffffff"
  secondary: "#15181a"
  tertiary: "#0369a1"
  tertiary-strong: "#075985"
  success: "#047857"
  success-strong: "#036c4e"
  warning: "#b45309"
  warning-strong: "#92400e"
  destructive: "#dc2626"
  destructive-strong: "#b91c1c"
  progress-track: "#eceeed"
typography:
  sans:
    fontFamily: "Plus Jakarta Sans"
  mono:
    fontFamily: "JetBrains Mono"
rounded:
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "20px"
  full: "9999px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.md}"
    padding: "12px 20px"
    height: "48px"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.md}"
    padding: "12px 20px"
    height: "48px"
  card-tactile:
    backgroundColor: "{colors.card}"
    rounded: "{rounded.lg}"
    padding: "16px"
---

# Trekin SNBT 2027 — Design System (`DESIGN.md`)

## Overview

Trekin is a self-paced SNBT 2027 study tracker for Indonesian high school students. The shipped visual language is a **neutral tactile study studio**: a cool off-white canvas, a warm cream landing band, crisp ink typography, one emerald accent, and physical press feedback. It rejects sterile pure-white templates and generic dark-mode neon AI aesthetics.

This file is structured for AI coding agents (OpenCode, Cursor, Claude Code) and human developers. Follow the tokens and rules below before generating or editing UI. Agent implementation rules and the `ui-skills` routing workflow live in `AGENTS.md`.

## Colors

- **Canvas (`--color-background`, `#F7F8F7`)**: page background. A neutral, slightly cool gray-green; the page base is never pure white.
- **Landing (`--color-landing`, `#FAF6E9`)**: warm cream used only for the marketing/landing hero band, intentionally distinct from the app canvas.
- **Surface / Card (`--color-surface`, `--color-card`, `#FFFFFF`)**: content cards, popovers, and inputs.
- **Ink (`--color-foreground`, `#15181A`)**: body and heading text. Muted text is `--color-muted-foreground` (`#5B6166` on light, `#A3A9B0` on dark).
- **Emerald (`--color-primary`, `#047857`)**: the single brand accent — primary CTAs, active navigation, and the focus ring (`--color-ring`). Hover `--color-primary-hover` (`#036C4E`); pressed `--color-primary-active` (`#03543D`); tint `--color-primary-soft` (`#E8F4EF`).
- **Info / tertiary (`--color-tertiary`, `#0369A1`)**: informational accents and charts, never the primary CTA.
- **Status**: success `#047857`, warning `#B45309`, destructive `#DC2626`, each with `-strong` and `-soft` variants in the theme.
- **Subtest series**: charts encode each subtest with a named `--color-chart-*` token at one shared tone level, so no subtest looks more important than another.
- **Contrast rule**: body text must meet WCAG AA (`>= 4.5:1`) against `--color-surface` and `--color-background` in both themes.

## Themes

The default theme is light. Dark mode adds `.dark` to `<html>`, overriding the semantic tokens. Alternate values:

| Token | Dark value |
| --- | --- |
| `background` | `#111315` |
| `landing` | `#111315` |
| `surface` | `#181A1D` |
| `card` | `#181A1D` |
| `foreground` | `#ECEDEF` |
| `muted` | `#24272B` |
| `muted-foreground` | `#A3A9B0` |
| `border` | `#26292E` |
| `border-strong` | `#33373D` |
| `input` | `#33373D` |
| `ring` | `#4ADE80` |
| `primary` | `#4ADE80` |
| `primary-soft` | `#14261F` |
| `tertiary` | `#38BDF8` |
| `tertiary-strong` | `#7DD3FC` |
| `success` | `#34D399` |
| `warning` | `#FBBF24` |
| `destructive` | `#F87171` |
| `progress-track` | `#24272B` |

## Typography

- **Sans (`--font-sans`, Plus Jakarta Sans)**: all UI copy; friendly, geometric, and legible at small sizes on mobile.
- **Mono (`--font-mono`, JetBrains Mono)**: strictly for numbers — countdown days, IRT scores, percentages — with `font-variant-numeric: tabular-nums`. Never for decorative headings.
- **Scale (Tailwind)**: page H1 `text-2xl`→`text-3xl`; section headings `text-base`/`text-lg`; body `text-base`/`text-sm`; labels and chips `text-xs`. Numeric metrics may use `text-2xl` or larger.
- **Mobile input floor**: every `<input>`, `<select>`, and `<textarea>` must use `font-size >= 16px` (`text-base`) to prevent automatic iOS Safari viewport zoom.

## Layout & Mobile Behavior

- **Mobile-first single column (`360px–430px`)**: never render multi-column data tables below `md:` (`768px`); convert subtest and tryout tables into vertical tactile card stacks.
- **Thumb-zone navigation**: primary views live in a fixed bottom bar with `env(safe-area-inset-bottom)` padding; desktop uses the left sidebar.
- **Touch targets**: every interactive button, row, and tab has a minimum height of `48px`.
- **Spacing**: follow Tailwind's 4px scale (`gap-2`/`gap-3`/`gap-4`, `p-4`/`p-5`/`p-6`); there are no custom spacing tokens.
- **Rhythm**: avoid repeating identical card grids; pair a compact action banner with expandable subtest accordions.

## Elevation & Depth

Depth is tactile, not blurry:

- **Cards**: `1px solid var(--color-border)` plus `--shadow-card` (`0 1px 2px 0 rgb(21 24 26 / 0.05)`).
- **Pressable primary buttons**: `--shadow-press` (`0 2px 0 0 var(--color-primary-active)`) that compresses on active tap to `--shadow-press-sm` (`0 1px 0 0 var(--color-primary-active)`) with `translateY(2px)`.
- **Background texture**: at most a subtle paper grain behind the landing hero; keep reading and checklist surfaces clean.

## Shapes

- `8px` (`rounded-sm`): inner badges, status chips, and checkboxes.
- `12px` (`rounded-md`): buttons, form inputs, and inner callouts.
- `16px` (`rounded-lg`): main content cards.
- `20px` (`rounded-xl`): bottom sheets and prominent panels.
- `9999px` (`rounded-full`): progress bars, streak pills, and the floating quick-log button.

## Motion & Micro-Interactions

Purposeful transitions only — never endless idle loops:

- **State change (`120ms ease-out`)**: check-off pop and subtest progress-bar width.
- **Surface enter (`220ms cubic-bezier(0.2, 0, 0, 1)`)**: slide-up sheets, drawers, and popovers.
- **Surface exit (`150ms cubic-bezier(0.3, 0, 1, 1)`)**: dismissals leave faster than they arrive, so they feel immediate.
- **Milestone burst (`450ms cubic-bezier(0.34, 1.56, 0.64, 1)`)**: one-shot celebration at 25%, 50%, 75%, and 100% readiness.
- **Reduced motion**: honor `@media (prefers-reduced-motion: reduce)` for all non-essential transitions.

## Visual Assets, Illustrations & Empty States

Eliminate the "zero-image flat page" problem without slowing down 4G mobile loads:

- **Inline custom SVG spot illustrations** (`< 5KB`) for the hero countdown mascot, the empty tryout state, and the consultation card.
- **Empty states** always pair a friendly illustration with a clear CTA (for example, "Belum ada skor tryout. Catat tryout pertamamu!") instead of plain "No data" text.
- **Data visualizations**: an animated SVG progress ring for overall readiness and a responsive sparkline for tryout trends.

## Components

- **Hero readiness card**: days remaining to SNBT, target PTN and major, animated progress ring, and a daily streak pill.
- **Quick-log sheet**: a 2-tap floating `+` button opening a mobile drawer to toggle `Belajar / Latsol / Review` without leaving the screen.
- **Subtest accordion card**: subtest name, segmented 3-color progress bar, and expandable submateri rows with `48px` tap targets.
- **Tentang & konsultasi card**: mission text, the consultant WhatsApp button (`https://wa.me/62881080558047`), and the official SNPMB independence disclaimer.

## Komponen pihak ketiga: Web Awesome

`src/components/ui` tetap sumber kebenaran untuk seluruh UI. Web Awesome hanya
dipakai sebagai pulau terisolasi, dengan aturan berikut:

- **Jangan impor CSS Web Awesome di `layout.tsx`.** `dist/styles/webawesome.css`
  memuat reset global 36KB yang menata `html`, `body`, dan `h1`-`h6` untuk
  seluruh dokumen. Yang diimpor hanya `dist/styles/themes/default.css`, lewat
  `src/app/wa-theme.css`.
- **Urutan layer diatur di `globals.css`.** Layer `wa-*` didaftarkan sebelum
  `theme, base, components, utilities` supaya utility Tailwind selalu menang.
- **Semua `--wa-*` dipetakan ke token di `src/app/wa-theme.css`.** Tidak ada
  override per komponen. Mode gelap mengikuti `html.dark` karena nilai `--wa-*`
  merujuk token semantik, bukan palet bawaan Web Awesome.
- **Wajib klien saja.** Komponen dimuat lewat `next/dynamic` dengan
  `ssr: false`, karena custom element mendefinisikan dirinya saat modul
  dievaluasi dan Node tidak punya `customElements`.
- **Ikon Web Awesome tidak dipakai.** `wa-icon` mengambil berkas dari
  `ka-f.fontawesome.com`. Pakai `lucide-react` atau SVG inline yang sudah ada.
- **Halaman uji:** `/wa-preview`, tidak ditautkan dari navigasi.

## Do's and Don'ts

- **DO** keep the palette to `--color-background`, `--color-primary`, and the cream `--color-landing`.
- **DO** use tactile press shadows and crisp `120ms` micro-interactions on study checkmarks.
- **DO** include lightweight SVG spot illustrations in hero and empty states so the page feels alive.
- **DON'T** use generic blue-to-purple AI gradients, glowing neon cards, or endless pulsing animations.
- **DON'T** scatter decorative emojis in headings or buttons — use clean icons or SVG badges.
- **DON'T** use multi-column tables on screens narrower than `768px`.
