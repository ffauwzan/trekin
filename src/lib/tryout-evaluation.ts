export type EvaluationStatus =
  | "Perlu peningkatan"
  | "Sudah aman"
  | "Cukup stabil"
  | "Butuh data"

export function round1(value: number): number {
  return Math.round(value * 10) / 10
}

export function evaluateSubtesStatus(params: {
  count: number
  avg: number | null
  baseline: number
  scores: number[]
}): { status: EvaluationStatus; note: string } {
  const { count, avg, baseline, scores } = params
  if (count === 0 || avg === null) {
    return {
      status: "Butuh data",
      note: "Belum ada skor untuk subtes ini.",
    }
  }

  const spread = scores.length > 1 ? Math.max(...scores) - Math.min(...scores) : 0
  const last = scores.at(-1) ?? avg
  const prev = scores.length > 1 ? scores.at(-2) ?? avg : avg
  const delta = last - prev

  let note = "Cukup konsisten."
  if (count < 3) {
    note = `Baru ${count} TO—tambah catatan lagi biar tren makin akurat.`
  } else if (spread >= 90) {
    note = `Fluktuatif (rentang ${spread} poin)—cek ketelitian & manajemen waktu.`
  } else if (delta >= 25) {
    note = `Tren naik (+${round1(delta)} dari TO sebelumnya).`
  } else if (delta <= -25) {
    note = `Sempat turun (${round1(delta)} dari TO sebelumnya).`
  }

  if (avg < baseline - 25 || avg < 550) {
    return { status: "Perlu peningkatan", note }
  }
  if (avg >= baseline + 15 && spread < 90) {
    return { status: "Sudah aman", note }
  }
  return { status: "Cukup stabil", note }
}
