"use client"

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type FormEvent,
} from "react"
import { useRouter } from "next/navigation"
import { STORAGE_KEYS } from "@/core/config/constants"
import { DEFAULT_TARGET_DATE } from "@/core/types"
import { fetchJson } from "@/core/usecases/fetch-json"
import {
  SESSION_CACHE_KEYS,
  readSessionCache,
  writeSessionCache,
} from "@/core/usecases/session-cache"

const ACCESS_SESSION_TTL_MS = 60_000
import {
  isKnownHash,
  onboardingDestination,
  routeFromHash,
  safeNextPath,
  type Route,
} from "@/core/config/routes"
import {
  DATE_KEY_MAX,
  DATE_KEY_MIN,
  isDateWithin,
} from "@/core/usecases/utils"
import { runViewTransition } from "@/core/config/view-transition"

export type OnboardingData = {
  name: string
  campus: string
  major: string
  score: string
  date: string
}

export type FieldErrors = Partial<Record<keyof OnboardingData, string>>

const NEXT_ROUTE_LABEL: Record<Route, string> = {
  today: "Today's Focus",
  ringkasan: "Ringkasan",
  rencana: "Rencana Belajar",
  materi: "Materi",
  tryout: "Tryout",
  "deep-learning": "Deep Learning",
  catatan: "Jurnal pribadi",
  profil: "Profil belajar",
  konsultasi: "Konsultasi",
}

const subscribeToHydration = () => () => {}

export function nextRouteLabel(nextPath: string | null): string {
  const destination = onboardingDestination(nextPath)
  const hash = destination.includes("#")
    ? destination.slice(destination.indexOf("#"))
    : ""
  if (hash === "" || hash === "#ringkasan") return "Ringkasan"
  return NEXT_ROUTE_LABEL[routeFromHash(hash)] ?? "Profil belajar"
}

function hasText(value: unknown): string | null {
  if (typeof value === "string" && value.trim() !== "") return value
  if (typeof value === "number" && Number.isFinite(value)) return String(value)
  return null
}

function readCompleted(): boolean {
  try {
    const saved = localStorage.getItem("trekin_onboarding")
    if (!saved) return false
    return Boolean(JSON.parse(saved)?.completed)
  } catch {
    return false
  }
}

export function useOnboardingForm() {
  const router = useRouter()

  const [data, setData] = useState<OnboardingData>({
    name: "",
    campus: "",
    major: "",
    score: "",
    date: DEFAULT_TARGET_DATE,
  })
  const [errors, setErrors] = useState<FieldErrors>({})
  const [keyCode, setKeyCode] = useState("")
  const [keyError, setKeyError] = useState("")
  const [isVerifying, setIsVerifying] = useState(false)
  const [accessActive, setAccessActive] = useState(false)
  const [saveError, setSaveError] = useState("")
  const [isEntering, setIsEntering] = useState(false)
  const [nextPath, setNextPath] = useState<string | null>(null)
  const [isCompleted, setIsCompleted] = useState(false)
  const [storageBlocked, setStorageBlocked] = useState(false)
  const [showMissingNotice, setShowMissingNotice] = useState(false)
  const [burstKey, setBurstKey] = useState(0)
  const prevCompletedFieldsRef = useRef(0)

  const isHydrated = useSyncExternalStore(
    subscribeToHydration,
    () => true,
    () => false
  )

  const completedFieldCount = [
    data.name,
    data.campus,
    data.major,
    data.score,
  ].filter((value) => value.trim() !== "").length

  useEffect(() => {
    if (
      isHydrated &&
      completedFieldCount === 4 &&
      prevCompletedFieldsRef.current < 4
    ) {
      setBurstKey((current) => current + 1)
    }
    prevCompletedFieldsRef.current = completedFieldCount
  }, [completedFieldCount, isHydrated])

  useEffect(() => {
    let destination: string | null = null
    try {
      const params = new URLSearchParams(window.location.search)
      destination = safeNextPath(params.get("next"))
      if (!destination && isKnownHash(window.location.hash)) {
        destination = `/overview${window.location.hash}`
      }
    } catch {
      destination = null
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- tujuan redirect hanya bisa dibaca setelah hidrasi
    setNextPath(destination)

    try {
      localStorage.getItem("trekin_onboarding")
    } catch {
      setStorageBlocked(true)
      return
    }

    try {
      const saved = localStorage.getItem("trekin_onboarding")
      if (!saved) return
      const parsed = JSON.parse(saved)
      if (!parsed?.data) return

      const completed = Boolean(parsed?.completed)
      setIsCompleted(completed)

      if (completed && destination) {
        router.replace(destination)
        return
      }

      let date = String(parsed.data.date || "")
      if (date === "") {
        const rawTarget = localStorage.getItem(STORAGE_KEYS.target)
        if (rawTarget) {
          const target = JSON.parse(rawTarget)
          if (typeof target?.targetDate === "string") date = target.targetDate
        }
      }
      if (date === "") date = DEFAULT_TARGET_DATE

      setData({
        name: String(parsed.data.name || ""),
        campus: String(parsed.data.campus || ""),
        major: String(parsed.data.major || ""),
        score: String(parsed.data.score || ""),
        date,
      })
    } catch {
      localStorage.removeItem("trekin_onboarding")
    }
  }, [router])

  useEffect(() => {
    const cached = readSessionCache<{ authenticated: boolean }>(
      SESSION_CACHE_KEYS.accessSession
    )
    if (cached !== null) {
      if (cached.authenticated) {
        queueMicrotask(() => setAccessActive(true))
      }
      return
    }

    const controller = new AbortController()
    void fetchJson<{ authenticated?: boolean }>("/api/access/session", {
      signal: controller.signal,
    }).then((result) => {
      if (!result.ok || controller.signal.aborted) return
      const authenticated = Boolean(result.data?.authenticated)
      writeSessionCache(
        SESSION_CACHE_KEYS.accessSession,
        { authenticated },
        ACCESS_SESSION_TTL_MS
      )
      if (authenticated) {
        setAccessActive(true)
      }
    })
    return () => {
      controller.abort()
    }
  }, [])

  const handleChange = (field: keyof OnboardingData, rawValue: string) => {
    if (field === "score" && rawValue !== "" && !/^\d*$/.test(rawValue)) return

    const updated = { ...data, [field]: rawValue }
    setData(updated)
    setSaveError("")
    setErrors((current) => {
      if (!current[field]) return current
      const next = { ...current }
      delete next[field]
      return next
    })

    try {
      localStorage.setItem(
        "trekin_onboarding",
        JSON.stringify({ data: updated, completed: readCompleted() })
      )
    } catch {
      // localStorage bisa penuh atau diblokir. Submit tetap memberi peringatan.
    }
  }

  const handleKeyChange = (value: string) => {
    setKeyCode(value)
    setKeyError("")
  }

  const validate = (): FieldErrors => {
    const next: FieldErrors = {}
    if (data.name.trim() === "") next.name = "Isi nama panggilan dulu."
    if (data.campus.trim() === "") next.campus = "Isi kampus PTN tujuan."
    if (data.major.trim() === "") next.major = "Isi jurusan yang dituju."
    if (data.score.trim() === "") {
      next.score = "Isi target skor UTBK."
    } else if (Number(data.score) > 1000) {
      next.score = "Skor UTBK maksimal 1000."
    }
    return next
  }

  const handleGoToDashboard = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const nextErrors = validate()
    const trimmedKey = keyCode.trim()
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      const first = Object.keys(nextErrors)[0]
      document.getElementById(`onboarding-${first}`)?.focus()
      return
    }

    setErrors({})
    setKeyError("")
    setSaveError("")

    if (!accessActive && trimmedKey !== "") {
      setIsVerifying(true)
      const result = await fetchJson<unknown>("/api/access/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: trimmedKey }),
      })
      if (!result.ok) {
        if (result.status === 0) {
          setKeyError("Tidak bisa memeriksa kunci. Coba lagi.")
          setIsVerifying(false)
          return
        }
        setKeyError(
          !result.error || result.error === "Kunci tidak valid."
            ? "Kunci tidak valid. Periksa lagi atau ajukan akses."
            : result.error
        )
        setIsVerifying(false)
        document.getElementById("onboarding-key")?.focus()
        return
      }
      writeSessionCache(
        SESSION_CACHE_KEYS.accessSession,
        { authenticated: true },
        ACCESS_SESSION_TTL_MS
      )
      setAccessActive(true)
      setKeyCode("")
      setIsVerifying(false)
    }

    setIsEntering(true)

    const profile: OnboardingData = {
      name: data.name.trim(),
      campus: data.campus.trim(),
      major: data.major.trim(),
      score: data.score.trim(),
      date: data.date,
    }

    try {
      localStorage.setItem(
        "trekin_onboarding",
        JSON.stringify({ data: profile, completed: true })
      )

      let existing: Record<string, unknown> = {}
      const rawTarget = localStorage.getItem(STORAGE_KEYS.target)
      if (rawTarget) {
        const parsed = JSON.parse(rawTarget)
        if (parsed && typeof parsed === "object") {
          existing = parsed as Record<string, unknown>
        }
      }

      const existingDate =
        typeof existing.targetDate === "string" &&
        isDateWithin(existing.targetDate, DATE_KEY_MIN, DATE_KEY_MAX)
          ? existing.targetDate
          : null

      const target = {
        ...existing,
        targetDate: profile.date || existingDate || DEFAULT_TARGET_DATE,
        kampus: profile.campus || hasText(existing.kampus) || "",
        jurusan: profile.major || hasText(existing.jurusan) || "",
        skorAman: profile.score || hasText(existing.skorAman) || "",
      }

      localStorage.setItem(STORAGE_KEYS.target, JSON.stringify(target))
    } catch {
      setIsEntering(false)
      setSaveError(
        "Data belum bisa disimpan di browser ini. Periksa ruang penyimpanan lalu coba lagi."
      )
      return
    }

    setBurstKey((current) => current + 1)
    runViewTransition(() => {
      router.push(onboardingDestination(nextPath))
    })
  }

  const focusFirstEmpty = () => {
    const fields: (keyof OnboardingData)[] = [
      "name",
      "campus",
      "major",
      "score",
    ]
    const missing = fields.find((field) => data[field].trim() === "")
    if (!missing) {
      setShowMissingNotice(true)
      document.getElementById("onboarding-submit")?.focus()
      return
    }
    setShowMissingNotice(true)
    const element = document.getElementById(`onboarding-${missing}`)
    element?.scrollIntoView({ block: "center", behavior: "smooth" })
    element?.focus({ preventScroll: true })
  }

  const handleSkipToDashboard = () => {
    setErrors({})
    setKeyError("")
    setSaveError("")
    setIsEntering(true)

    const profile: OnboardingData = {
      name: data.name.trim(),
      campus: data.campus.trim(),
      major: data.major.trim(),
      score: data.score.trim(),
      date: data.date || DEFAULT_TARGET_DATE,
    }

    try {
      localStorage.setItem(
        "trekin_onboarding",
        JSON.stringify({ data: profile, completed: true })
      )

      let existing: Record<string, unknown> = {}
      const rawTarget = localStorage.getItem(STORAGE_KEYS.target)
      if (rawTarget) {
        const parsed = JSON.parse(rawTarget)
        if (parsed && typeof parsed === "object") {
          existing = parsed as Record<string, unknown>
        }
      }

      const existingDate =
        typeof existing.targetDate === "string" &&
        isDateWithin(existing.targetDate, DATE_KEY_MIN, DATE_KEY_MAX)
          ? existing.targetDate
          : null

      const target = {
        ...existing,
        targetDate: profile.date || existingDate || DEFAULT_TARGET_DATE,
        kampus: profile.campus || hasText(existing.kampus) || "",
        jurusan: profile.major || hasText(existing.jurusan) || "",
        skorAman: profile.score || hasText(existing.skorAman) || "",
      }

      localStorage.setItem(STORAGE_KEYS.target, JSON.stringify(target))
    } catch {
      setIsEntering(false)
      setSaveError(
        "Data belum bisa disimpan di browser ini. Periksa ruang penyimpanan lalu coba lagi."
      )
      return
    }

    runViewTransition(() => {
      router.push(onboardingDestination(nextPath))
    })
  }

  return {
    data,
    errors,
    keyCode,
    keyError,
    isVerifying,
    accessActive,
    saveError,
    isEntering,
    nextPath,
    isCompleted,
    storageBlocked,
    showMissingNotice,
    burstKey,
    isHydrated,
    completedFieldCount,
    handleChange,
    handleKeyChange,
    handleGoToDashboard,
    handleSkipToDashboard,
    focusFirstEmpty,
  }
}
