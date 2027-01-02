import {
  getRequestSession,
  type AccessEnv,
} from "../../../src/core/network/access-server"

export type ScanEnv = AccessEnv & {
  GEMINI_API_KEY?: string
  GEMINI_MODEL?: string
}

type PagesContext = {
  request: Request
  env: ScanEnv
}

type SubtestCode = "PU" | "PPU" | "PBM" | "PK" | "LIP" | "LBE" | "PM"
type ConfidenceLevel = "high" | "medium" | "low"

type ScanImageInput = {
  mimeType: string
  dataBase64: string
}

type NormalizedSubtest = {
  code: SubtestCode
  score: number | null
  confidence: ConfidenceLevel
}

export type NormalizedScanResult = {
  isTryoutResult: boolean
  platform: string | null
  label: string | null
  date: string | null
  overallScore: number | null
  subtests: NormalizedSubtest[]
}

const DAILY_SCAN_LIMIT = 3
const MAX_IMAGES = 2
const MAX_BASE64_LENGTH = 3_000_000 // ~2.2 MB biner per gambar
const DEFAULT_GEMINI_MODEL = "gemini-2.5-flash"
const RETRY_DELAY_MS = 250

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
])

const CANONICAL_CODES: readonly SubtestCode[] = [
  "PU",
  "PPU",
  "PBM",
  "PK",
  "LIP",
  "LBE",
  "PM",
]

const SUBTEST_ALIASES: Record<string, SubtestCode> = {
  PU: "PU",
  "PENALARAN UMUM": "PU",
  "KEMAMPUAN PENALARAN UMUM": "PU",
  PPU: "PPU",
  "PENGETAHUAN DAN PEMAHAMAN UMUM": "PPU",
  "PENGETAHUAN & PEMAHAMAN UMUM": "PPU",
  PBM: "PBM",
  "PEMAHAMAN BACAAN DAN MENULIS": "PBM",
  "PEMAHAMAN BACAAN & MENULIS": "PBM",
  PK: "PK",
  "PENGETAHUAN KUANTITATIF": "PK",
  LIP: "LIP",
  LBI: "LIP",
  LIND: "LIP",
  "LITERASI ILMU PENGETAHUAN": "LIP",
  "LITERASI DALAM BAHASA INDONESIA": "LIP",
  "LITERASI BAHASA INDONESIA": "LIP",
  LBE: "LBE",
  LING: "LBE",
  "LITERASI DALAM BAHASA INGGRIS": "LBE",
  "LITERASI BAHASA INGGRIS": "LBE",
  PM: "PM",
  "PENALARAN MATEMATIKA": "PM",
}

const SECURITY_HEADERS = {
  "Content-Type": "application/json",
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Frame-Options": "DENY",
} as const

const SYSTEM_PROMPT = `Kamu adalah ekstraktor data skor tryout UTBK-SNBT Indonesia yang sangat teliti.
Tugasmu hanya membaca angka dan metadata yang benar-benar terlihat di gambar hasil tryout (bisa 1 atau 2 gambar dari sesi tryout yang sama).

Aturan ketat:
1. JANGAN menebak, menghitung sendiri, atau mengarang angka yang tidak tertulis di gambar. Jika tidak terbaca atau tidak ada, isi null.
2. Abaikan nama siswa, email, NIS, nomor peserta, ranking, persentil, jumlah benar/salah, dan tombol UI. Fokus hanya pada skor nilai tryout (skala 0–1000).
3. Normalisasi angka desimal Indonesia: "642,5" atau "642.5" -> 642.5. Pastikan rentang valid 0 sampai 1000; jika di luar rentang, isi null.
4. Abaikan watermark atau ikon dekoratif. Jika gambar jelas bukan hasil/laporan skor tryout UTBK-SNBT, set isTryoutResult = false dan kosongkan field skor menjadi null.
5. Jika ada 2 gambar, gabungkan informasinya. Bila skor subtes yang sama muncul di kedua gambar dan berbeda, pilih yang paling jelas lalu set confidence = "low".

Pemetaan nama/singkatan subtes ke kode resmi (WAJIB pakai kode di sisi kanan):
- Penalaran Umum, Kemampuan Penalaran Umum, PU -> "PU"
- Pengetahuan dan Pemahaman Umum, Pengetahuan & Pemahaman Umum, PPU -> "PPU"
- Pemahaman Bacaan dan Menulis, Pemahaman Bacaan & Menulis, PBM -> "PBM"
- Pengetahuan Kuantitatif, PK -> "PK"
- Literasi Ilmu Pengetahuan, Literasi dalam Bahasa Indonesia, Literasi Bahasa Indonesia, LBI, LIND, LIP -> "LIP"
- Literasi dalam Bahasa Inggris, Literasi Bahasa Inggris, LBE, LING -> "LBE"
- Penalaran Matematika, PM -> "PM"

Aturan confidence per subtes:
- "high": label subtes dan angka jelas, tidak terpotong, tidak bertumpuk.
- "medium": terbaca tetapi agak kecil, buram ringan, atau memakai nama yang mirip/disingkat.
- "low": ragu antara dua angka, terpotong, atau tidak yakin milik subtes mana.

Format output harus selalu JSON sesuai schema:
- platform: nama platform (mis. "Pahamify", "Ruangguru", "Cerebrum", "Eduka", "Zenius", "Alternatifa") jika terlihat, atau null.
- label: nama/nomor paket tryout singkat (maks 40 karakter, mis. "TO 12", "Tryout Akbar 3"), atau null.
- date: tanggal pelaksanaan dalam format YYYY-MM-DD jika terlihat jelas, atau null.
- overallScore: skor total / rata-rata keseluruhan yang tertulis di gambar, atau null.
- subtests: array berisi tepat 7 item untuk kode PU, PPU, PBM, PK, LIP, LBE, PM.`

const RESPONSE_SCHEMA = {
  type: "OBJECT",
  properties: {
    isTryoutResult: { type: "BOOLEAN" },
    platform: { type: "STRING", nullable: true },
    label: { type: "STRING", nullable: true },
    date: { type: "STRING", nullable: true },
    overallScore: { type: "NUMBER", nullable: true },
    subtests: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          code: {
            type: "STRING",
            enum: ["PU", "PPU", "PBM", "PK", "LIP", "LBE", "PM"],
          },
          score: { type: "NUMBER", nullable: true },
          confidence: {
            type: "STRING",
            enum: ["high", "medium", "low"],
          },
        },
        required: ["code", "score", "confidence"],
      },
    },
  },
  required: [
    "isTryoutResult",
    "platform",
    "label",
    "date",
    "overallScore",
    "subtests",
  ],
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: SECURITY_HEADERS,
  })
}

function getJakartaDateString(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now)
}

function normalizeScore(value: unknown): number | null {
  if (typeof value === "string") {
    const cleaned = value.trim().replace(",", ".")
    if (!cleaned) return null
    const parsed = Number(cleaned)
    return Number.isFinite(parsed) && parsed >= 0 && parsed <= 1000
      ? Math.round(parsed * 100) / 100
      : null
  }
  if (typeof value === "number" && Number.isFinite(value)) {
    return value >= 0 && value <= 1000
      ? Math.round(value * 100) / 100
      : null
  }
  return null
}

function normalizeText(value: unknown, maxLength: number): string | null {
  if (typeof value !== "string") return null
  const trimmed = value.trim().slice(0, maxLength)
  return trimmed ? trimmed : null
}

function normalizeDate(value: unknown): string | null {
  if (typeof value !== "string") return null
  const trimmed = value.trim()
  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return null
  const parsed = new Date(`${trimmed}T00:00:00Z`)
  if (Number.isNaN(parsed.getTime())) return null
  return parsed.toISOString().slice(0, 10) === trimmed ? trimmed : null
}

function normalizeConfidence(value: unknown): ConfidenceLevel {
  if (value === "high" || value === "medium" || value === "low") return value
  return "low"
}

function normalizeSubtestCode(value: unknown): SubtestCode | null {
  if (typeof value !== "string") return null
  const key = value.trim().toUpperCase().replace(/\s+/g, " ")
  return SUBTEST_ALIASES[key] ?? null
}

function normalizeScanResult(raw: unknown): NormalizedScanResult {
  const record =
    raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {}
  const isTryoutResult = Boolean(record.isTryoutResult)

  const byCode = new Map<SubtestCode, NormalizedSubtest>()
  if (Array.isArray(record.subtests)) {
    for (const item of record.subtests) {
      if (!item || typeof item !== "object") continue
      const row = item as Record<string, unknown>
      const code = normalizeSubtestCode(row.code)
      if (!code) continue
      const score = isTryoutResult ? normalizeScore(row.score) : null
      const confidence =
        score === null ? "low" : normalizeConfidence(row.confidence)
      byCode.set(code, { code, score, confidence })
    }
  }

  const subtests: NormalizedSubtest[] = CANONICAL_CODES.map(
    (code) => byCode.get(code) ?? { code, score: null, confidence: "low" }
  )

  return {
    isTryoutResult,
    platform: isTryoutResult ? normalizeText(record.platform, 60) : null,
    label: isTryoutResult ? normalizeText(record.label, 40) : null,
    date: isTryoutResult ? normalizeDate(record.date) : null,
    overallScore: isTryoutResult ? normalizeScore(record.overallScore) : null,
    subtests,
  }
}

function stripDataUrlPrefix(value: string): string {
  const trimmed = value.trim()
  const commaIndex = trimmed.indexOf(",")
  if (trimmed.startsWith("data:") && commaIndex !== -1) {
    return trimmed.slice(commaIndex + 1).trim()
  }
  return trimmed
}

type GeminiErrorPayload = {
  error?: {
    code?: number
    message?: string
    status?: string
  }
}

async function readGeminiError(response: Response): Promise<{
  status: string | null
  message: string
}> {
  try {
    const payload = (await response.json()) as GeminiErrorPayload
    return {
      status: payload.error?.status?.trim() || null,
      message: payload.error?.message?.trim() || "",
    }
  } catch {
    return { status: null, message: "" }
  }
}

function geminiErrorResponse(
  statusCode: number,
  status: string | null,
  message: string,
  remainingToday: number
): Response {
  const combined = `${status ?? ""} ${message}`.toUpperCase()
  if (
    combined.includes("API_KEY_INVALID") ||
    combined.includes("API KEY NOT VALID") ||
    combined.includes("INVALID API KEY")
  ) {
    return jsonResponse(
      {
        error:
          "API key Gemini tidak valid. Periksa key Google AI Studio/ Gemini API di Cloudflare Production lalu redeploy.",
      },
      502
    )
  }
  if (
    statusCode === 401 ||
    statusCode === 403 ||
    status === "PERMISSION_DENIED" ||
    combined.includes("PERMISSION_DENIED")
  ) {
    return jsonResponse(
      {
        error:
          "API key Gemini tidak punya akses Gemini API. Gunakan key dari Google AI Studio dan aktifkan Gemini API pada project-nya.",
      },
      502
    )
  }
  if (
    statusCode === 404 ||
    status === "NOT_FOUND" ||
    combined.includes("NOT_FOUND")
  ) {
    return jsonResponse(
      {
        error:
          "Model Gemini tidak tersedia untuk API key ini. Periksa GEMINI_MODEL atau gunakan gemini-2.5-flash.",
      },
      502
    )
  }
  if (statusCode === 400 || status === "INVALID_ARGUMENT") {
    return jsonResponse(
      {
        error:
          "Gemini menolak permintaan gambar. Pastikan gambar JPEG/PNG/WebP jelas, tidak rusak, dan ukurannya tidak terlalu besar.",
      },
      502
    )
  }
  if (statusCode >= 500) {
    return jsonResponse(
      {
        error:
          "Layanan Gemini sedang bermasalah sementara. Tunggu sebentar lalu coba lagi.",
      },
      502
    )
  }
  return jsonResponse(
    {
      error:
        `Gemini menolak permintaan scan (HTTP ${statusCode}). Coba lagi atau periksa konfigurasi API key/model.`,
      remainingToday,
    },
    502
  )
}

async function fetchGeminiWithRetry(
  endpoint: string,
  requestBody: string
): Promise<Response> {
  let lastNetworkError: unknown
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: requestBody,
      })
      if (response.ok || response.status < 500 || attempt === 1) {
        return response
      }
    } catch (error) {
      lastNetworkError = error
      if (attempt === 1) throw error
    }
    await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS))
  }
  throw lastNetworkError
}

function parseImagesPayload(raw: unknown): {
  ok: true
  images: ScanImageInput[]
} | {
  ok: false
  error: string
} {
  if (!raw || typeof raw !== "object") {
    return { ok: false, error: "Body request tidak valid." }
  }
  const imagesRaw = (raw as Record<string, unknown>).images
  if (!Array.isArray(imagesRaw) || imagesRaw.length === 0) {
    return { ok: false, error: "Pilih minimal 1 gambar hasil tryout." }
  }
  if (imagesRaw.length > MAX_IMAGES) {
    return { ok: false, error: `Maksimal ${MAX_IMAGES} gambar per scan.` }
  }

  const images: ScanImageInput[] = []
  for (const item of imagesRaw) {
    if (!item || typeof item !== "object") {
      return { ok: false, error: "Format gambar tidak valid." }
    }
    const row = item as Record<string, unknown>
    const mimeType =
      typeof row.mimeType === "string" ? row.mimeType.trim().toLowerCase() : ""
    if (!ALLOWED_MIME_TYPES.has(mimeType)) {
      return {
        ok: false,
        error: "Format gambar harus JPEG, PNG, atau WebP.",
      }
    }
    const rawBase64 =
      typeof row.dataBase64 === "string" ? stripDataUrlPrefix(row.dataBase64) : ""
    if (!rawBase64) {
      return { ok: false, error: "Data gambar kosong." }
    }
    if (rawBase64.length > MAX_BASE64_LENGTH) {
      return {
        ok: false,
        error: "Ukuran gambar terlalu besar. Coba kompres atau pilih gambar lain.",
      }
    }
    images.push({ mimeType, dataBase64: rawBase64 })
  }

  return { ok: true, images }
}

async function getScanCount(
  db: NonNullable<AccessEnv["DB"]>,
  sessionKey: string,
  scanDate: string
): Promise<number> {
  const row = await db
    .prepare(
      "SELECT count FROM tryout_scan_usage WHERE session_key = ? AND scan_date = ?"
    )
    .bind(sessionKey, scanDate)
    .first<{ count: number }>()
  return typeof row?.count === "number" ? row.count : 0
}

async function incrementScanCount(
  db: NonNullable<AccessEnv["DB"]>,
  sessionKey: string,
  scanDate: string
): Promise<number> {
  await db
    .prepare(
      `INSERT INTO tryout_scan_usage (session_key, scan_date, count, updated_at)
       VALUES (?, ?, 1, datetime('now'))
       ON CONFLICT (session_key, scan_date)
       DO UPDATE SET count = count + 1, updated_at = datetime('now')`
    )
    .bind(sessionKey, scanDate)
    .run()
  return getScanCount(db, sessionKey, scanDate)
}

export const onRequestGet = async (
  context: PagesContext
): Promise<Response> => {
  const session = await getRequestSession(context.request, context.env)
  if (!session) {
    return jsonResponse({ error: "Akses diperlukan." }, 401)
  }
  const db = context.env.DB
  if (!db) {
    return jsonResponse(
      { error: "Layanan kuota scan belum tersedia sementara." },
      503
    )
  }

  const scanDate = getJakartaDateString()
  try {
    const usedToday = await getScanCount(db, session.userId, scanDate)
    return jsonResponse({
      limit: DAILY_SCAN_LIMIT,
      usedToday,
      remainingToday: Math.max(0, DAILY_SCAN_LIMIT - usedToday),
      scanDate,
    })
  } catch {
    return jsonResponse(
      { error: "Gagal membaca kuota scan hari ini." },
      503
    )
  }
}

export const onRequestPost = async (
  context: PagesContext
): Promise<Response> => {
  const session = await getRequestSession(context.request, context.env)
  if (!session) {
    return jsonResponse({ error: "Akses diperlukan." }, 401)
  }

  const apiKey = context.env.GEMINI_API_KEY?.trim()
  if (!apiKey) {
    return jsonResponse(
      { error: "Fitur scan belum dikonfigurasi di server." },
      503
    )
  }

  const db = context.env.DB
  if (!db) {
    return jsonResponse(
      { error: "Layanan scan belum tersedia sementara." },
      503
    )
  }

  const scanDate = getJakartaDateString()
  let usedToday = 0
  try {
    usedToday = await getScanCount(db, session.userId, scanDate)
  } catch {
    return jsonResponse(
      { error: "Gagal memeriksa kuota scan hari ini." },
      503
    )
  }

  if (usedToday >= DAILY_SCAN_LIMIT) {
    return jsonResponse(
      {
        error:
          "Batas 3 scan hari ini sudah terpakai. Coba lagi besok atau isi skor secara manual.",
        remainingToday: 0,
      },
      429
    )
  }

  let rawBody: unknown
  try {
    rawBody = await context.request.json()
  } catch {
    return jsonResponse({ error: "Body JSON tidak valid." }, 400)
  }

  const parsedPayload = parseImagesPayload(rawBody)
  if (!parsedPayload.ok) {
    return jsonResponse({ error: parsedPayload.error }, 400)
  }

  const model = context.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`

  const geminiParts = [
    ...parsedPayload.images.map((image) => ({
      inline_data: {
        mime_type: image.mimeType,
        data: image.dataBase64,
      },
    })),
    {
      text: "Ekstrak skor dan metadata hasil tryout UTBK-SNBT dari gambar di atas sesuai instruksi sistem.",
    },
  ]

  const requestBody = JSON.stringify({
    system_instruction: {
      parts: [{ text: SYSTEM_PROMPT }],
    },
    contents: [
      {
        role: "user",
        parts: geminiParts,
      },
    ],
    generationConfig: {
      temperature: 0,
      responseMimeType: "application/json",
      responseSchema: RESPONSE_SCHEMA,
    },
  })

  let geminiResponse: Response
  try {
    geminiResponse = await fetchGeminiWithRetry(endpoint, requestBody)
  } catch {
    return jsonResponse(
      { error: "Tidak bisa terhubung ke layanan pembaca gambar. Coba lagi." },
      502
    )
  }

  if (!geminiResponse.ok) {
    if (geminiResponse.status === 429) {
      return jsonResponse(
        {
          error:
            "Kuota layanan scan sedang penuh sementara. Tunggu sebentar atau isi skor secara manual.",
          remainingToday: Math.max(0, DAILY_SCAN_LIMIT - usedToday),
        },
        503
      )
    }
    const geminiError = await readGeminiError(geminiResponse)
    return geminiErrorResponse(
      geminiResponse.status,
      geminiError.status,
      geminiError.message,
      Math.max(0, DAILY_SCAN_LIMIT - usedToday)
    )
  }

  let extractedText: string | undefined
  try {
    const geminiJson = (await geminiResponse.json()) as {
      candidates?: Array<{
        content?: {
          parts?: Array<{ text?: string }>
        }
      }>
    }
    extractedText = geminiJson.candidates?.[0]?.content?.parts?.[0]?.text
  } catch {
    return jsonResponse(
      { error: "Format respons pembaca gambar tidak valid." },
      502
    )
  }

  if (!extractedText) {
    return jsonResponse(
      { error: "Tidak ada data yang berhasil dibaca dari gambar." },
      502
    )
  }

  let parsedResult: unknown
  try {
    parsedResult = JSON.parse(extractedText)
  } catch {
    return jsonResponse(
      { error: "Hasil pembacaan gambar tidak berformat JSON valid." },
      502
    )
  }

  const normalized = normalizeScanResult(parsedResult)

  let nextUsedToday = usedToday
  try {
    nextUsedToday = await incrementScanCount(db, session.userId, scanDate)
  } catch {
    // Jika pencatatan kuota gagal setelah ekstraksi sukses, tetap kirim hasil
    // sambil melaporkan perkiraan sisa kuota berdasarkan pembacaan awal.
    nextUsedToday = usedToday + 1
  }

  return jsonResponse({
    data: normalized,
    remainingToday: Math.max(0, DAILY_SCAN_LIMIT - nextUsedToday),
  })
}
