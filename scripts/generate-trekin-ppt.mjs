import PptxGenJS from "pptxgenjs"
import { existsSync, readFileSync } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, "..")
const ASSETS_DIR = path.join(ROOT, "public", "ppt-assets")
const OUT_FILE = path.join(ROOT, "Strategi_UTBK_SNBT_2027_Trekin.pptx")

// ---------------------------------------------------------------------------
// Design Tokens (aligned with Trekin design.md + workshop projector contrast)
// ---------------------------------------------------------------------------
const C = {
  bg: "F7F8F7",         // cool off-white canvas
  cream: "FAF6E9",      // warm cream landing band (Slide 1 & 12)
  surface: "FFFFFF",    // crisp card surface
  muted: "E9ECEA",      // subtle tint
  border: "D8DDE2",     // clean subtle border
  borderSoft: "E5E7EB",
  ink: "15181A",        // high-contrast primary text
  slate: "334155",      // secondary dark slate
  mutedText: "5B6166",  // helper / caption text
  green: "047857",      // Trekin emerald brand primary
  greenDark: "03543D",
  greenSoft: "E8F4EF",
  blue: "0369A1",       // tertiary / Saintek accent
  blueSoft: "E0F2FE",
  orange: "B45309",     // warning / Soshum / Review accent
  orangeSoft: "FBF3E6",
  rose: "BE123C",       // root-cause / time-out highlight
  roseSoft: "FDECEF",
  grayPh: "EEF0F2",     // placeholder box fill
}

const FONT = "Segoe UI"
const MONO = "Consolas"
const TOTAL_SLIDES = 12
const W = 13.333
const H = 7.5

// ---------------------------------------------------------------------------
// PNG Dimension Reader (pure Node, reads PNG IHDR chunk bytes 16..24)
// ---------------------------------------------------------------------------
function getPngSize(filePath) {
  const buf = readFileSync(filePath)
  if (buf.length >= 24 && buf[0] === 0x89 && buf[1] === 0x50) {
    return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) }
  }
  return { width: 1440, height: 900 }
}

// ---------------------------------------------------------------------------
// Shared Layout Helpers
// ---------------------------------------------------------------------------
function addTopBar(slide, sectionLabel, slideNum, bgColor = C.bg) {
  slide.background = { color: bgColor }

  // Thin emerald accent bar at top edge
  slide.addShape("rect", {
    x: 0,
    y: 0,
    w: W,
    h: 0.08,
    fill: { color: C.green },
    line: { color: C.green, width: 0 },
  })

  // Section pill on top-left
  slide.addShape("roundRect", {
    x: 0.65,
    y: 0.34,
    w: Math.max(2.1, sectionLabel.length * 0.115 + 0.45),
    h: 0.34,
    rectRadius: 0.17,
    fill: { color: C.greenSoft },
    line: { color: C.greenSoft, width: 0 },
  })
  slide.addText(sectionLabel.toUpperCase(), {
    x: 0.65,
    y: 0.34,
    w: Math.max(2.1, sectionLabel.length * 0.115 + 0.45),
    h: 0.34,
    fontFace: FONT,
    fontSize: 11,
    bold: true,
    color: C.green,
    align: "center",
    valign: "middle",
    charSpacing: 0.8,
  })

  // Subtle footer line + branding + slide number
  slide.addShape("line", {
    x: 0.65,
    y: 7.04,
    w: W - 1.3,
    h: 0,
    line: { color: C.borderSoft, width: 0.75 },
  })
  slide.addText("Trekin · Workshop Strategi UTBK-SNBT 2027", {
    x: 0.65,
    y: 7.09,
    w: 6,
    h: 0.28,
    fontFace: FONT,
    fontSize: 11,
    color: C.mutedText,
    valign: "middle",
  })
  slide.addText(`${slideNum} / ${TOTAL_SLIDES}`, {
    x: W - 2.0,
    y: 7.09,
    w: 1.35,
    h: 0.28,
    fontFace: MONO,
    fontSize: 11,
    bold: true,
    color: C.slate,
    align: "right",
    valign: "middle",
  })
}

function addTitle(slide, title, subtitle = null, maxW = W - 1.3) {
  slide.addText(title, {
    x: 0.65,
    y: 0.76,
    w: maxW,
    h: 0.68,
    fontFace: FONT,
    fontSize: 32,
    bold: true,
    color: C.ink,
    valign: "middle",
  })
  if (subtitle) {
    slide.addText(subtitle, {
      x: 0.65,
      y: 1.4,
      w: maxW,
      h: 0.4,
      fontFace: FONT,
      fontSize: 17,
      color: C.mutedText,
      valign: "middle",
    })
  }
}

function addCard(slide, x, y, w, h, opts = {}) {
  slide.addShape("roundRect", {
    x,
    y,
    w,
    h,
    rectRadius: opts.radius ?? 0.14,
    fill: { color: opts.fill ?? C.surface },
    line: { color: opts.border ?? C.border, width: opts.borderWidth ?? 1 },
    shadow: opts.shadow
      ? {
          type: "outer",
          color: "15181A",
          opacity: 0.08,
          blur: 8,
          offset: 2,
          angle: 90,
        }
      : undefined,
  })
}

function addPill(slide, x, y, w, h, text, fillColor, textColor, fontSize = 13) {
  slide.addShape("roundRect", {
    x,
    y,
    w,
    h,
    rectRadius: h / 2,
    fill: { color: fillColor },
    line: { color: fillColor, width: 0 },
  })
  slide.addText(text, {
    x,
    y,
    w,
    h,
    fontFace: FONT,
    fontSize,
    bold: true,
    color: textColor,
    align: "center",
    valign: "middle",
  })
}

/**
 * Renders a screenshot inside a crisp browser/card frame preserving aspect ratio.
 * Falls back to a neat gray dashed placeholder labeled with the filename.
 */
function addScreenshotFrame(slide, fileName, x, y, w, h, caption = null, browserChrome = true) {
  const fullPath = path.join(ASSETS_DIR, fileName)
  const chromeH = browserChrome ? 0.34 : 0
  const pad = 0.08

  // Outer card frame
  addCard(slide, x, y, w, h, {
    fill: C.surface,
    border: C.border,
    borderWidth: 1.25,
    radius: 0.12,
    shadow: true,
  })

  if (browserChrome) {
    // Window header strip
    slide.addShape("rect", {
      x: x + 0.01,
      y: y + 0.01,
      w: w - 0.02,
      h: chromeH,
      fill: { color: "F3F4F6" },
      line: { color: C.borderSoft, width: 0.5 },
    })
    // 3 subtle dots
    const dotColors = ["E5E7EB", "D1D5DB", "9CA3AF"]
    dotColors.forEach((col, i) => {
      slide.addShape("ellipse", {
        x: x + 0.16 + i * 0.18,
        y: y + 0.115,
        w: 0.11,
        h: 0.11,
        fill: { color: col },
        line: { color: col, width: 0 },
      })
    })
    // Address pill
    const addrW = Math.min(3.2, w - 1.2)
    slide.addShape("roundRect", {
      x: x + 0.78,
      y: y + 0.075,
      w: addrW,
      h: 0.19,
      rectRadius: 0.09,
      fill: { color: C.surface },
      line: { color: C.borderSoft, width: 0.5 },
    })
    slide.addText(caption ?? "trekin-121.pages.dev", {
      x: x + 0.78,
      y: y + 0.075,
      w: addrW,
      h: 0.19,
      fontFace: MONO,
      fontSize: 9,
      color: C.mutedText,
      align: "center",
      valign: "middle",
    })
  }

  const innerX = x + pad
  const innerY = y + chromeH + pad
  const innerW = w - pad * 2
  const innerH = h - chromeH - pad * 2

  if (existsSync(fullPath)) {
    const { width: iw, height: ih } = getPngSize(fullPath)
    const imgRatio = iw / ih
    const boxRatio = innerW / innerH

    let dw = innerW
    let dh = innerH
    if (imgRatio > boxRatio) {
      dh = innerW / imgRatio
    } else {
      dw = innerH * imgRatio
    }
    const dx = innerX + (innerW - dw) / 2
    const dy = innerY + (innerH - dh) / 2

    slide.addImage({
      path: fullPath,
      x: dx,
      y: dy,
      w: dw,
      h: dh,
    })
  } else {
    // Clean gray placeholder box if screenshot is missing
    slide.addShape("roundRect", {
      x: innerX,
      y: innerY,
      w: innerW,
      h: innerH,
      rectRadius: 0.08,
      fill: { color: C.grayPh },
      line: { color: "9CA3AF", width: 1.5, dashType: "dash" },
    })
    slide.addText(`Tempel Screenshot Manual\n\n${fileName}\n\n(public/ppt-assets/${fileName})`, {
      x: innerX + 0.2,
      y: innerY + 0.2,
      w: innerW - 0.4,
      h: innerH - 0.4,
      fontFace: FONT,
      fontSize: 15,
      bold: true,
      color: C.slate,
      align: "center",
      valign: "middle",
    })
  }
}

function addBulletList(slide, items, x, y, w, h, opts = {}) {
  const fontSize = opts.fontSize ?? 22
  const color = opts.color ?? C.ink
  const bulletColor = opts.bulletColor ?? C.green
  const gap = opts.gap ?? 0.22

  let curY = y
  const itemH = (h - gap * (items.length - 1)) / items.length

  items.forEach((item) => {
    const isObj = typeof item === "object"
    const lead = isObj ? item.lead : null
    const body = isObj ? item.body : item
    const lineH = opts.itemHeight ?? itemH

    // Crisp circular dot marker
    slide.addShape("ellipse", {
      x: x + 0.02,
      y: curY + 0.14,
      w: 0.14,
      h: 0.14,
      fill: { color: bulletColor },
      line: { color: bulletColor, width: 0 },
    })

    const runs = []
    if (lead) {
      runs.push({
        text: lead + " ",
        options: { bold: true, color: C.ink },
      })
    }
    runs.push({
      text: body,
      options: { bold: false, color: lead ? C.slate : color },
    })

    slide.addText(runs, {
      x: x + 0.28,
      y: curY,
      w: w - 0.28,
      h: lineH,
      fontFace: FONT,
      fontSize,
      lineSpacingMultiple: 1.18,
      valign: "top",
    })

    curY += lineH + gap
  })
}

// ---------------------------------------------------------------------------
// Build Presentation
// ---------------------------------------------------------------------------
const pptx = new PptxGenJS()
pptx.layout = "LAYOUT_WIDE"
pptx.author = "Trekin Workshop Team"
pptx.company = "Trekin"
pptx.subject = "Strategi Belajar UTBK-SNBT 2027 dengan Trekin"
pptx.title = "Strategi Belajar UTBK-SNBT 2027 dengan Trekin"

// ===========================================================================
// SLIDE 1 — JUDUL
// ===========================================================================
{
  const s = pptx.addSlide()
  s.background = { color: C.cream }

  // Left vertical emerald brand accent
  s.addShape("rect", {
    x: 0,
    y: 0,
    w: 0.24,
    h: H,
    fill: { color: C.green },
    line: { color: C.green, width: 0 },
  })

  // Decorative right column soft panel
  addCard(s, 8.65, 0.95, 4.0, 5.55, {
    fill: C.surface,
    border: C.border,
    borderWidth: 1,
    radius: 0.2,
    shadow: true,
  })
  // Mini visual summary inside right card
  addPill(s, 9.05, 1.38, 2.2, 0.36, "FORMAT SNBT 2027", C.greenSoft, C.green, 11)
  const kpis = [
    { val: "7", lbl: "Subtes UTBK", col: C.green },
    { val: "160", lbl: "Total Soal", col: C.blue },
    { val: "195", lbl: "Menit Ujian", col: C.orange },
  ]
  kpis.forEach((k, idx) => {
    const ky = 2.02 + idx * 1.24
    s.addShape("roundRect", {
      x: 9.05,
      y: ky,
      w: 3.2,
      h: 1.0,
      rectRadius: 0.14,
      fill: { color: C.bg },
      line: { color: C.borderSoft, width: 0.75 },
    })
    s.addText(k.val, {
      x: 9.3,
      y: ky + 0.1,
      w: 1.2,
      h: 0.8,
      fontFace: MONO,
      fontSize: 34,
      bold: true,
      color: k.col,
      valign: "middle",
    })
    s.addText(k.lbl, {
      x: 10.48,
      y: ky + 0.1,
      w: 1.65,
      h: 0.8,
      fontFace: FONT,
      fontSize: 17,
      bold: true,
      color: C.slate,
      valign: "middle",
    })
  })
  s.addText("trekin-121.pages.dev", {
    x: 9.05,
    y: 5.82,
    w: 3.2,
    h: 0.4,
    fontFace: MONO,
    fontSize: 14,
    bold: true,
    color: C.green,
    align: "center",
    valign: "middle",
  })

  // Main left title block
  addPill(s, 0.85, 1.35, 3.35, 0.42, "WORKSHOP SISWA · UTBK-SNBT 2027", C.greenSoft, C.green, 12)

  s.addText("Strategi Belajar\nUTBK-SNBT 2027\ndengan Trekin", {
    x: 0.85,
    y: 2.05,
    w: 7.45,
    h: 2.65,
    fontFace: FONT,
    fontSize: 48,
    bold: true,
    color: C.ink,
    lineSpacingMultiple: 1.08,
  })

  s.addShape("rect", {
    x: 0.85,
    y: 4.86,
    w: 1.8,
    h: 0.08,
    fill: { color: C.orange },
    line: { color: C.orange, width: 0 },
  })

  s.addText("Dari Checklist Materi hingga Evaluasi Skor Berbasis Data", {
    x: 0.85,
    y: 5.14,
    w: 7.2,
    h: 0.85,
    fontFace: FONT,
    fontSize: 24,
    color: C.slate,
    lineSpacingMultiple: 1.2,
  })

  s.addText("1 / 12", {
    x: W - 2.0,
    y: 7.04,
    w: 1.35,
    h: 0.28,
    fontFace: MONO,
    fontSize: 11,
    bold: true,
    color: C.mutedText,
    align: "right",
  })
}

// ===========================================================================
// SLIDE 2 — MASALAH UMUM SISWA
// ===========================================================================
{
  const s = pptx.addSlide()
  addTopBar(s, "Akar Masalah", 2)
  addTitle(s, "Kenapa Belajar Sering Tidak Nempel?", "Masalahnya bukan kurang jam belajar, tetapi tidak adanya sistem pelacakan.")

  // Left card: Problem
  addCard(s, 0.65, 2.15, 5.75, 4.45, { fill: C.surface, border: C.border, shadow: true })
  s.addShape("rect", {
    x: 0.65,
    y: 2.15,
    w: 5.75,
    h: 0.12,
    fill: { color: C.orange },
    line: { color: C.orange, width: 0 },
  })
  addPill(s, 1.05, 2.52, 2.8, 0.4, "TANPA TRACKING", C.orangeSoft, C.orange, 13)
  addBulletList(
    s,
    [
      { lead: "Mengulang yang sudah bisa:", body: "Nyaman di topik mudah, merasa produktif tapi skor stagnan." },
      { lead: "Melewatkan kelemahan:", body: "Topik sulit terus tertunda sampai mendekati hari ujian." },
      { lead: "Cepat lupa materi:", body: "Sekali baca tanpa jadwal ulang membuat ingatan turun drastis." },
    ],
    1.05,
    3.18,
    4.95,
    3.1,
    { fontSize: 22, bulletColor: C.orange, gap: 0.22 }
  )

  // Center arrow badge
  s.addShape("ellipse", {
    x: 6.32,
    y: 4.02,
    w: 0.7,
    h: 0.7,
    fill: { color: C.green },
    line: { color: C.surface, width: 3 },
  })
  s.addText("→", {
    x: 6.32,
    y: 4.0,
    w: 0.7,
    h: 0.7,
    fontFace: FONT,
    fontSize: 28,
    bold: true,
    color: C.surface,
    align: "center",
    valign: "middle",
  })

  // Right card: Solution
  addCard(s, 6.95, 2.15, 5.73, 4.45, { fill: C.greenSoft, border: C.green, borderWidth: 1.5, shadow: true })
  s.addShape("rect", {
    x: 6.95,
    y: 2.15,
    w: 5.73,
    h: 0.12,
    fill: { color: C.green },
    line: { color: C.green, width: 0 },
  })
  addPill(s, 7.35, 2.52, 3.6, 0.4, "SOLUSI BERBASIS BUKTI", C.green, C.surface, 13)
  addBulletList(
    s,
    [
      { lead: "Active Recall:", body: "Uji diri langsung dari soal & catatan, bukan sekadar membaca ulang." },
      { lead: "Spaced Repetition:", body: "Ulang materi di jeda terukur agar pindah ke memori jangka panjang." },
      { lead: "Fokus Terdata:", body: "Setiap menit belajar & kesalahan tryout tercatat rapi." },
    ],
    7.35,
    3.18,
    4.95,
    3.1,
    { fontSize: 22, bulletColor: C.green, gap: 0.22 }
  )
}

// ===========================================================================
// SLIDE 3 — UPDATE RESMI UTBK-SNBT 2027
// ===========================================================================
{
  const s = pptx.addSlide()
  addTopBar(s, "Update Resmi SNPMB", 3)
  addTitle(s, "Update Resmi UTBK-SNBT 2027", "Pengumuman SNPMB 2027 (15 Des 2026) · Permendiktisaintek No. 3 Tahun 2026")

  // Top KPI strip (3 cards)
  const stats = [
    { num: "30", unit: "soal", label: "LIP (dulu LBI)", color: C.blue, soft: C.blueSoft },
    { num: "160", unit: "soal", label: "Total Seluruh Subtes", color: C.green, soft: C.greenSoft },
    { num: "195", unit: "menit", label: "Durasi Total UTBK", color: C.orange, soft: C.orangeSoft },
  ]
  stats.forEach((st, i) => {
    const sx = 0.65 + i * 4.12
    addCard(s, sx, 2.02, 3.82, 1.52, { fill: st.soft, border: st.color, borderWidth: 1.25 })
    s.addText(
      [
        { text: st.num + " ", options: { fontFace: MONO, fontSize: 44, bold: true, color: st.color } },
        { text: st.unit, options: { fontFace: FONT, fontSize: 20, bold: true, color: st.color } },
      ],
      { x: sx + 0.3, y: 2.15, w: 3.2, h: 0.78, valign: "middle" }
    )
    s.addText(st.label, {
      x: sx + 0.3,
      y: 2.94,
      w: 3.2,
      h: 0.42,
      fontFace: FONT,
      fontSize: 18,
      bold: true,
      color: C.ink,
    })
  })

  // Main change rows
  addCard(s, 0.65, 3.88, 12.03, 2.86, { fill: C.surface, border: C.border, shadow: true })
  const rows = [
    {
      tag: "PERUBAHAN UTAMA",
      tagBg: C.blueSoft,
      tagFg: C.blue,
      text: "LBI bertransformasi menjadi Literasi Ilmu Pengetahuan (LIP) — tetap 30 soal.",
    },
    {
      tag: "PENEGASAN NAMA",
      tagBg: C.greenSoft,
      tagFg: C.green,
      text: "Literasi dalam Bahasa Inggris dipertegas menjadi Literasi Bahasa Inggris (LBE).",
    },
    {
      tag: "FORMAT TETAP",
      tagBg: C.orangeSoft,
      tagFg: C.orange,
      text: "Total ujian tetap 160 soal dalam 195 menit di 7 subtes (TPS & Tes Literasi).",
    },
  ]
  rows.forEach((r, i) => {
    const ry = 4.14 + i * 0.84
    addPill(s, 1.0, ry + 0.06, 2.45, 0.42, r.tag, r.tagBg, r.tagFg, 11.5)
    s.addText(r.text, {
      x: 3.7,
      y: ry,
      w: 8.65,
      h: 0.56,
      fontFace: FONT,
      fontSize: 22,
      bold: i === 0,
      color: C.ink,
      valign: "middle",
    })
    if (i < 2) {
      s.addShape("line", {
        x: 1.0,
        y: ry + 0.7,
        w: 11.3,
        h: 0,
        line: { color: C.borderSoft, width: 0.75 },
      })
    }
  })
}

// ===========================================================================
// SLIDE 4 — BEDAH SINGKAT LIP
// ===========================================================================
{
  const s = pptx.addSlide()
  addTopBar(s, "Bedah LIP 2027", 4)
  addTitle(s, "Bedah Singkat: Literasi Ilmu Pengetahuan (LIP)", "Terdiri dari dua fokus lintas disiplin dengan skor terpisah.")

  // Badge showing separate score
  addPill(s, 9.65, 0.82, 3.03, 0.46, "2 FOKUS · SKOR TERPISAH", C.ink, C.surface, 12.5)

  // Left: Saintek
  addCard(s, 0.65, 2.15, 5.8, 4.45, { fill: C.surface, border: C.blue, borderWidth: 1.5, shadow: true })
  s.addShape("roundRect", {
    x: 0.65,
    y: 2.15,
    w: 5.8,
    h: 0.92,
    rectRadius: 0.14,
    fill: { color: C.blue },
    line: { color: C.blue, width: 0 },
  })
  // Square bottom corners of header strip
  s.addShape("rect", {
    x: 0.65,
    y: 2.65,
    w: 5.8,
    h: 0.42,
    fill: { color: C.blue },
    line: { color: C.blue, width: 0 },
  })
  s.addText("LIP · SAINTEK", {
    x: 1.05,
    y: 2.26,
    w: 5.0,
    h: 0.68,
    fontFace: FONT,
    fontSize: 26,
    bold: true,
    color: C.surface,
    valign: "middle",
  })
  addBulletList(
    s,
    [
      "Memahami teks saintifik & istilah teknis.",
      "Membaca grafik, tabel, dan diagram ilmiah.",
      "Mengidentifikasi variabel & metode eksperimen.",
      "Penalaran sebab-akibat berbasis bukti sains.",
    ],
    1.05,
    3.42,
    5.0,
    2.9,
    { fontSize: 22, bulletColor: C.blue, gap: 0.2 }
  )

  // Right: Soshum
  addCard(s, 6.88, 2.15, 5.8, 4.45, { fill: C.surface, border: C.orange, borderWidth: 1.5, shadow: true })
  s.addShape("roundRect", {
    x: 6.88,
    y: 2.15,
    w: 5.8,
    h: 0.92,
    rectRadius: 0.14,
    fill: { color: C.orange },
    line: { color: C.orange, width: 0 },
  })
  s.addShape("rect", {
    x: 6.88,
    y: 2.65,
    w: 5.8,
    h: 0.42,
    fill: { color: C.orange },
    line: { color: C.orange, width: 0 },
  })
  s.addText("LIP · SOSHUM", {
    x: 7.28,
    y: 2.26,
    w: 5.0,
    h: 0.68,
    fontFace: FONT,
    fontSize: 26,
    bold: true,
    color: C.surface,
    valign: "middle",
  })
  addBulletList(
    s,
    [
      "Wacana sosial, ekonomi, sejarah, dan budaya.",
      "Evaluasi argumen, klaim, serta bias penulis.",
      "Inferensi data statistik & tren sosial.",
      "Keterkaitan fenomena lintas disiplin ilmu.",
    ],
    7.28,
    3.42,
    5.0,
    2.9,
    { fontSize: 22, bulletColor: C.orange, gap: 0.2 }
  )
}

// ===========================================================================
// SLIDE 5 — KENALAN DENGAN TREKIN
// ===========================================================================
{
  const s = pptx.addSlide()
  addTopBar(s, "Mengenal Trekin", 5)
  addTitle(s, "Kenalan dengan Trekin", "Study tracker ringan agar progres UTBK-SNBT 2027 selalu terukur.", 5.1)

  addBulletList(
    s,
    [
      { lead: "Berbasis localStorage:", body: "Data tersimpan otomatis langsung di browser kamu." },
      { lead: "Tanpa ribet login:", body: "Buka tautan, isi target kampus, langsung pakai." },
      { lead: "Satu dashboard utuh:", body: "Ringkasan kesiapan, 7 subtes, timer, tryout & jurnal." },
    ],
    0.65,
    2.58,
    4.65,
    3.3,
    { fontSize: 21, bulletColor: C.green, gap: 0.28 }
  )

  addPill(s, 0.65, 6.08, 3.6, 0.48, "trekin-121.pages.dev", C.green, C.surface, 15)

  addScreenshotFrame(
    s,
    "01-ringkasan.png",
    5.55,
    0.88,
    7.13,
    5.78,
    "trekin-121.pages.dev/overview#ringkasan"
  )
}

// ===========================================================================
// SLIDE 6 — FITUR 1: CHECKLIST MATERI 7 SUBTES
// ===========================================================================
{
  const s = pptx.addSlide()
  addTopBar(s, "Fitur 1 · Checklist", 6)
  addTitle(s, "Checklist Materi 7 Subtes", "Pantau setiap topik — termasuk materi baru LIP Saintek & Soshum.", 5.2)

  // Visual 3-status progression badges
  const statuses = [
    { txt: "Belum", bg: C.muted, fg: C.slate },
    { txt: "Review", bg: C.orangeSoft, fg: C.orange },
    { txt: "Yakin", bg: C.greenSoft, fg: C.green },
  ]
  statuses.forEach((st, i) => {
    const px = 0.65 + i * 1.56
    addPill(s, px, 2.34, 1.24, 0.46, st.txt, st.bg, st.fg, 14)
    if (i < 2) {
      s.addText("→", {
        x: px + 1.25,
        y: 2.34,
        w: 0.3,
        h: 0.46,
        fontFace: FONT,
        fontSize: 18,
        bold: true,
        color: C.mutedText,
        align: "center",
        valign: "middle",
      })
    }
  })

  addBulletList(
    s,
    [
      { lead: "3 status jelas:", body: "Ubah progres dari Belum → Review → Yakin." },
      { lead: "Pin prioritas bintang:", body: "Tandai topik lemah agar selalu tampil di atas." },
      { lead: "LIP Saintek & Soshum:", body: "10 indikator kompetensi baru sudah terpetakan." },
    ],
    0.65,
    3.18,
    4.55,
    3.3,
    { fontSize: 21, bulletColor: C.blue, gap: 0.28 }
  )

  addScreenshotFrame(
    s,
    "02-checklist-lip.png",
    5.48,
    0.88,
    7.2,
    5.78,
    "trekin-121.pages.dev/overview#materi/lbi"
  )
}

// ===========================================================================
// SLIDE 7 — FITUR 2: SPACED REPETITION OTOMATIS
// ===========================================================================
{
  const s = pptx.addSlide()
  addTopBar(s, "Fitur 2 · Spaced Repetition", 7)
  addTitle(s, "Spaced Repetition Otomatis", "Ulang topik tepat sebelum lupa lewat Antrean Review Hari Ini.", 7.3)

  // Visual horizontal H+1 -> H+3 -> H+7 timeline
  const stages = [
    { day: "H+1", label: "Review 1\nPendalaman Awal", bg: C.blueSoft, fg: C.blue },
    { day: "H+3", label: "Review 2\nUji Ingatan", bg: C.orangeSoft, fg: C.orange },
    { day: "H+7", label: "Review 3\nStatus Yakin!", bg: C.greenSoft, fg: C.green },
  ]
  stages.forEach((sg, i) => {
    const sx = 0.65 + i * 2.48
    addCard(s, sx, 2.38, 2.08, 1.85, { fill: sg.bg, border: sg.fg, borderWidth: 1.5 })
    s.addText(sg.day, {
      x: sx,
      y: 2.58,
      w: 2.08,
      h: 0.72,
      fontFace: MONO,
      fontSize: 34,
      bold: true,
      color: sg.fg,
      align: "center",
      valign: "middle",
    })
    s.addText(sg.label, {
      x: sx + 0.1,
      y: 3.32,
      w: 1.88,
      h: 0.76,
      fontFace: FONT,
      fontSize: 15,
      bold: true,
      color: C.ink,
      align: "center",
      valign: "middle",
    })
    if (i < 2) {
      s.addText("→", {
        x: sx + 2.09,
        y: 3.0,
        w: 0.38,
        h: 0.6,
        fontFace: FONT,
        fontSize: 24,
        bold: true,
        color: C.slate,
        align: "center",
        valign: "middle",
      })
    }
  })

  addBulletList(
    s,
    [
      { lead: "Otomatis masuk antrean:", body: "Setiap topik berstatus Review dijadwalkan ulang." },
      { lead: "Tanda jatuh tempo:", body: "Siswa langsung tahu topik mana yang wajib diulang hari ini." },
      { lead: "Hemat waktu:", body: "Fokus hanya pada materi yang mulai pudar." },
    ],
    0.65,
    4.58,
    7.05,
    2.1,
    { fontSize: 20, bulletColor: C.orange, gap: 0.16 }
  )

  // Right vertical card framing the #antrean-review screenshot
  addScreenshotFrame(
    s,
    "03-antrean-review.png",
    8.1,
    0.85,
    4.58,
    5.88,
    "Antrean Review Hari Ini",
    true
  )
}

// ===========================================================================
// SLIDE 8 — FITUR 3: DEEP LEARNING TIMER
// ===========================================================================
{
  const s = pptx.addSlide()
  addTopBar(s, "Fitur 3 · Deep Learning", 8)
  addTitle(s, "Deep Learning Timer", "Sesi fokus 25 menit untuk satu topik tanpa distraksi.", 5.1)

  // Big focal 25-minute badge card
  addCard(s, 0.65, 2.24, 4.45, 1.38, { fill: C.greenSoft, border: C.green, borderWidth: 1.5 })
  s.addText("25", {
    x: 0.9,
    y: 2.34,
    w: 1.25,
    h: 1.18,
    fontFace: MONO,
    fontSize: 52,
    bold: true,
    color: C.green,
    valign: "middle",
  })
  s.addText("Menit Fokus\n1 Topik · Tanpa Distraksi", {
    x: 2.15,
    y: 2.4,
    w: 2.8,
    h: 1.05,
    fontFace: FONT,
    fontSize: 19,
    bold: true,
    color: C.ink,
    valign: "middle",
  })

  addBulletList(
    s,
    [
      { lead: "Satu subtes per sesi:", body: "Pilih topik dulu sebelum tombol Mulai ditekan." },
      { lead: "Streak harian tercatat:", body: "Bangun ritme belajar konsisten setiap hari." },
      { lead: "Mode Kuis HOTS:", body: "Tersedia tab pendalaman untuk uji pemahaman aktif." },
    ],
    0.65,
    4.02,
    4.55,
    2.65,
    { fontSize: 21, bulletColor: C.green, gap: 0.24 }
  )

  addScreenshotFrame(
    s,
    "04-deep-learning.png",
    5.48,
    0.88,
    7.2,
    5.78,
    "trekin-121.pages.dev/overview#deep-learning"
  )
}

// ===========================================================================
// SLIDE 9 — FITUR 4: TRYOUT & JURNAL PRIBADI
// ===========================================================================
{
  const s = pptx.addSlide()
  addTopBar(s, "Fitur 4 · Evaluasi Data", 9)
  addTitle(s, "Tryout & Jurnal Pribadi", "Jangan hanya simpan skor — pahami akar masalah setiap kesalahan.", 11.8)

  // Left: Root-cause pill cards
  s.addText("3 Kategori Akar Masalah di Jurnal:", {
    x: 0.65,
    y: 2.02,
    w: 4.5,
    h: 0.4,
    fontFace: FONT,
    fontSize: 18,
    bold: true,
    color: C.ink,
  })

  const causes = [
    { label: "Kurang teliti", desc: "Salah baca grafik, tanda negatif, atau kata 'kecuali'.", bg: C.orangeSoft, fg: C.orange },
    { label: "Lupa rumus", desc: "Konsep belum kuat sehingga butuh masuk Antrean Review.", bg: C.blueSoft, fg: C.blue },
    { label: "Kehabisan waktu", desc: "Perlu latihan pacing per nomor agar tidak panik.", bg: C.roseSoft, fg: C.rose },
  ]
  causes.forEach((c, i) => {
    const cy = 2.55 + i * 1.32
    addCard(s, 0.65, cy, 4.45, 1.12, { fill: c.bg, border: c.fg, borderWidth: 1.25 })
    s.addText(c.label, {
      x: 0.9,
      y: cy + 0.14,
      w: 3.95,
      h: 0.36,
      fontFace: FONT,
      fontSize: 20,
      bold: true,
      color: c.fg,
    })
    s.addText(c.desc, {
      x: 0.9,
      y: cy + 0.52,
      w: 3.95,
      h: 0.5,
      fontFace: FONT,
      fontSize: 14.5,
      color: C.ink,
    })
  })

  // Right: Show Tryout AND Jurnal screenshots stacked neatly if bonus exists
  const hasJurnal = existsSync(path.join(ASSETS_DIR, "06-jurnal-pribadi.png"))
  if (hasJurnal) {
    addScreenshotFrame(
      s,
      "05-tryout-jurnal.png",
      5.42,
      1.98,
      7.26,
      2.35,
      "Tryout Tracker · Tren Skor per Sesi",
      true
    )
    addScreenshotFrame(
      s,
      "06-jurnal-pribadi.png",
      5.42,
      4.48,
      7.26,
      2.32,
      "Jurnal Pribadi · Log Kesalahan & Evaluasi",
      true
    )
  } else {
    addScreenshotFrame(
      s,
      "05-tryout-jurnal.png",
      5.42,
      2.02,
      7.26,
      4.65,
      "trekin-121.pages.dev/overview#tryout",
      true
    )
  }
}

// ===========================================================================
// SLIDE 10 — RUTINITAS HARIAN 3 LANGKAH
// ===========================================================================
{
  const s = pptx.addSlide()
  addTopBar(s, "Rutinitas Harian", 10)
  addTitle(s, "Rutinitas Harian 3 Langkah", "Cukup 35–60 menit per hari secara konsisten, bukan marathon akhir pekan.")

  const steps = [
    {
      num: "01",
      time: "5 MENIT",
      title: "Cek Antrean Review",
      desc: "Buka Trekin dan lihat topik mana yang jatuh tempo hari ini agar prioritas langsung jelas.",
      color: C.blue,
      soft: C.blueSoft,
    },
    {
      num: "02",
      time: "25–50 MENIT",
      title: "1–2 Sesi Fokus",
      desc: "Jalankan Deep Learning Timer 25 menit untuk satu topik. Singkirkan distraksi layar.",
      color: C.green,
      soft: C.greenSoft,
    },
    {
      num: "03",
      time: "5 MENIT",
      title: "Update & Catat Error",
      desc: "Perbarui status materi dan catat alasan kesalahan soal di Jurnal Pribadi.",
      color: C.orange,
      soft: C.orangeSoft,
    },
  ]

  steps.forEach((st, i) => {
    const sx = 0.65 + i * 4.12
    addCard(s, sx, 2.38, 3.8, 3.8, { fill: C.surface, border: st.color, borderWidth: 1.5, shadow: true })

    // Colored top bar
    s.addShape("roundRect", {
      x: sx,
      y: 2.38,
      w: 3.8,
      h: 0.14,
      rectRadius: 0.07,
      fill: { color: st.color },
      line: { color: st.color, width: 0 },
    })

    s.addText(st.num, {
      x: sx + 0.34,
      y: 2.75,
      w: 1.2,
      h: 0.72,
      fontFace: MONO,
      fontSize: 40,
      bold: true,
      color: st.color,
    })

    addPill(s, sx + 1.98, 2.9, 1.52, 0.42, st.time, st.soft, st.color, 12)

    s.addText(st.title, {
      x: sx + 0.34,
      y: 3.74,
      w: 3.12,
      h: 0.56,
      fontFace: FONT,
      fontSize: 24,
      bold: true,
      color: C.ink,
    })

    s.addText(st.desc, {
      x: sx + 0.34,
      y: 4.38,
      w: 3.12,
      h: 1.48,
      fontFace: FONT,
      fontSize: 19,
      color: C.slate,
      lineSpacingMultiple: 1.22,
    })

    if (i < 2) {
      s.addText("→", {
        x: sx + 3.8,
        y: 3.98,
        w: 0.32,
        h: 0.55,
        fontFace: FONT,
        fontSize: 24,
        bold: true,
        color: C.mutedText,
        align: "center",
        valign: "middle",
      })
    }
  })

  // Bottom total summary bar
  addPill(s, 4.12, 6.4, 5.1, 0.46, "Total: ~35–60 menit / hari · Konsisten lebih menang!", C.ink, C.surface, 14)
}

// ===========================================================================
// SLIDE 11 — ACTION PLAN MINGGU INI
// ===========================================================================
{
  const s = pptx.addSlide()
  addTopBar(s, "Action Plan", 11)
  addTitle(s, "Action Plan Minggu Ini", "Tiga langkah konkret yang bisa kamu selesaikan langsung hari ini.")

  const actions = [
    {
      num: "1",
      title: "Buka trekin-121.pages.dev",
      desc: "Akses dari browser laptop atau HP biasa (hindari mode Incognito agar data tersimpan aman).",
      color: C.blue,
      soft: C.blueSoft,
    },
    {
      num: "2",
      title: "Set Target Kampus & Skor",
      desc: "Isi kampus tujuan, jurusan impian, skor aman, serta tanggal ujian UTBK-SNBT 2027.",
      color: C.orange,
      soft: C.orangeSoft,
    },
    {
      num: "3",
      title: "Tandai 3 Materi Prioritas Pertama",
      desc: "Pilih 3 topik terlemah (termasuk LIP Saintek/Soshum), klik bintang & mulai sesi 25 menit.",
      color: C.green,
      soft: C.greenSoft,
    },
  ]

  addCard(s, 0.65, 2.08, 12.03, 3.68, { fill: C.surface, border: C.border, shadow: true })

  actions.forEach((a, i) => {
    const ay = 2.38 + i * 1.12
    // Numbered circular checkbox
    s.addShape("ellipse", {
      x: 1.05,
      y: ay + 0.08,
      w: 0.66,
      h: 0.66,
      fill: { color: a.soft },
      line: { color: a.color, width: 2 },
    })
    s.addText(a.num, {
      x: 1.05,
      y: ay + 0.08,
      w: 0.66,
      h: 0.66,
      fontFace: MONO,
      fontSize: 22,
      bold: true,
      color: a.color,
      align: "center",
      valign: "middle",
    })

    s.addText(a.title, {
      x: 1.98,
      y: ay,
      w: 9.8,
      h: 0.42,
      fontFace: FONT,
      fontSize: 24,
      bold: true,
      color: C.ink,
    })
    s.addText(a.desc, {
      x: 1.98,
      y: ay + 0.42,
      w: 9.9,
      h: 0.48,
      fontFace: FONT,
      fontSize: 18,
      color: C.slate,
    })

    if (i < 2) {
      s.addShape("line", {
        x: 1.05,
        y: ay + 0.96,
        w: 11.2,
        h: 0,
        line: { color: C.borderSoft, width: 0.75 },
      })
    }
  })

  // Prominent CTA strip
  addCard(s, 0.65, 6.02, 12.03, 0.8, { fill: C.green, border: C.green, radius: 0.14 })
  s.addText("Mulai sekarang di  trekin-121.pages.dev", {
    x: 0.65,
    y: 6.02,
    w: 12.03,
    h: 0.8,
    fontFace: FONT,
    fontSize: 24,
    bold: true,
    color: C.surface,
    align: "center",
    valign: "middle",
  })
}

// ===========================================================================
// SLIDE 12 — PENUTUP & Q&A
// ===========================================================================
{
  const s = pptx.addSlide()
  s.background = { color: C.cream }

  // Top & bottom brand accent bars
  s.addShape("rect", {
    x: 0,
    y: 0,
    w: W,
    h: 0.14,
    fill: { color: C.green },
    line: { color: C.green, width: 0 },
  })
  s.addShape("rect", {
    x: 0,
    y: H - 0.14,
    w: W,
    h: 0.14,
    fill: { color: C.green },
    line: { color: C.green, width: 0 },
  })

  addPill(s, 5.16, 1.32, 3.0, 0.44, "PENUTUP & SESI Q&A", C.greenSoft, C.green, 13)

  // Main Quote Card
  addCard(s, 1.35, 2.08, 10.63, 2.65, {
    fill: C.surface,
    border: C.border,
    borderWidth: 1.25,
    radius: 0.2,
    shadow: true,
  })
  s.addText("“", {
    x: 1.72,
    y: 2.06,
    w: 0.9,
    h: 0.9,
    fontFace: FONT,
    fontSize: 72,
    bold: true,
    color: C.green,
  })
  s.addText("Konsistensi kecil yang tercatat lebih kuat\ndaripada belajar SKS tanpa arah.", {
    x: 2.15,
    y: 2.52,
    w: 9.03,
    h: 1.72,
    fontFace: FONT,
    fontSize: 33,
    bold: true,
    color: C.ink,
    align: "center",
    valign: "middle",
    lineSpacingMultiple: 1.25,
  })

  // CTA Link Badge
  addCard(s, 4.16, 5.18, 5.0, 0.78, { fill: C.green, border: C.green, radius: 0.39, shadow: true })
  s.addText("trekin-121.pages.dev", {
    x: 4.16,
    y: 5.18,
    w: 5.0,
    h: 0.78,
    fontFace: MONO,
    fontSize: 22,
    bold: true,
    color: C.surface,
    align: "center",
    valign: "middle",
  })

  s.addText("Terima kasih · Silakan ajukan pertanyaan atau mulai demo langsung!", {
    x: 1.0,
    y: 6.26,
    w: W - 2.0,
    h: 0.45,
    fontFace: FONT,
    fontSize: 19,
    color: C.slate,
    align: "center",
    valign: "middle",
  })

  s.addText("12 / 12", {
    x: W - 2.0,
    y: 6.95,
    w: 1.35,
    h: 0.28,
    fontFace: MONO,
    fontSize: 11,
    bold: true,
    color: C.mutedText,
    align: "right",
  })
}

// ---------------------------------------------------------------------------
// Save Output
// ---------------------------------------------------------------------------
await pptx.writeFile({ fileName: OUT_FILE })
console.log("Presentation generated successfully:", OUT_FILE)
console.log("Total slides:", TOTAL_SLIDES)
