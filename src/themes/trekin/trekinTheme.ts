import { defineTheme } from "@astryxdesign/core/theme"

const sans =
  '"Plus Jakarta Sans", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif'

/**
 * Tema Astryx yang memakai token Trekin, dengan dukungan light/dark mode
 * melalui tuple [light, dark]. Komponen Astryx yang ditambahkan nanti akan
 * otomatis mengikuti tema yang dipilih pengguna.
 *
 * Palet: Tactile Study Studio (kertas hangat, tinta, emerald).
 */
export const trekinTheme = defineTheme({
  name: "trekin",
  tokens: {
    "--font-family-body": sans,
    "--font-family-heading": sans,

    "--color-background-body": ["#faf8f5", "#17130f"],
    "--color-background-surface": ["#ffffff", "#211c17"],
    "--color-background-card": ["#ffffff", "#211c17"],
    "--color-background-popover": ["#ffffff", "#211c17"],
    "--color-background-muted": ["#f2efe9", "#2a2420"],

    "--color-text-primary": ["#1c1917", "#f5f1ea"],
    "--color-text-secondary": ["#57534e", "#c9c1b4"],
    "--color-text-disabled": ["#a8a093", "#6b6257"],
    "--color-text-accent": ["#047857", "#34d399"],

    "--color-icon-primary": ["#1c1917", "#f5f1ea"],
    "--color-icon-secondary": ["#78716c", "#c9c1b4"],

    "--color-border": ["#e7e2da", "#3a332c"],
    "--color-border-emphasized": ["#d5cec2", "#4a423a"],

    "--color-accent": ["#047857", "#34d399"],
    "--color-on-accent": ["#ffffff", "#17130f"],

    "--color-success": ["#059669", "#34d399"],
    "--color-success-muted": ["#ecfdf5", "#052e23"],
    "--color-on-success": ["#ffffff", "#052e23"],
    "--color-text-success": ["#047857", "#6ee7b7"],

    "--color-warning": ["#d97706", "#fbbf24"],
    "--color-warning-muted": ["#fef3c7", "#3f2a08"],
    "--color-on-warning": ["#1c1917", "#3f2a08"],
    "--color-text-warning": ["#92400e", "#fcd34d"],

    "--color-error": ["#dc2626", "#f87171"],
    "--color-error-muted": ["#fee2e2", "#451a1a"],
    "--color-on-error": ["#ffffff", "#451a1a"],
    "--color-text-error": ["#b91c1c", "#fca5a5"],

    "--color-info": ["#0284c7", "#38bdf8"],
    "--color-info-muted": ["#e0f2fe", "#0b3b52"],
    "--color-on-info": ["#ffffff", "#0b3b52"],
    "--color-text-info": ["#075985", "#7dd3fc"],

    "--radius-inner": "8px",
    "--radius-element": "12px",
    "--radius-container": "16px",
    "--radius-page": "20px",

    "--text-body-size": "1rem",
    "--text-body-leading": "1.6",
  },
})
