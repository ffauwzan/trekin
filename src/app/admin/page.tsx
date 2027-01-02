"use client"

import { useCallback, useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { fetchJson } from "@/core/usecases/fetch-json"
import {
  SESSION_CACHE_KEYS,
  removeSessionCache,
} from "@/core/usecases/session-cache"

type AccessRequest = {
  id: string
  name: string
  email: string
  school: string | null
  status: string
  admin_notes: string | null
  created_at: string
  reviewed_at: string | null
}

type AccessKey = {
  id: string
  userId: string
  requestId: string | null
  name: string
  email: string
  bound: boolean
  boundAt: string | null
  lastUsedAt: string | null
  revokedAt: string | null
  expiresAt: string | null
  createdAt: string
}

type NewKey = {
  key: string
  name: string
  email: string
}

type ActionResult = {
  ok?: boolean
  error?: string
  key?: string
  keyId?: string
} | null

const PRIMARY_BUTTON =
  "inline-flex min-h-11 items-center justify-center rounded-lg bg-primary-strong px-4 text-sm font-semibold text-primary-foreground shadow-press transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
const SECONDARY_BUTTON =
  "inline-flex min-h-11 items-center justify-center rounded-lg border border-border-strong bg-surface px-4 text-sm font-semibold text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
const DANGER_BUTTON =
  "inline-flex min-h-11 items-center justify-center rounded-lg border border-destructive/30 bg-transparent px-4 text-sm font-semibold text-destructive-strong transition-colors hover:bg-destructive-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"

function formatWaktu(value: string | null): string {
  if (!value) return "-"
  const iso = value.includes("T")
    ? value
    : `${value.replace(" ", "T")}Z`
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date)
}

function requestStatusLabel(status: string): string {
  if (status === "pending") return "Menunggu"
  if (status === "approved") return "Disetujui"
  if (status === "rejected") return "Ditolak"
  return status
}

function requestStatusClass(status: string): string {
  if (status === "pending") {
    return "bg-warning-soft text-warning-strong"
  }
  if (status === "approved") {
    return "bg-primary-soft text-primary-strong"
  }
  return "bg-destructive-soft text-destructive-strong"
}

function keyStatus(key: AccessKey): { label: string; detail: string; className: string } {
  if (key.revokedAt) {
    return {
      label: "Dicabut",
      detail: formatWaktu(key.revokedAt),
      className: "bg-destructive-soft text-destructive-strong",
    }
  }
  if (key.expiresAt && new Date(key.expiresAt).getTime() <= Date.now()) {
    return {
      label: "Kedaluwarsa",
      detail: formatWaktu(key.expiresAt),
      className: "bg-warning-soft text-warning-strong",
    }
  }
  if (key.bound) {
    return {
      label: "Aktif",
      detail: "Terikat ke satu perangkat",
      className: "bg-primary-soft text-primary-strong",
    }
  }
  return {
    label: "Aktif",
    detail: "Belum dipakai, perangkat belum terikat",
    className: "bg-primary-soft text-primary-strong",
  }
}

export default function AdminPage() {
  const router = useRouter()
  const [requests, setRequests] = useState<AccessRequest[]>([])
  const [keys, setKeys] = useState<AccessKey[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState("")
  const [actionError, setActionError] = useState("")
  const [busy, setBusy] = useState<string | null>(null)
  const [newKey, setNewKey] = useState<NewKey | null>(null)
  const [copied, setCopied] = useState(false)

  const load = useCallback(async (signal?: AbortSignal) => {
    try {
      const [requestsResult, keysResult] = await Promise.all([
        fetchJson<{ requests?: AccessRequest[] }>("/api/admin/requests", {
          signal,
        }),
        fetchJson<{ keys?: AccessKey[] }>("/api/admin/keys", { signal }),
      ])

      if (
        (!requestsResult.ok && requestsResult.aborted) ||
        (!keysResult.ok && keysResult.aborted) ||
        signal?.aborted
      ) {
        return
      }
      if (requestsResult.status === 401 || keysResult.status === 401) {
        router.replace("/masuk?next=/admin")
        return
      }
      if (requestsResult.status === 403 || keysResult.status === 403) {
        setLoadError(
          "Halaman ini khusus admin. Masuk memakai kunci admin untuk melanjutkan."
        )
        return
      }
      if (!requestsResult.ok || !keysResult.ok) {
        setLoadError(
          requestsResult.status === 0 || keysResult.status === 0
            ? "Tidak bisa memuat data admin. Periksa koneksi lalu coba lagi."
            : "Tidak bisa memuat data admin. Coba lagi."
        )
        return
      }

      setRequests(requestsResult.data?.requests ?? [])
      setKeys(keysResult.data?.keys ?? [])
      setLoadError("")
    } finally {
      if (!signal?.aborted) setLoading(false)
    }
  }, [router])

  useEffect(() => {
    const controller = new AbortController()
    // eslint-disable-next-line react-hooks/set-state-in-effect -- memuat data awal dari API setelah mount
    void load(controller.signal)
    return () => controller.abort()
  }, [load])

  const runAction = async (
    busyKey: string,
    url: string,
    onSuccess?: (body: ActionResult) => void
  ) => {
    if (busy !== null) return
    setActionError("")
    setBusy(busyKey)
    try {
      const result = await fetchJson<ActionResult>(url, { method: "POST" })
      if (!result.ok) {
        setActionError(
          result.error ??
            (result.status === 0
              ? "Aksi gagal. Periksa koneksi lalu coba lagi."
              : "Aksi gagal. Coba lagi.")
        )
        return
      }
      if (onSuccess) onSuccess(result.data)
      await load()
    } finally {
      setBusy(null)
    }
  }

  const approveRequest = (request: AccessRequest) =>
    runAction(
      `request-${request.id}-approve`,
      `/api/admin/requests/${encodeURIComponent(request.id)}/approve`,
      (body) => {
        if (body?.key) {
          setCopied(false)
          setNewKey({ key: body.key, name: request.name, email: request.email })
        }
      }
    )

  const rejectRequest = (request: AccessRequest) =>
    runAction(
      `request-${request.id}-reject`,
      `/api/admin/requests/${encodeURIComponent(request.id)}/reject`
    )

  const resetDevice = (key: AccessKey) =>
    runAction(
      `key-${key.id}-reset`,
      `/api/admin/keys/${encodeURIComponent(key.id)}/reset-device`
    )

  const revokeKey = (key: AccessKey) =>
    runAction(
      `key-${key.id}-revoke`,
      `/api/admin/keys/${encodeURIComponent(key.id)}/revoke`
    )

  const reissueKey = (key: AccessKey) =>
    runAction(
      `key-${key.id}-reissue`,
      `/api/admin/keys/${encodeURIComponent(key.id)}/reissue`,
      (body) => {
        if (body?.key) {
          setCopied(false)
          setNewKey({ key: body.key, name: key.name, email: key.email })
        }
      }
    )

  const copyNewKey = async () => {
    if (!newKey) return
    try {
      await navigator.clipboard.writeText(newKey.key)
      setCopied(true)
    } catch {
      setActionError(
        "Tidak bisa menyalin otomatis. Salin kunci dari kotak di atas secara manual."
      )
    }
  }

  const handleLogout = async () => {
    await fetchJson<unknown>("/api/access/logout", { method: "POST" })
    removeSessionCache(SESSION_CACHE_KEYS.accessSession)
    router.replace("/masuk")
  }

  const pendingCount = requests.filter((request) => request.status === "pending").length

  return (
    <main className="min-h-dvh bg-[var(--color-landing)] px-4 py-6 sm:py-8">
      <div className="mx-auto max-w-5xl">
        <header className="mb-6 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Admin Trekin</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Kelola permintaan akses dan kunci pengguna.
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className={SECONDARY_BUTTON}
          >
            Keluar
          </button>
        </header>

        {newKey && (
          <section
            role="status"
            aria-live="polite"
            className="mb-6 rounded-xl border border-primary/30 bg-primary-soft px-4 py-4"
          >
            <h2 className="text-sm font-bold text-primary-strong">
              Kunci akses baru untuk {newKey.name}
            </h2>
            <p className="mt-0.5 text-sm text-foreground">{newKey.email}</p>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <code className="min-w-0 break-all rounded-lg border border-primary/25 bg-surface px-3 py-2 font-mono text-base font-semibold tracking-wide text-foreground">
                {newKey.key}
              </code>
              <button
                type="button"
                onClick={copyNewKey}
                className={SECONDARY_BUTTON}
              >
                {copied ? "Tersalin" : "Salin Kunci"}
              </button>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              Kunci ini hanya ditampilkan sekali. Salin dan kirim ke pengguna
              sekarang. Kunci akan terikat ke perangkat pertama yang memakainya.
            </p>
          </section>
        )}

        {actionError && (
          <div
            role="alert"
            className="mb-6 rounded-lg border border-destructive/30 bg-destructive-soft px-4 py-3 text-sm text-destructive-strong"
          >
            {actionError}
          </div>
        )}

        {loading ? (
          <p role="status" className="rounded-xl border border-border bg-card p-6 text-sm text-muted-foreground">
            Memuat data admin...
          </p>
        ) : loadError ? (
          <div
            role="alert"
            className="rounded-xl border border-destructive/30 bg-destructive-soft p-6 text-sm text-destructive-strong"
          >
            <p>{loadError}</p>
            <button
              type="button"
              onClick={() => {
                setLoadError("")
                setLoading(true)
                void load()
              }}
              className={`${SECONDARY_BUTTON} mt-4`}
            >
              Coba Lagi
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            <section aria-labelledby="permintaan-heading">
              <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                <h2
                  id="permintaan-heading"
                  className="text-lg font-bold text-foreground"
                >
                  Permintaan Akses
                </h2>
                <p className="text-sm text-muted-foreground">
                  {pendingCount} menunggu · {requests.length} total
                </p>
              </div>

              {requests.length === 0 ? (
                <p className="rounded-xl border border-border bg-card p-6 text-sm text-muted-foreground">
                  Belum ada permintaan akses yang masuk.
                </p>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-border bg-card">
                  <table className="w-full min-w-[720px] border-collapse text-left">
                    <caption className="sr-only">
                      Daftar permintaan akses pengguna
                    </caption>
                    <thead>
                      <tr className="border-b border-border bg-muted text-xs font-semibold text-muted-foreground">
                        <th scope="col" className="px-4 py-3">Nama</th>
                        <th scope="col" className="px-4 py-3">Email</th>
                        <th scope="col" className="px-4 py-3">Sekolah / Bimbel</th>
                        <th scope="col" className="px-4 py-3">Diajukan</th>
                        <th scope="col" className="px-4 py-3">Status</th>
                        <th scope="col" className="px-4 py-3">Aksi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {requests.map((request) => (
                        <tr
                          key={request.id}
                          className="border-b border-border align-top last:border-b-0"
                        >
                          <td className="px-4 py-3 text-sm font-medium text-foreground">
                            {request.name}
                          </td>
                          <td className="px-4 py-3 text-sm text-foreground">
                            {request.email}
                          </td>
                          <td className="px-4 py-3 text-sm text-muted-foreground">
                            {request.school || "-"}
                          </td>
                          <td className="px-4 py-3 text-sm text-muted-foreground">
                            {formatWaktu(request.created_at)}
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`inline-flex rounded-md px-2 py-1 text-xs font-semibold ${requestStatusClass(request.status)}`}
                            >
                              {requestStatusLabel(request.status)}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            {request.status === "pending" ? (
                              <div className="flex flex-wrap gap-2">
                                <button
                                  type="button"
                                  onClick={() => approveRequest(request)}
                                  disabled={busy !== null}
                                  className={PRIMARY_BUTTON}
                                >
                                  {busy === `request-${request.id}-approve`
                                    ? "Memproses..."
                                    : "Setujui"}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => rejectRequest(request)}
                                  disabled={busy !== null}
                                  className={DANGER_BUTTON}
                                >
                                  {busy === `request-${request.id}-reject`
                                    ? "Memproses..."
                                    : "Tolak"}
                                </button>
                              </div>
                            ) : (
                              <span className="text-xs text-muted-foreground">
                                Diproses {formatWaktu(request.reviewed_at)}
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <section aria-labelledby="kunci-heading">
              <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                <h2 id="kunci-heading" className="text-lg font-bold text-foreground">
                  Kunci Akses
                </h2>
                <p className="text-sm text-muted-foreground">
                  {keys.length} kunci diterbitkan
                </p>
              </div>

              {keys.length === 0 ? (
                <p className="rounded-xl border border-border bg-card p-6 text-sm text-muted-foreground">
                  Belum ada kunci yang diterbitkan. Setujui permintaan akses
                  untuk membuat kunci pengguna.
                </p>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-border bg-card">
                  <table className="w-full min-w-[760px] border-collapse text-left">
                    <caption className="sr-only">
                      Daftar kunci akses pengguna
                    </caption>
                    <thead>
                      <tr className="border-b border-border bg-muted text-xs font-semibold text-muted-foreground">
                        <th scope="col" className="px-4 py-3">Pengguna</th>
                        <th scope="col" className="px-4 py-3">Status</th>
                        <th scope="col" className="px-4 py-3">Terikat Perangkat</th>
                        <th scope="col" className="px-4 py-3">Terakhir Dipakai</th>
                        <th scope="col" className="px-4 py-3">Aksi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {keys.map((key) => {
                        const status = keyStatus(key)
                        return (
                          <tr
                            key={key.id}
                            className="border-b border-border align-top last:border-b-0"
                          >
                            <td className="px-4 py-3">
                              <p className="text-sm font-medium text-foreground">
                                {key.name}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {key.email}
                              </p>
                            </td>
                            <td className="px-4 py-3">
                              <span
                                className={`inline-flex rounded-md px-2 py-1 text-xs font-semibold ${status.className}`}
                              >
                                {status.label}
                              </span>
                              <p className="mt-1 text-xs text-muted-foreground">
                                {status.detail}
                              </p>
                            </td>
                            <td className="px-4 py-3 text-sm text-foreground">
                              {key.bound ? (
                                <>
                                  <span className="font-medium">Ya</span>
                                  <span className="block text-xs text-muted-foreground">
                                    Sejak {formatWaktu(key.boundAt)}
                                  </span>
                                </>
                              ) : (
                                <span className="text-muted-foreground">Belum</span>
                              )}
                            </td>
                            <td className="px-4 py-3 text-sm text-muted-foreground">
                              {formatWaktu(key.lastUsedAt)}
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex flex-wrap gap-2">
                                {!key.revokedAt && (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => resetDevice(key)}
                                      disabled={busy !== null || !key.bound}
                                      title={
                                        key.bound
                                          ? "Izinkan pengguna terikat ke perangkat baru"
                                          : "Kunci belum terikat ke perangkat mana pun"
                                      }
                                      className={SECONDARY_BUTTON}
                                    >
                                      {busy === `key-${key.id}-reset`
                                        ? "Mereset..."
                                        : "Reset Perangkat"}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => revokeKey(key)}
                                      disabled={busy !== null}
                                      className={DANGER_BUTTON}
                                    >
                                      {busy === `key-${key.id}-revoke`
                                        ? "Mencabut..."
                                        : "Cabut Kunci"}
                                    </button>
                                  </>
                                )}
                                {key.revokedAt && (
                                  <button
                                    type="button"
                                    onClick={() => reissueKey(key)}
                                    disabled={busy !== null}
                                    className={PRIMARY_BUTTON}
                                  >
                                    {busy === `key-${key.id}-reissue`
                                      ? "Menerbitkan..."
                                      : "Terbitkan Ulang"}
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </main>
  )
}
