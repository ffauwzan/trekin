import { chromium } from "playwright"
import { spawn } from "node:child_process"
import { mkdirSync } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, "..")
const OUT_DIR = path.join(ROOT, "public", "ppt-assets")
const PORT = 3099
const BASE_URL = `http://127.0.0.1:${PORT}`

mkdirSync(OUT_DIR, { recursive: true })

function isoDaysAgo(days) {
  const d = new Date()
  d.setHours(12, 0, 0, 0)
  d.setDate(d.getDate() - days)
  return d.toISOString().slice(0, 10)
}

const SEED_DATA = {
  "trekin-theme": JSON.stringify("light"),
  "trekin:initialized-v1": JSON.stringify(true),
  trekin_onboarding: JSON.stringify({
    completed: true,
    data: {
      name: "Nadia Putri",
      campus: "Institut Teknologi Bandung",
      major: "Teknik Informatika",
      score: "735",
      date: "2027-04-21",
    },
  }),
  "trekin-target": JSON.stringify({
    targetDate: "2027-04-21",
    kampus: "Institut Teknologi Bandung",
    jurusan: "Teknik Informatika",
    skorAman: "735",
  }),
  "trekin-pinned-subtes": JSON.stringify(["lbi", "pk", "pm"]),
  "trekin-pinned-materi": JSON.stringify(["lbi:0", "lbi:1", "lbi:5", "pk:11", "pm:4"]),
  "trekin-checklist-v2": JSON.stringify({
    pu: {
      0: { status: "paham", tanggalMulai: isoDaysAgo(16), lastReviewDate: isoDaysAgo(9), reviewCount: 3 },
      1: { status: "paham", tanggalMulai: isoDaysAgo(14), lastReviewDate: isoDaysAgo(7), reviewCount: 3 },
      2: { status: "paham", tanggalMulai: isoDaysAgo(12), lastReviewDate: isoDaysAgo(5), reviewCount: 3 },
      3: { status: "dipelajari", tanggalMulai: isoDaysAgo(5), lastReviewDate: isoDaysAgo(2), reviewCount: 1 },
      4: { status: "dipelajari", tanggalMulai: isoDaysAgo(3), lastReviewDate: isoDaysAgo(3), reviewCount: 0 },
      5: { status: "paham", tanggalMulai: isoDaysAgo(11), lastReviewDate: isoDaysAgo(4), reviewCount: 3 },
    },
    ppu: {
      0: { status: "paham", tanggalMulai: isoDaysAgo(15), lastReviewDate: isoDaysAgo(8), reviewCount: 3 },
      1: { status: "paham", tanggalMulai: isoDaysAgo(13), lastReviewDate: isoDaysAgo(6), reviewCount: 3 },
      2: { status: "dipelajari", tanggalMulai: isoDaysAgo(7), lastReviewDate: isoDaysAgo(2), reviewCount: 2 },
      3: { status: "belum", tanggalMulai: null, lastReviewDate: null, reviewCount: 0 },
      6: { status: "dipelajari", tanggalMulai: isoDaysAgo(3), lastReviewDate: isoDaysAgo(3), reviewCount: 0 },
    },
    pbm: {
      0: { status: "paham", tanggalMulai: isoDaysAgo(14), lastReviewDate: isoDaysAgo(7), reviewCount: 3 },
      1: { status: "paham", tanggalMulai: isoDaysAgo(12), lastReviewDate: isoDaysAgo(5), reviewCount: 3 },
      2: { status: "paham", tanggalMulai: isoDaysAgo(10), lastReviewDate: isoDaysAgo(3), reviewCount: 3 },
      3: { status: "dipelajari", tanggalMulai: isoDaysAgo(4), lastReviewDate: isoDaysAgo(2), reviewCount: 1 },
    },
    pk: {
      0: { status: "paham", tanggalMulai: isoDaysAgo(18), lastReviewDate: isoDaysAgo(10), reviewCount: 3 },
      1: { status: "paham", tanggalMulai: isoDaysAgo(16), lastReviewDate: isoDaysAgo(8), reviewCount: 3 },
      2: { status: "paham", tanggalMulai: isoDaysAgo(15), lastReviewDate: isoDaysAgo(7), reviewCount: 3 },
      3: { status: "paham", tanggalMulai: isoDaysAgo(12), lastReviewDate: isoDaysAgo(5), reviewCount: 3 },
      5: { status: "dipelajari", tanggalMulai: isoDaysAgo(6), lastReviewDate: isoDaysAgo(2), reviewCount: 1 },
      9: { status: "dipelajari", tanggalMulai: isoDaysAgo(4), lastReviewDate: isoDaysAgo(4), reviewCount: 0 },
      11: { status: "dipelajari", tanggalMulai: isoDaysAgo(8), lastReviewDate: isoDaysAgo(3), reviewCount: 2 },
      20: { status: "dipelajari", tanggalMulai: isoDaysAgo(3), lastReviewDate: isoDaysAgo(3), reviewCount: 0 },
    },
    lbi: {
      0: { status: "paham", tanggalMulai: isoDaysAgo(12), lastReviewDate: isoDaysAgo(5), reviewCount: 3 },
      1: { status: "dipelajari", tanggalMulai: isoDaysAgo(5), lastReviewDate: isoDaysAgo(2), reviewCount: 1 },
      2: { status: "dipelajari", tanggalMulai: isoDaysAgo(3), lastReviewDate: isoDaysAgo(3), reviewCount: 0 },
      3: { status: "belum", tanggalMulai: null, lastReviewDate: null, reviewCount: 0 },
      4: { status: "belum", tanggalMulai: null, lastReviewDate: null, reviewCount: 0 },
      5: { status: "paham", tanggalMulai: isoDaysAgo(11), lastReviewDate: isoDaysAgo(4), reviewCount: 3 },
      6: { status: "dipelajari", tanggalMulai: isoDaysAgo(7), lastReviewDate: isoDaysAgo(3), reviewCount: 2 },
      7: { status: "dipelajari", tanggalMulai: isoDaysAgo(2), lastReviewDate: isoDaysAgo(2), reviewCount: 0 },
      8: { status: "belum", tanggalMulai: null, lastReviewDate: null, reviewCount: 0 },
      9: { status: "belum", tanggalMulai: null, lastReviewDate: null, reviewCount: 0 },
    },
    lbe: {
      0: { status: "paham", tanggalMulai: isoDaysAgo(15), lastReviewDate: isoDaysAgo(8), reviewCount: 3 },
      1: { status: "paham", tanggalMulai: isoDaysAgo(13), lastReviewDate: isoDaysAgo(6), reviewCount: 3 },
      2: { status: "paham", tanggalMulai: isoDaysAgo(10), lastReviewDate: isoDaysAgo(3), reviewCount: 3 },
      4: { status: "dipelajari", tanggalMulai: isoDaysAgo(5), lastReviewDate: isoDaysAgo(2), reviewCount: 1 },
      6: { status: "belum", tanggalMulai: null, lastReviewDate: null, reviewCount: 0 },
    },
    pm: {
      0: { status: "paham", tanggalMulai: isoDaysAgo(14), lastReviewDate: isoDaysAgo(7), reviewCount: 3 },
      1: { status: "paham", tanggalMulai: isoDaysAgo(11), lastReviewDate: isoDaysAgo(4), reviewCount: 3 },
      2: { status: "paham", tanggalMulai: isoDaysAgo(9), lastReviewDate: isoDaysAgo(2), reviewCount: 3 },
      4: { status: "dipelajari", tanggalMulai: isoDaysAgo(5), lastReviewDate: isoDaysAgo(2), reviewCount: 1 },
      6: { status: "dipelajari", tanggalMulai: isoDaysAgo(3), lastReviewDate: isoDaysAgo(3), reviewCount: 0 },
      13: { status: "paham", tanggalMulai: isoDaysAgo(10), lastReviewDate: isoDaysAgo(3), reviewCount: 3 },
    },
  }),
  "trekin-timer": JSON.stringify({
    dailyMinutes: {
      [isoDaysAgo(6)]: 50,
      [isoDaysAgo(5)]: 75,
      [isoDaysAgo(4)]: 50,
      [isoDaysAgo(3)]: 100,
      [isoDaysAgo(2)]: 75,
      [isoDaysAgo(1)]: 50,
      [isoDaysAgo(0)]: 25,
    },
    dailySessions: {
      [isoDaysAgo(6)]: 2,
      [isoDaysAgo(5)]: 3,
      [isoDaysAgo(4)]: 2,
      [isoDaysAgo(3)]: 4,
      [isoDaysAgo(2)]: 3,
      [isoDaysAgo(1)]: 2,
      [isoDaysAgo(0)]: 1,
    },
    dailySubtesMinutes: {
      [isoDaysAgo(2)]: { lbi: 50, pk: 25 },
      [isoDaysAgo(1)]: { pm: 25, lbe: 25 },
      [isoDaysAgo(0)]: { lbi: 25 },
    },
    lastSubtes: "lbi",
    streak: 7,
    lastActiveDate: isoDaysAgo(0),
  }),
  "trekin-tryout-v2": JSON.stringify({
    sessions: [
      { id: "to-1", label: "TO 1", platform: "Ruangguru", date: isoDaysAgo(35), overallScore: 598 },
      { id: "to-2", label: "TO 2", platform: "Pahamify", date: isoDaysAgo(24), overallScore: 634 },
      { id: "to-3", label: "TO 3", platform: "Zenius", date: isoDaysAgo(14), overallScore: 668 },
      { id: "to-4", label: "TO 4", platform: "Ruangguru", date: isoDaysAgo(4), overallScore: 702 },
    ],
    entries: [
      { id: "e-1", sessionId: "to-1", platform: "Ruangguru", subtes: "PU", score: 610, date: isoDaysAgo(35) },
      { id: "e-2", sessionId: "to-1", platform: "Ruangguru", subtes: "PPU", score: 605, date: isoDaysAgo(35) },
      { id: "e-3", sessionId: "to-1", platform: "Ruangguru", subtes: "PBM", score: 620, date: isoDaysAgo(35) },
      { id: "e-4", sessionId: "to-1", platform: "Ruangguru", subtes: "PK", score: 545, date: isoDaysAgo(35) },
      { id: "e-5", sessionId: "to-1", platform: "Ruangguru", subtes: "LIP", score: 612, date: isoDaysAgo(35) },
      { id: "e-6", sessionId: "to-1", platform: "Ruangguru", subtes: "LBE", score: 630, date: isoDaysAgo(35) },
      { id: "e-7", sessionId: "to-1", platform: "Ruangguru", subtes: "PM", score: 564, date: isoDaysAgo(35) },

      { id: "e-8", sessionId: "to-2", platform: "Pahamify", subtes: "PU", score: 642, date: isoDaysAgo(24) },
      { id: "e-9", sessionId: "to-2", platform: "Pahamify", subtes: "PPU", score: 638, date: isoDaysAgo(24) },
      { id: "e-10", sessionId: "to-2", platform: "Pahamify", subtes: "PBM", score: 650, date: isoDaysAgo(24) },
      { id: "e-11", sessionId: "to-2", platform: "Pahamify", subtes: "PK", score: 590, date: isoDaysAgo(24) },
      { id: "e-12", sessionId: "to-2", platform: "Pahamify", subtes: "LIP", score: 648, date: isoDaysAgo(24) },
      { id: "e-13", sessionId: "to-2", platform: "Pahamify", subtes: "LBE", score: 662, date: isoDaysAgo(24) },
      { id: "e-14", sessionId: "to-2", platform: "Pahamify", subtes: "PM", score: 608, date: isoDaysAgo(24) },

      { id: "e-15", sessionId: "to-3", platform: "Zenius", subtes: "PU", score: 678, date: isoDaysAgo(14) },
      { id: "e-16", sessionId: "to-3", platform: "Zenius", subtes: "PPU", score: 660, date: isoDaysAgo(14) },
      { id: "e-17", sessionId: "to-3", platform: "Zenius", subtes: "PBM", score: 682, date: isoDaysAgo(14) },
      { id: "e-18", sessionId: "to-3", platform: "Zenius", subtes: "PK", score: 632, date: isoDaysAgo(14) },
      { id: "e-19", sessionId: "to-3", platform: "Zenius", subtes: "LIP", score: 685, date: isoDaysAgo(14) },
      { id: "e-20", sessionId: "to-3", platform: "Zenius", subtes: "LBE", score: 694, date: isoDaysAgo(14) },
      { id: "e-21", sessionId: "to-3", platform: "Zenius", subtes: "PM", score: 645, date: isoDaysAgo(14) },

      { id: "e-22", sessionId: "to-4", platform: "Ruangguru", subtes: "PU", score: 712, date: isoDaysAgo(4) },
      { id: "e-23", sessionId: "to-4", platform: "Ruangguru", subtes: "PPU", score: 690, date: isoDaysAgo(4) },
      { id: "e-24", sessionId: "to-4", platform: "Ruangguru", subtes: "PBM", score: 718, date: isoDaysAgo(4) },
      { id: "e-25", sessionId: "to-4", platform: "Ruangguru", subtes: "PK", score: 676, date: isoDaysAgo(4) },
      { id: "e-26", sessionId: "to-4", platform: "Ruangguru", subtes: "LIP", score: 715, date: isoDaysAgo(4) },
      { id: "e-27", sessionId: "to-4", platform: "Ruangguru", subtes: "LBE", score: 724, date: isoDaysAgo(4) },
      { id: "e-28", sessionId: "to-4", platform: "Ruangguru", subtes: "PM", score: 680, date: isoDaysAgo(4) },
    ],
  }),
  "trekin-error-log": JSON.stringify({
    entries: [
      {
        id: "err-1",
        soal: "Salah membaca sumbu grafik logaritma pada teks eksperimen enzim (TO 4 No. 14).",
        topik: "LIP Saintek",
        alasan: "Kurang teliti",
        date: isoDaysAgo(3),
      },
      {
        id: "err-2",
        soal: "Lupa rumus jumlah deret geometri tak hingga saat menghitung pantulan bola.",
        topik: "PK - Barisan & Deret",
        alasan: "Lupa rumus",
        date: isoDaysAgo(4),
      },
      {
        id: "err-3",
        soal: "Terjebak terlalu lama di soal optimasi pertidaksamaan sehingga 3 nomor akhir terlewat.",
        topik: "PM - Optimasi",
        alasan: "Kehabisan waktu",
        date: isoDaysAgo(4),
      },
      {
        id: "err-4",
        soal: "Melewatkan kata 'kecuali' pada evaluasi klaim & bias penulis teks ekonomi.",
        topik: "LIP Soshum",
        alasan: "Kurang teliti",
        date: isoDaysAgo(6),
      },
      {
        id: "err-5",
        soal: "Tertukar antara peluang kejadian saling lepas dan saling bebas.",
        topik: "PK - Peluang",
        alasan: "Lupa rumus",
        date: isoDaysAgo(8),
      },
    ],
  }),
}

async function waitForServer(url, timeoutMs = 120000) {
  const start = Date.now()
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url)
      if (res.ok || res.status === 200 || res.status === 307 || res.status === 308) return true
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 1000))
  }
  throw new Error(`Server did not respond at ${url} within ${timeoutMs}ms`)
}

async function main() {
  console.log(`Starting Next.js dev server at ${BASE_URL}...`)
  const nextBin = path.join(ROOT, "node_modules", "next", "dist", "bin", "next")
  const server = spawn(process.execPath, [nextBin, "dev", "-p", String(PORT), "-H", "127.0.0.1"], {
    cwd: ROOT,
    stdio: ["ignore", "pipe", "pipe"],
    env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" },
  })

  server.stdout.on("data", (d) => process.stdout.write(`[next] ${d}`))
  server.stderr.on("data", (d) => process.stderr.write(`[next-err] ${d}`))

  let browser
  try {
    await waitForServer(`${BASE_URL}/overview`, 120000)
    console.log("Server ready. Launching Chromium...")

    browser = await chromium.launch({ headless: true })
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 2,
      locale: "id-ID",
      colorScheme: "light",
    })

    const page = await context.newPage()

    // Warm up and seed localStorage
    await page.goto(`${BASE_URL}/`, { waitUntil: "networkidle", timeout: 90000 })
    await page.evaluate((seed) => {
      localStorage.clear()
      for (const [k, v] of Object.entries(seed)) {
        localStorage.setItem(k, v)
      }
      document.documentElement.classList.remove("dark")
    }, SEED_DATA)

    const waitReady = async () => {
      await page.waitForTimeout(900)
      await page.evaluate(() => document.fonts.ready)
      await page.waitForTimeout(300)
    }

    // 1. 01-ringkasan.png
    console.log("Capturing 01-ringkasan.png...")
    await page.goto(`${BASE_URL}/overview#ringkasan`, { waitUntil: "networkidle", timeout: 90000 })
    await waitReady()
    await page.screenshot({ path: path.join(OUT_DIR, "01-ringkasan.png"), fullPage: false })

    // 2. 02-checklist-lip.png
    console.log("Capturing 02-checklist-lip.png...")
    await page.goto(`${BASE_URL}/overview#materi/lbi`, { waitUntil: "networkidle", timeout: 90000 })
    await waitReady()
    // Ensure LIP section is expanded
    const lipToggle = page.locator("button[aria-expanded]").filter({ hasText: /Literasi Ilmu Pengetahuan|LIP/i }).first()
    if (await lipToggle.count()) {
      const expanded = await lipToggle.getAttribute("aria-expanded")
      if (expanded !== "true") {
        await lipToggle.click()
        await page.waitForTimeout(400)
      }
      await lipToggle.scrollIntoViewIfNeeded()
      await page.evaluate(() => window.scrollBy(0, -80))
      await page.waitForTimeout(350)
    }
    await page.screenshot({ path: path.join(OUT_DIR, "02-checklist-lip.png"), fullPage: false })

    // 3. 03-antrean-review.png (focused crop of the #antrean-review panel)
    console.log("Capturing 03-antrean-review.png...")
    await page.evaluate(() => window.scrollTo(0, 0))
    await page.waitForTimeout(300)
    const antreanEl = page.locator("#antrean-review")
    if (await antreanEl.count()) {
      await antreanEl.scrollIntoViewIfNeeded()
      await page.waitForTimeout(300)
      await antreanEl.screenshot({ path: path.join(OUT_DIR, "03-antrean-review.png") })
    } else {
      await page.screenshot({ path: path.join(OUT_DIR, "03-antrean-review.png"), fullPage: false })
    }

    // 4. 04-deep-learning.png
    console.log("Capturing 04-deep-learning.png...")
    await page.goto(`${BASE_URL}/overview#deep-learning`, { waitUntil: "networkidle", timeout: 90000 })
    await waitReady()
    // Make sure Timer Fokus tab is active
    const timerTab = page.getByRole("tab", { name: /Timer Fokus/i })
    if (await timerTab.count()) {
      await timerTab.click()
      await page.waitForTimeout(400)
    }
    await page.screenshot({ path: path.join(OUT_DIR, "04-deep-learning.png"), fullPage: false })

    // 5. 05-tryout-jurnal.png (Tryout Tracker)
    console.log("Capturing 05-tryout-jurnal.png...")
    await page.goto(`${BASE_URL}/overview#tryout`, { waitUntil: "networkidle", timeout: 90000 })
    await waitReady()
    await page.screenshot({ path: path.join(OUT_DIR, "05-tryout-jurnal.png"), fullPage: false })

    // 6. 06-jurnal-pribadi.png (Bonus: Jurnal Pribadi so Slide 9 can show both!)
    console.log("Capturing 06-jurnal-pribadi.png...")
    await page.goto(`${BASE_URL}/overview#catatan`, { waitUntil: "networkidle", timeout: 90000 })
    await waitReady()
    await page.screenshot({ path: path.join(OUT_DIR, "06-jurnal-pribadi.png"), fullPage: false })

    console.log("All screenshots captured successfully in", OUT_DIR)
  } finally {
    if (browser) await browser.close()
    if (!server.killed) {
      server.kill("SIGTERM")
      setTimeout(() => {
        try {
          if (!server.killed) server.kill("SIGKILL")
        } catch {}
      }, 2000)
    }
  }
}

main().catch((err) => {
  console.error("Screenshot capture failed:", err)
  process.exit(1)
})
