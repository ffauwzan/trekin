"use client"

import { useEffect, useState } from 'react'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

type RequestRow = {
  id: string
  name: string
  email: string
  school: string
  status: string
  admin_notes: string | null
  created_at: string
  reviewed_at: string | null
}

export default function AdminRequestPage({
  params,
}: {
  params: { id: string }
}) {
  const [request, setRequest] = useState<RequestRow | null>(null)
  const [loading, setLoading] = useState(true)
  const [newKey, setNewKey] = useState<string | null>(null)

  useEffect(() => {
    fetch(`/api/admin/requests/${params.id}`)
      .then((r) => r.json())
      .then((data) => {
        setRequest(data.data ?? null)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [params.id])



  const handleAction = async (action: 'approve' | 'reject') => {
    const res = await fetch(
      `/api/admin/requests/${params.id}/${action}`,
      { method: 'POST' }
    )
    const data = await res.json()

    if (action === 'approve' && data.ok && data.keyCode) {
      setNewKey(data.keyCode)
    }

    setRequest((prev) =>
      prev ? { ...prev, status: action === 'approve' ? 'approved' : 'rejected' } : null
    )
  }

  if (loading) {
    return (
      <div className="min-h-dvh flex items-center justify-center">
        <p>Memuat...</p>
      </div>
    )
  }

  if (!request) {
    return (
      <div className="min-h-dvh flex items-center justify-center px-4">
        <div className="rounded-lg border border-border bg-card p-6 text-center">
          <h2 className="text-lg font-bold text-foreground">Request tidak ditemukan</h2>
          <p className="mt-2 text-muted-foreground">Data request tidak ada dalam sistem.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-dvh bg-[var(--color-landing)] px-4 py-6">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <Link href="/admin" className="text-sm text-primary hover:underline">← Kembali</Link>
          <h1 className="text-xl font-bold text-foreground">Detail Request</h1>
        </div>

        <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <dt className="text-sm text-muted-foreground">Nama</dt>
            <dd className="text-sm text-foreground">{request.name}</dd>

            <dt className="text-sm text-muted-foreground">Email</dt>
            <dd className="text-sm text-foreground">{request.email}</dd>

            <dt className="text-sm text-muted-foreground">Sekolah / Bimbel</dt>
            <dd className="text-sm text-foreground">{request.school || '-'}</dd>

            <dt className="text-sm text-muted-foreground">Status</dt>
            <dd className="text-sm font-semibold">
              <span
                className={`inline-flex px-2 py-1 rounded text-xs font-medium ${
                  request.status === 'pending'
                    ? 'bg-warning/10 text-warning-strong'
                    : request.status === 'approved'
                    ? 'bg-primary/10 text-primary-strong'
                    : 'bg-destructive/10 text-destructive-strong'
                }`}
              >
                {request.status}
              </span>
            </dd>

            <dt className="text-sm text-muted-foreground">Diajukan</dt>
            <dd className="text-sm text-foreground">{request.created_at}</dd>

            <dt className="text-sm text-muted-foreground">Diproses</dt>
            <dd className="text-sm text-foreground">
              {request.reviewed_at || '-'}
            </dd>
          </dl>

          {request.admin_notes && (
            <div className="mt-4 pt-4 border-t border-border">
              <dt className="text-sm text-muted-foreground">Catatan Admin</dt>
              <dd className="text-sm text-foreground">{request.admin_notes}</dd>
            </div>
          )}

          {newKey && (
            <div className="mt-6 rounded-lg border border-primary/30 bg-primary-soft px-4 py-3">
              <h3 className="text-sm font-bold text-primary-strong mb-1">Kunci Akses Baru</h3>
              <p className="text-sm text-foreground mb-2">{newKey}</p>
              <p className="text-xs text-muted-foreground">
                Salin kode ini dan kirim ke siswa melalui WhatsApp atau email.
              </p>
            </div>
          )}

          {request.status === 'pending' && (
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => handleAction('approve')}
                className="flex-1 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90"
              >
                Setujui & Generate Kunci
              </button>
              <button
                onClick={() => handleAction('reject')}
                className="flex-1 py-2 rounded-lg bg-destructive text-destructive-foreground text-sm font-semibold hover:bg-destructive/90"
              >
                Tolak
              </button>
            </div>
          )}

          {request.status !== 'pending' && (
            <p className="mt-4 text-xs text-muted-foreground">
              Request sudah diproses. Tidak dapat diubah kembali.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
