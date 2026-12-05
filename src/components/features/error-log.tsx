"use client"

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react"
import { NotebookPen, Search, Trash2, X } from "lucide-react"
import {
  ALASAN_OPTIONS,
  STORAGE_KEYS,
  type Alasan,
} from "@/lib/constants"
import {
  DEFAULT_ERRORS,
  type ErrorEntry,
  type ErrorState,
} from "@/lib/types"
import {
  DATE_KEY_MIN,
  formatDateId,
  isRealDateKey,
  localDateKey,
} from "@/lib/utils"
import { useLocalStorageState } from "@/lib/use-local-storage"
import { createId } from "@/lib/id"
import { normalizeErrorState } from "@/lib/normalize"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { EmptyState } from "@/components/ui/empty-state"
import { Field } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { PageHeader } from "@/components/ui/page-header"
import { Textarea } from "@/components/ui/textarea"

const REASON_VARIANT: Record<
  Alasan,
  "warning" | "tertiary" | "danger"
> = {
  "Kurang teliti": "warning",
  "Lupa rumus": "tertiary",
  "Kehabisan waktu": "danger",
}

const REASON_HELP: Record<Alasan, string> = {
  "Kurang teliti": "Periksa satuan, tanda, dan opsi jawaban sebelum pindah soal.",
  "Lupa rumus": "Tulis ulang rumusnya di ringkasan, lalu ulang 3 soal sejenis.",
  "Kehabisan waktu": "Pasang target waktu per soal; lewati dulu yang macet.",
}

type Feedback = {
  id: number
  text: string
  tone: "success" | "error"
}

export function ErrorLog() {
  const [state, , ready, persist] = useLocalStorageState<ErrorState>(
    STORAGE_KEYS.errors,
    DEFAULT_ERRORS,
    normalizeErrorState
  )
  const [soal, setSoal] = useState("")
  const [topik, setTopik] = useState("")
  const [alasan, setAlasan] = useState<Alasan>("Kurang teliti")
  const [date, setDate] = useState("")
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [feedback, setFeedback] = useState<Feedback | null>(null)
  const [formOpen, setFormOpen] = useState(true)
  const [activeReason, setActiveReason] = useState<Alasan | "Semua">("Semua")
  const [query, setQuery] = useState("")
  const [lastDeleted, setLastDeleted] = useState<ErrorEntry | null>(null)

  const soalRef = useRef<HTMLTextAreaElement>(null)
  const pendingFocusForm = useRef(false)

  const entries = useMemo(() => state.entries ?? [], [state.entries])

  const announce = useCallback(
    (text: string, tone: "success" | "error" = "success") => {
      setFeedback({ id: Date.now(), text, tone })
    },
    []
  )

  useEffect(() => {
    // Tanggal hari ini hanya tersedia di klien, jadi diisi setelah hidrasi.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDate(localDateKey())
  }, [])

  useEffect(() => {
    if (formOpen && pendingFocusForm.current) {
      pendingFocusForm.current = false
      soalRef.current?.scrollIntoView({ block: "center", behavior: "smooth" })
      soalRef.current?.focus({ preventScroll: true })
    }
  }, [formOpen])

  useEffect(() => {
    if (!feedback) return
    const t = setTimeout(() => setFeedback(null), 4000)
    return () => clearTimeout(t)
  }, [feedback])

  useEffect(() => {
    if (!lastDeleted) return
    const t = setTimeout(() => setLastDeleted(null), 5000)
    return () => clearTimeout(t)
  }, [lastDeleted])

  const focusForm = useCallback(() => {
    if (!formOpen) {
      pendingFocusForm.current = true
      setFormOpen(true)
      return
    }
    soalRef.current?.scrollIntoView({ block: "center", behavior: "smooth" })
    soalRef.current?.focus({ preventScroll: true })
  }, [formOpen])

  const addEntry = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors: Record<string, string> = {}
    if (!soal.trim()) nextErrors.soal = "Isi soal atau nomor soalnya dulu."
    if (!topik.trim()) nextErrors.topik = "Topik materinya belum diisi."
    if (!date) {
      nextErrors.date = "Tanggal tryout belum dipilih."
    } else if (!isRealDateKey(date)) {
      nextErrors.date = "Tanggal catatan tidak valid."
    } else if (date < DATE_KEY_MIN) {
      nextErrors.date = "Tanggal catatan terlalu lama."
    } else if (date > localDateKey()) {
      nextErrors.date = "Tanggal catatan tidak boleh di masa depan."
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      setFeedback(null)

      const firstInvalid = nextErrors.soal
        ? { wrapper: "field-question", input: "error-question" }
        : nextErrors.topik
          ? { wrapper: "field-topic", input: "error-topic" }
          : { wrapper: "field-date", input: "error-date" }

      document
        .getElementById(firstInvalid.wrapper)
        ?.scrollIntoView({ block: "center", behavior: "smooth" })

      requestAnimationFrame(() => {
        document
          .getElementById(firstInvalid.input)
          ?.focus({ preventScroll: true })
      })
      return
    }

    const entry: ErrorEntry = {
      id: createId("err"),
      soal: soal.trim(),
      topik: topik.trim(),
      alasan,
      date,
    }

    const nextState: ErrorState = { entries: [entry, ...entries] }

    if (!persist(nextState)) {
      setErrors({})
      announce(
        "Catatan belum tersimpan. Periksa ruang penyimpanan browser.",
        "error"
      )
      return
    }

    setSoal("")
    setTopik("")
    setErrors({})
    announce("Catatan tersimpan. Lihat di riwayat bawah.")
    soalRef.current?.focus()
  }

  const removeEntry = useCallback(
    (id: string) => {
      const target = entries.find((entry) => entry.id === id) ?? null
      const nextState: ErrorState = {
        entries: entries.filter((entry) => entry.id !== id),
      }

      if (!persist(nextState)) {
        announce(
          "Catatan belum dihapus. Periksa ruang penyimpanan browser.",
          "error"
        )
        return
      }

      setLastDeleted(target)
      if (target && target.topik) {
        announce(`Catatan "${target.topik}" dihapus.`)
      } else {
        announce("Catatan dihapus.")
      }
    },
    [entries, persist, announce]
  )

  const undoDelete = useCallback(() => {
    if (!lastDeleted) return
    const restored = lastDeleted
    const nextState: ErrorState = { entries: [restored, ...entries] }

    if (!persist(nextState)) {
      announce(
        "Catatan belum dikembalikan. Periksa ruang penyimpanan browser.",
        "error"
      )
      return
    }

    setLastDeleted(null)
    announce("Catatan dikembalikan.")
    requestAnimationFrame(() => {
      const el = document.querySelector<HTMLElement>(
        `[data-entry-id="${restored.id}"]`
      )
      el?.focus({ preventScroll: false })
    })
  }, [entries, lastDeleted, persist, announce])

  const sorted = useMemo(
    () => [...entries].sort((a, b) => b.date.localeCompare(a.date)),
    [entries]
  )

  const reasonCounts = useMemo(() => {
    const counts: Record<Alasan, number> = {
      "Kurang teliti": 0,
      "Lupa rumus": 0,
      "Kehabisan waktu": 0,
    }
    entries.forEach((entry) => {
      counts[entry.alasan] += 1
    })
    return counts
  }, [entries])

  const filtered = useMemo(
    () =>
      activeReason === "Semua"
        ? sorted
        : sorted.filter((entry) => entry.alasan === activeReason),
    [sorted, activeReason]
  )

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return filtered
    return filtered.filter((entry) =>
      `${entry.soal} ${entry.topik}`.toLowerCase().includes(q)
    )
  }, [filtered, query])

  const isFiltering = activeReason !== "Semua" || query.trim().length > 0
  const resetFilters = () => {
    setActiveReason("Semua")
    setQuery("")
  }

  const activeCheckedIndex = ALASAN_OPTIONS.indexOf(alasan)

  const handleReasonKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    const keys = ["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp"]
    if (!keys.includes(event.key)) return
    event.preventDefault()
    const dir =
      event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : -1
    const nextIndex =
      (index + dir + ALASAN_OPTIONS.length) % ALASAN_OPTIONS.length
    const next = ALASAN_OPTIONS[nextIndex]
    setAlasan(next)
    document.getElementById(`reason-${nextIndex}`)?.focus()
  }

  return (
    <div className="space-y-6">
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
        key={feedback?.id ?? "empty"}
      >
        {feedback?.text ?? ""}
      </div>

      <PageHeader
        title="Catatan Soal Salah"
        description="Kumpulkan soal yang bikin kamu kehilangan poin, lengkap dengan topik dan penyebabnya. Supaya tryout berikutnya lebih terarah."
        actions={
          <Button
            variant="soft"
            onClick={() => (formOpen ? setFormOpen(false) : focusForm())}
            aria-expanded={formOpen}
            aria-controls="error-form"
          >
            {formOpen ? "Tutup form" : "Catat soal baru"}
          </Button>
        }
      />

      {formOpen && (
        <Card id="error-form" className="p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-sm bg-primary-soft text-primary">
              <NotebookPen aria-hidden="true" className="size-5" />
            </span>
            <div>
              <h2 className="text-lg font-bold text-foreground">
                Catat soal yang bikin salah
              </h2>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                Cukup tulis intinya. Fokus ke pola kesalahan, bukan seluruh soal.
              </p>
            </div>
          </div>

          <form onSubmit={addEntry} className="mt-5">
            <fieldset disabled={!ready} className="disabled:opacity-60">
              <div className="grid gap-4 md:grid-cols-2">
                <Field
                  id="field-question"
                  label="Soal atau nomor soal"
                  htmlFor="error-question"
                  error={errors.soal}
                  className="md:col-span-2"
                >
                  <Textarea
                    ref={soalRef}
                    id="error-question"
                    value={soal}
                    onChange={(event) => setSoal(event.target.value)}
                    placeholder="Nomor 12, fungsi kuadrat — salah tanda saat memfaktorkan"
                  />
                </Field>

                <Field
                  id="field-topic"
                  label="Topik materi"
                  htmlFor="error-topic"
                  error={errors.topik}
                >
                  <Input
                    id="error-topic"
                    value={topik}
                    onChange={(event) => setTopik(event.target.value)}
                    placeholder="Contoh: Fungsi kuadrat"
                    autoComplete="off"
                  />
                </Field>

                <Field
                  id="field-date"
                  label="Tanggal tryout"
                  htmlFor="error-date"
                  error={errors.date}
                >
                  <Input
                    id="error-date"
                    type="date"
                    min={DATE_KEY_MIN}
                    value={date}
                    onChange={(event) => setDate(event.target.value)}
                  />
                </Field>

                <div className="md:col-span-2">
                  <p
                    id="error-reason-label"
                    className="text-sm font-semibold text-foreground"
                  >
                    Kenapa salah?
                  </p>
                  <div
                    role="radiogroup"
                    aria-labelledby="error-reason-label"
                    className="mt-2 flex flex-wrap gap-2"
                  >
                    {ALASAN_OPTIONS.map((option, index) => {
                      const checked = alasan === option
                      const tabIndex = checked
                        ? 0
                        : activeCheckedIndex === -1 && index === 0
                          ? 0
                          : -1
                      return (
                        <button
                          key={option}
                          id={`reason-${index}`}
                          type="button"
                          role="radio"
                          aria-checked={checked}
                          tabIndex={tabIndex}
                          onClick={() => setAlasan(option)}
                          onKeyDown={(event) =>
                            handleReasonKeyDown(event, index)
                          }
                          className={
                            checked
                              ? "rounded-full border border-primary bg-primary-soft px-3 py-1.5 text-sm font-semibold text-foreground"
                              : "rounded-full border border-border px-3 py-1.5 text-sm text-foreground hover:bg-background"
                          }
                        >
                          {option}
                        </button>
                      )
                    })}
                  </div>
                  <p className="mt-2 text-xs leading-5 text-muted-foreground">
                    {REASON_HELP[alasan]}
                  </p>
                </div>

                <div className="flex flex-col gap-3 md:col-span-2 sm:flex-row sm:items-center">
                  <Button type="submit" variant="primary">
                    Simpan catatan
                  </Button>
                  <p
                    aria-hidden="true"
                    className={
                      feedback?.tone === "error"
                        ? "min-h-6 text-sm font-medium text-destructive-strong"
                        : "min-h-6 text-sm font-medium text-success-strong"
                    }
                  >
                    {feedback?.text ?? ""}
                  </p>
                </div>
              </div>
            </fieldset>
          </form>
        </Card>
      )}

      <div className="grid gap-3 sm:grid-cols-3">
        {ALASAN_OPTIONS.map((reason) => {
          const isActive = activeReason === reason
          return (
            <button
              key={reason}
              type="button"
              onClick={() => setActiveReason(isActive ? "Semua" : reason)}
              aria-pressed={isActive}
              className="w-full text-left"
            >
              <Card
                className={`p-5 transition ${
                  isActive ? "border-primary ring-1 ring-primary" : ""
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      {reason}
                    </p>
                    <p className="mt-1 text-xs leading-5 text-muted-foreground">
                      {REASON_HELP[reason]}
                    </p>
                  </div>
                  <Badge variant={REASON_VARIANT[reason]}>
                    {reasonCounts[reason]} catatan
                  </Badge>
                </div>
              </Card>
            </button>
          )
        })}
      </div>

      <Card className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-border p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div>
            <h2 className="text-lg font-bold text-foreground">
              Riwayat Soal Salah
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {isFiltering
                ? `${visible.length} dari ${entries.length} soal tercatat.`
                : `${entries.length} soal tercatat.`}
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative min-w-0 flex-1 sm:w-64 sm:flex-none">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Cari soal atau topik…"
                aria-label="Cari soal atau topik"
                className="pl-9 pr-10"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Hapus kata kunci"
                  className="absolute right-1 top-1/2 -translate-y-1/2 rounded-sm p-2 text-muted-foreground hover:bg-background"
                >
                  <X aria-hidden="true" className="size-4" />
                </button>
              )}
            </div>
            {isFiltering && (
              <Button
                variant="soft"
                onClick={resetFilters}
                className="sm:ml-auto"
              >
                Reset
              </Button>
            )}
          </div>
        </div>

        {!ready ? (
          <p className="p-6 text-sm text-muted-foreground" role="status">
            Memuat catatan…
          </p>
        ) : entries.length === 0 ? (
          <div className="p-5 sm:p-6">
            <EmptyState
              icon={<NotebookPen aria-hidden="true" className="size-5" />}
              title="Belum ada soal yang dicatat"
              description="Mulai dari satu soal yang paling sering bikin kehilangan poin. Cek catatan ini sebelum tryout berikutnya."
              action={
                <Button variant="primary" onClick={focusForm}>
                  Catat soal pertama
                </Button>
              }
            />
          </div>
        ) : visible.length === 0 ? (
          <div className="p-5 sm:p-6">
            <EmptyState
              icon={<Search aria-hidden="true" className="size-5" />}
              title="Tidak ada catatan yang cocok"
              description="Coba kata kunci lain atau hapus filter yang sedang aktif."
              action={
                <Button variant="soft" onClick={resetFilters}>
                  Reset filter
                </Button>
              }
            />
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full border-collapse text-left">
                <caption className="sr-only">Riwayat soal salah</caption>
                <thead>
                  <tr className="border-b border-border text-xs text-muted-foreground">
                    <th className="px-5 py-3 font-semibold sm:px-6">Tanggal</th>
                    <th className="px-5 py-3 font-semibold sm:px-6">Soal</th>
                    <th className="px-5 py-3 font-semibold sm:px-6">Topik</th>
                    <th className="px-5 py-3 font-semibold sm:px-6">Alasan</th>
                    <th className="px-5 py-3 text-right font-semibold sm:px-6">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((entry) => (
                    <tr
                      key={entry.id}
                      data-entry-id={entry.id}
                      tabIndex={-1}
                      className="border-b border-border outline-none last:border-b-0 hover:bg-background focus:bg-background"
                    >
                      <td className="whitespace-nowrap px-5 py-3 text-sm text-foreground sm:px-6">
                        {formatDateId(entry.date)}
                      </td>
                      <td className="max-w-sm px-5 py-3 text-sm leading-6 text-foreground sm:px-6">
                        <p className="line-clamp-2" title={entry.soal}>
                          {entry.soal}
                        </p>
                      </td>
                      <td className="px-5 py-3 text-sm text-foreground sm:px-6">
                        {entry.topik}
                      </td>
                      <td className="px-5 py-3 sm:px-6">
                        <Badge variant={REASON_VARIANT[entry.alasan]}>
                          {entry.alasan}
                        </Badge>
                      </td>
                      <td className="px-5 py-3 text-right sm:px-6">
                        <Button
                          variant="ghost"
                          onClick={() => removeEntry(entry.id)}
                          aria-label={`Hapus catatan ${entry.topik} tanggal ${formatDateId(entry.date)}`}
                          className="size-11 p-0 text-destructive-strong hover:bg-destructive-soft"
                        >
                          <Trash2 aria-hidden="true" className="size-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <ul className="divide-y divide-border md:hidden">
              {visible.map((entry) => (
                <li
                  key={entry.id}
                  data-entry-id={entry.id}
                  tabIndex={-1}
                  className="p-5 outline-none focus:bg-background"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-bold leading-6 text-foreground">
                        {entry.soal}
                      </p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {entry.topik} • {formatDateId(entry.date)}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      onClick={() => removeEntry(entry.id)}
                      aria-label={`Hapus catatan ${entry.topik} tanggal ${formatDateId(entry.date)}`}
                      className="size-11 shrink-0 p-0 text-destructive-strong hover:bg-destructive-soft"
                    >
                      <Trash2 aria-hidden="true" className="size-4" />
                    </Button>
                  </div>
                  <div className="mt-3">
                    <Badge variant={REASON_VARIANT[entry.alasan]}>
                      {entry.alasan}
                    </Badge>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </Card>

      <p className="text-xs leading-5 text-muted-foreground">
        Catatan tersimpan otomatis di perangkat ini. Hapus soal yang sudah kamu
        kuasai supaya daftar tetap ringkas.
      </p>

      {lastDeleted && (
        <>
          <div role="status" aria-live="polite" className="sr-only">
            Catatan dihapus. Ada 5 detik untuk mengurungkan.
          </div>
          <Card className="fixed inset-x-4 bottom-4 z-50 flex items-center justify-between gap-3 p-4 shadow-lg sm:left-auto sm:w-80">
            <div className="min-w-0">
              <p className="text-sm font-medium">Catatan dihapus.</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Hanya 1 catatan terakhir yang bisa diurungkan.
              </p>
            </div>
            <Button variant="soft" onClick={undoDelete} className="shrink-0">
              Urungkan
            </Button>
          </Card>
        </>
      )}
    </div>
  )
}