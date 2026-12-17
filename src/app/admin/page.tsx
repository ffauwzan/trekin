"use client"

import { useEffect, useState } from "react"

type RequestRow = {
  id: string
  name: string
  email: string
  school: string
  status: string
  created_at: string
}

export default function AdminPage() {
  const [requests, setRequests] = useState<RequestRow[]>([])
  const [loading, setLoading] = useState(true)
  const [newKey, setNewKey] = useState<string | null>(null)
  const [loggingOut, setLoggingOut] = useState(false)

  useEffect(() => {
    fetch("/api/admin/requests")
      .then((r) => r.json())
      .then((data) => {
        setRequests(data.data ?? [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  const handleAction = async (id: string, action: "approve" | "reject") => {
    const res = await fetch(`/api/admin/requests/${id}/${action}`, {
      method: "POST",
    })
    const data = await res.json()

    if (action === "approve" && data.ok && data.keyCode) {
      setNewKey(data.keyCode)
    }

    setRequests((prev) =>
      prev.map((r) =>
        r.id === id
          ? { ...r, status: action === "approve" ? "approved" : "rejected" }
          : r
      )
    )
  }

  const handleLogout = async () => {
    setLoggingOut(true)
    try {
      await fetch("/api/auth/logout", { method: "POST" })
      window.location.href = "/masuk"
    } catch {
      setLoggingOut(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-dvh flex items-center justify-center">
        <p>Memuat...</p>
      </div>
    )
  }

  return (
    <div className="min-h-dvh bg-[var(--color-landing)] px-4 py-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Admin Trekin</h1>
          </div>
          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-destructive/30 bg-transparent px-5 py-2 text-sm font-semibold text-destructive-strong transition-colors hover:bg-destructive-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-70"
          >
            {loggingOut ? "Keluar..." : "Keluar"}
          </button>
        </div>

        {newKey && (
          <div className="mb-6 rounded-lg border border-primary/30 bg-primary-soft px-4 py-3 text-sm text-foreground">
            Kunci akses baru: <b>{newKey}</b> — salin dan kirim ke siswa.
          </div>
        )}

        <table className="w-full text-left border-collapse border border-border">
          <thead>
            <tr className="bg-muted text-sm text-foreground/70">
              <th className="p-3 border-b border-border">Nama</th>
              <th className="p-3 border-b border-border">Email</th>
              <th className="p-3 border-b border-border">Sekolah</th>
              <th className="p-3 border-b border-border">Status</th>
              <th className="p-3 border-b border-border">Diajukan</th>
              <th className="p-3 border-b border-border">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {requests.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-4 text-center text-muted-foreground">
                  Belum ada request akses.
                </td>
              </tr>
            ) : (
              requests.map((r) => (
                <tr key={r.id} className="border-b border-border">
                  <td className="p-3 text-sm">{r.name}</td>
                  <td className="p-3 text-sm">{r.email}</td>
                  <td className="p-3 text-sm">{r.school || "-"}</td>
                  <td className="p-3 text-sm">
                    <span
                      className={`inline-flex px-2 py-1 rounded text-xs font-medium ${
                        r.status === "pending"
                          ? "bg-warning/10 text-warning-strong"
                          : r.status === "approved"
                          ? "bg-primary/10 text-primary-strong"
                          : "bg-destructive/10 text-destructive-strong"
                      }`}
                    >
                      {r.status}
                    </span>
                  </td>
                  <td className="p-3 text-sm text-muted-foreground">{r.created_at}</td>
                  <td className="p-3">
                    {r.status === "pending" ? (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleAction(r.id, "approve")}
                          className="px-3 py-1.5 rounded bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90"
                        >
                          Setujui
                        </button>
                        <button
                          onClick={() => handleAction(r.id, "reject")}
                          className="px-3 py-1.5 rounded bg-destructive text-destructive-foreground text-xs font-semibold hover:bg-destructive/90"
                        >
                          Tolak
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs text-muted-foreground">
                        {r.status === "approved" ? "Disetujui" : "Ditolak"}
                      </span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
