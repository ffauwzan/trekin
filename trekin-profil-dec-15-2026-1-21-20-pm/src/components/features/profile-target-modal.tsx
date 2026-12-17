import { useEffect, useState, type FormEvent } from "react"
import { RotateCcw } from "lucide-react"
import { Dialog } from "@/src/components/ui/dialog"
import {
  clearAllTrekinProgress,
  saveOnboardingProfile,
  type OnboardingProfile,
} from "@/src/lib/dashboard-data"

type ProfileTargetModalProps = {
  open: boolean
  onClose: () => void
  profile: OnboardingProfile
  onSaved: (message: string) => void
}

export function ProfileTargetModal({
  open,
  onClose,
  profile,
  onSaved,
}: ProfileTargetModalProps) {
  const [name, setName] = useState(profile.name)
  const [campus, setCampus] = useState(profile.campus)
  const [major, setMajor] = useState(profile.major)
  const [targetScore, setTargetScore] = useState(
    profile.score !== null ? String(profile.score) : ""
  )
  const [confirmReset, setConfirmReset] = useState(false)

  useEffect(() => {
    if (open) {
      setName(profile.name)
      setCampus(profile.campus)
      setMajor(profile.major)
      setTargetScore(profile.score !== null ? String(profile.score) : "")
      setConfirmReset(false)
    }
  }, [open, profile])

  const handleSaveProfile = (event: FormEvent) => {
    event.preventDefault()
    const trimmedScore = targetScore.trim()
    const parsedScore = trimmedScore === "" ? null : Number(trimmedScore)
    saveOnboardingProfile({
      name: name.trim(),
      campus: campus.trim(),
      major: major.trim(),
      score:
        parsedScore !== null && Number.isFinite(parsedScore)
          ? Math.min(1000, Math.max(0, Math.round(parsedScore)))
          : null,
    })
    onSaved("Profil & target SNBT berhasil diperbarui.")
    onClose()
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Ubah Target Profil"
      description="Perbarui nama pengguna, kampus impian, program studi, dan target skor SNBT."
    >
      <form onSubmit={handleSaveProfile} className="space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="profile-name"
              className="block text-xs font-semibold text-foreground"
            >
              Nama panggilan / lengkap
            </label>
            <input
              id="profile-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Raka Pratama"
              className="mt-1.5 min-h-11 w-full rounded-lg border border-input bg-surface px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>

          <div>
            <label
              htmlFor="profile-score"
              className="block text-xs font-semibold text-foreground"
            >
              Target skor SNBT
            </label>
            <input
              id="profile-score"
              type="number"
              min={0}
              max={1000}
              value={targetScore}
              onChange={(e) => setTargetScore(e.target.value)}
              placeholder="725"
              className="mt-1.5 min-h-11 w-full rounded-lg border border-input bg-surface px-3 font-mono text-sm font-semibold tabular-nums text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>

          <div>
            <label
              htmlFor="profile-campus"
              className="block text-xs font-semibold text-foreground"
            >
              PTN tujuan
            </label>
            <input
              id="profile-campus"
              type="text"
              value={campus}
              onChange={(e) => setCampus(e.target.value)}
              placeholder="ITB / UI / UGM"
              className="mt-1.5 min-h-11 w-full rounded-lg border border-input bg-surface px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>

          <div>
            <label
              htmlFor="profile-major"
              className="block text-xs font-semibold text-foreground"
            >
              Program studi tujuan
            </label>
            <input
              id="profile-major"
              type="text"
              value={major}
              onChange={(e) => setMajor(e.target.value)}
              placeholder="Teknik Informatika"
              className="mt-1.5 min-h-11 w-full rounded-lg border border-input bg-surface px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-border bg-surface px-3 text-xs font-semibold text-destructive-strong transition-colors hover:bg-destructive-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring whitespace-nowrap shrink-0"
            >
              <RotateCcw aria-hidden="true" className="size-3.5" />
              Reset progres
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  clearAllTrekinProgress()
                  onSaved("Seluruh progres belajar direset ke nol.")
                  onClose()
                }}
                className="inline-flex min-h-10 items-center rounded-lg bg-destructive-strong px-3 text-xs font-semibold text-white hover:opacity-90 whitespace-nowrap"
              >
                Ya, reset semua
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="inline-flex min-h-10 items-center rounded-lg border border-border px-3 text-xs font-semibold text-muted-foreground hover:text-foreground whitespace-nowrap"
              >
                Batal
              </button>
            </div>
          )}

          <button
            type="submit"
            className="inline-flex min-h-11 items-center justify-center rounded-lg bg-primary-strong px-5 py-2 text-sm font-semibold text-white shadow-press transition-[background-color,box-shadow,transform] duration-150 hover:bg-primary-hover active:translate-y-[2px] active:shadow-press-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring whitespace-nowrap shrink-0"
          >
            Simpan Profil
          </button>
        </div>
      </form>
    </Dialog>
  )
}
