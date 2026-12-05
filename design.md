---
version: alpha
name: Trekin SNBT 2027 — Tactile Study Studio
description: Warm, tactile, mobile-first design system for Indonesian high school students preparing for SNBT 2027. Inspired by physical study notebooks and gamified habit trackers.
colors:
  bg-canvas: "#FAF8F5"
  bg-surface: "#FFFFFF"
  bg-subtle: "#F2EFE9"
  border-default: "#E7E2DA"
  border-strong: "#D5CEC2"
  text-primary: "#1C1917"
  text-secondary: "#57534E"
  text-muted: "#78716C"
  primary: "#047857"
  primary-hover: "#065F46"
  primary-tint: "#ECFDF5"
  accent-streak: "#D97706"
  accent-streak-tint: "#FEF3C7"
  status-belajar: "#0284C7"
  status-latsol: "#7C3AED"
  status-review: "#059669"
  danger: "#DC2626"
typography:
  display:
    fontFamily: "Plus Jakarta Sans"
    fontSize: "28px"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  h2:
    fontFamily: "Plus Jakarta Sans"
    fontSize: "20px"
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: "-0.015em"
  h3:
    fontFamily: "Plus Jakarta Sans"
    fontSize: "16px"
    fontWeight: 600
    lineHeight: 1.4
  body-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.6
  body-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.5
  metric-num:
    fontFamily: "JetBrains Mono"
    fontSize: "24px"
    fontWeight: 700
    lineHeight: 1.1
  label-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: "12px"
    fontWeight: 600
    lineHeight: 1.2
spacing:
  base: "16px"
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  touch-min: "48px"
rounded:
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "20px"
  full: "9999px"
motion:
  state-change:
    duration: "120ms"
    delay: "0ms"
    timingFunction: "ease-out"
  surface-enter:
    duration: "220ms"
    delay: "0ms"
    timingFunction: "cubic-bezier(0.2, 0, 0, 1)"
  surface-exit:
    duration: "150ms"
    delay: "0ms"
    timingFunction: "cubic-bezier(0.3, 0, 1, 1)"
  milestone-burst:
    duration: "450ms"
    delay: "0ms"
    timingFunction: "cubic-bezier(0.34, 1.56, 0.64, 1)"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "#FFFFFF"
    rounded: "{rounded.md}"
    padding: "12px 20px"
    minHeight: "{spacing.touch-min}"
  card-tactile:
    backgroundColor: "{colors.bg-surface}"
    borderColor: "{colors.border-default}"
    rounded: "{rounded.lg}"
    padding: "16px"
---

# Trekin SNBT 2027 — Design System (`DESIGN.md`)

## Overview

Trekin is a self-paced SNBT 2027 study tracker for Indonesian high school students. The visual language rejects sterile, flat white templates and generic dark-mode neon AI aesthetics in favor of a **Tactile Study Studio** feel: warm paper surfaces, crisp ink typography, physical button press feedback, purposeful micro-animations, and lightweight custom SVG illustrations.

This file is structured for AI coding agents (OpenCode, Cursor, Claude Code) and human developers. Drop `DESIGN.md` in the root of your repository and instruct your agent to follow all tokens and rules below before generating or editing UI.

## Colors

- **Warm Paper Canvas (`#FAF8F5`)**: Main page background. Reduces eye strain during late-night study sessions and avoids the sterile `#FFFFFF` look.
- **Pure Card Surface (`#FFFFFF`) & Soft Stone (`#F2EFE9`)**: Used for content cards and secondary containers to create clear tonal separation against the warm canvas.
- **Deep Forest Emerald (`#047857`)**: Primary brand and action color. Used exclusively for primary CTAs, active navigation indicators, and the WhatsApp Business consultation button.
- **Streak Amber (`#D97706` / `#FEF3C7`)**: Deliberate single accent reserved strictly for daily study streaks, milestone badges, and the "Fokus Hari Ini" priority card.
- **Subtest Progress Semantics**:
  - `Belajar`: `#0284C7` (Sky Blue)
  - `Latsol`: `#7C3AED` (Violet)
  - `Review`: `#059669` (Emerald)
- **Contrast Rule**: Body text (`#1C1917` and `#57534E`) must maintain WCAG AA contrast (`>= 4.5:1`) against `#FAF8F5` and `#FFFFFF`.

## Typography

- **Primary Font (`Plus Jakarta Sans`)**: Friendly, geometric, and highly legible on mobile screens for Indonesian copy.
- **Numeric Font (`JetBrains Mono`)**: Applied strictly with `font-variant-numeric: tabular-nums` for SNBT 2027 countdown days, IRT tryout scores, and completion percentages—never for decorative headings.
- **Mobile Input Floor**: All `<input>` and `<select>` elements must use `font-size >= 16px` (`text-base`) to prevent automatic iOS Safari viewport zoom.

## Layout & Mobile Behavior

- **Mobile-First Single Column (`360px–430px`)**: Never render multi-column data tables on mobile. Convert subtest and tryout tables into vertical tactile card stacks below `md:` (`768px`).
- **Thumb-Zone Navigation**: Place primary views (`Hari Ini`, `Subtes`, `Tryout`, `Tentang`) in a fixed bottom navigation bar with `env(safe-area-inset-bottom)` padding.
- **Touch Targets**: Every interactive button, checkbox row, and tab must have a minimum height of `48px` (`min-h-[48px]`).
- **Rhythm Variation**: Avoid repeating identical card grids down the page. Pair the top hero countdown card (with progress ring) with a compact "Fokus Hari Ini" action banner, followed by expandable subtest accordions.

## Elevation & Depth

Trekin avoids heavy, blurry drop shadows. Depth is achieved through **tactile physical layering** inspired by physical flashcards:

- **Tactile Card Lip**: Cards sit on `#FFFFFF` with a `1px solid #E7E2DA` border and a crisp bottom lip (`box-shadow: 0 2px 0 0 #E7E2DA`).
- **Pressable Primary Buttons**: Primary buttons use a solid bottom edge (`box-shadow: 0 3px 0 0 #065F46`) that compresses on active tap (`transform: translateY(2px); box-shadow: 0 1px 0 0 #065F46`).
- **Subtle Background Texture**: Apply a subtle dot/paper grain pattern (e.g., via PatternCraft or CSS radial-gradient at `< 4%` opacity) behind the Hero Countdown section only. Keep reading and checklist surfaces completely clean.

## Shapes

- **Consistent Radius Hierarchy**:
  - `8px` (`rounded-lg`): Inner badges, status chips, and checkboxes.
  - `12px` (`rounded-xl`): Buttons, form inputs, and inner callout boxes.
  - `16px` (`rounded-2xl`): Main content cards and bottom-sheet drawers.
  - `9999px` (`rounded-full`): Progress bars, streak pills, and floating `+` quick-log button.

## Motion & Micro-Interactions

Use **Motion (Framer Motion)** or lightweight CSS transitions with a clear UX purpose—never endless idle loops:

- **Checkbox Tactile Pop (`120ms ease-out`)**: When a student checks off `Belajar`, `Latsol`, or `Review`, scale the checkmark (`0.9 -> 1.08 -> 1.0`) and smoothly animate the subtest progress bar width.
- **Quick-Log Bottom Sheet (`220ms cubic-bezier(0.2, 0, 0, 1)`)**: Slide-up drawer from the bottom edge with backdrop fade when tapping the floating `+` button.
- **Milestone Celebration (`450ms`)**: Trigger a brief, one-shot confetti or sparkle burst only when a student completes a full topic or crosses 25%, 50%, 75%, or 100% readiness.
- **Reduced Motion**: Wrap all non-essential transitions in `@media (prefers-reduced-motion: reduce)`.

## Visual Assets, Illustrations & Empty States

Eliminate the "zero-image flat page" problem without slowing down 4G mobile loads:

- **Inline Custom SVG Spot Illustrations**: Include lightweight (`< 5KB`) custom SVG illustrations for:
  1. **Hero Countdown Mascot / Badge**: Stylized compass + target PTN emblem next to the SNBT 2027 progress ring.
  2. **Empty Tryout State**: Friendly notebook-and-pencil SVG illustration with a clear CTA ("Belum ada skor tryout. Catat tryout pertamamu!") instead of plain "No data" text.
  3. **Consultation Card Avatar/Icon**: Clean mentor badge alongside the WhatsApp Business CTA (`+62 881-0805-58047`).
- **Data Visualizations**: Render an animated SVG **Progress Ring** for overall SNBT readiness and a responsive **Sparkline Chart** for Tryout IRT trends.

## Components

- **Hero Readiness Card**: Displays days remaining to SNBT 2027, Target PTN & Jurusan, animated SVG progress ring, and daily Streak pill.
- **Quick-Log Bottom Sheet**: 2-tap floating `+` button opening a mobile drawer to toggle `Belajar / Latsol / Review` without leaving the current screen.
- **Subtes Accordion Card**: Shows subtest name (e.g., `Penalaran Umum`), segmented 3-color progress bar, and expandable submateri rows with `48px` tap targets.
- **Tentang & Konsultasi Card**: Combines Trekin's mission, **Konsultan Pendidikan** WhatsApp Business button (`https://wa.me/62881080558047`), and the official SNPMB independence disclaimer.

## Do's and Don'ts

- **DO** keep the active palette focused on Warm Paper (`#FAF8F5`), Emerald (`#047857`), and Streak Amber (`#D97706`).
- **DO** use tactile bottom-lip borders and crisp `120ms` micro-interactions on study checkmarks.
- **DO** include lightweight SVG spot illustrations in hero and empty states so the page feels alive.
- **DON'T** use generic blue-to-purple AI gradients, glowing neon cards, or endless pulsing animations.
- **DON'T** scatter decorative emojis in headings or buttons—use clean icons or SVG badges.
- **DON'T** use multi-column tables on screens narrower than `768px`.
