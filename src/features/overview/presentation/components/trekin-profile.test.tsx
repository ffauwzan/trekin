import { afterEach, beforeEach, describe, expect, it } from "vitest"
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { TrekinProfile } from "./trekin-profile"

function setOnboarding(data: Record<string, unknown>) {
  localStorage.setItem(
    "trekin_onboarding",
    JSON.stringify({ completed: true, data })
  )
}

function setTimer(stats: Record<string, unknown>) {
  localStorage.setItem("trekin-timer", JSON.stringify(stats))
}

function setChecklist(checklist: Record<string, unknown>) {
  localStorage.setItem("trekin-checklist-v2", JSON.stringify(checklist))
}

beforeEach(() => {
  localStorage.clear()
  Object.defineProperty(HTMLDialogElement.prototype, "showModal", {
    configurable: true,
    value: function (this: HTMLDialogElement) {
      this.setAttribute("open", "")
    },
  })
  Object.defineProperty(HTMLDialogElement.prototype, "close", {
    configurable: true,
    value: function (this: HTMLDialogElement) {
      this.removeAttribute("open")
    },
  })
})

afterEach(() => {
  cleanup()
  localStorage.clear()
  window.location.hash = ""
})

describe("TrekinProfile", () => {
  it("user baru dimulai dari level 1 tanpa pencapaian dan lencana", async () => {
    setOnboarding({
      name: "Muhammad Fauzan",
      campus: "Universitas Indonesia",
      major: "Ilmu Komputer",
      score: "820",
      date: "2027-04-21",
    })

    render(<TrekinProfile />)

    expect(await screen.findByRole("heading", { name: "Muhammad Fauzan" })).toBeDefined()
    expect(screen.getByText("MF")).toBeDefined()
    expect(screen.getByText(/Universitas Indonesia/)).toBeDefined()
    expect(screen.getByText(/Ilmu Komputer/)).toBeDefined()
    const targetLine = screen.getByText(/Skor/).closest("p")
    expect(targetLine?.textContent).toContain("Skor 820")

    // Level baru: Lv. 1, 0 XP
    expect(screen.getByText(/Lv\. 1/)).toBeDefined()
    expect(screen.getByText("0 / 200 XP")).toBeDefined()

    // Belum ada aktivitas -> 0 / 4 pencapaian, 0 / 7 lencana, 0 menit fokus
    const achievementBtn = screen.getByRole("button", {
      name: /Pencapaian/i,
    })
    expect(achievementBtn.textContent).toContain("1 / 13")

    const lencanaBtn = screen.getByRole("button", { name: /Lencana/i })
    expect(lencanaBtn.textContent).toContain("0 / 7")

    expect(
      screen.getByLabelText("Total fokus 0 menit, streak 0 hari").textContent
    ).toContain("0 mnt")

    expect(screen.queryByText("Streak")).toBeNull()

    fireEvent.click(
      screen.getByRole("button", { name: "Tampilkan misi belajar" })
    )
    expect(
      screen.getByRole("link", { name: /Apa yang akan dipelajari/ }).getAttribute("href")
    ).toBe("#deep-learning/pilih-materi")
  })

  it("daftar misi tersembunyi secara default dan bisa dibuka atau ditutup", async () => {
    setOnboarding({
      name: "Nadia Putri",
      campus: "ITB",
      major: "Teknik Informatika",
      score: "715",
    })

    render(<TrekinProfile />)

    const toggle = await screen.findByRole("button", {
      name: "Tampilkan misi belajar",
    })
    const missionList = document.getElementById("missions-list")

    expect(toggle.getAttribute("aria-expanded")).toBe("false")
    expect(missionList?.hidden).toBe(true)

    fireEvent.click(toggle)

    expect(toggle.getAttribute("aria-expanded")).toBe("true")
    expect(missionList?.hidden).toBe(false)

    fireEvent.click(toggle)

    expect(toggle.getAttribute("aria-expanded")).toBe("false")
    expect(missionList?.hidden).toBe(true)
  })

  it("menghitung level dan lencana dari aktivitas nyata", async () => {
    setOnboarding({
      name: "Nadia Putri",
      campus: "ITB",
      major: "Teknik Informatika",
      score: "715",
    })

    // 7 sesi fokus 25 menit = 175 menit, XP = 175 + 7*5 = 210 -> Lv. 2
    setTimer({
      dailyMinutes: { "2027-04-15": 175 },
      dailySessions: { "2027-04-15": 7 },
      dailySubtesMinutes: { "2027-04-15": { pu: 175 } },
      streak: 7,
      lastActiveDate: "2027-04-15",
    })

    // 7 materi paham di PU -> +70 XP; 175 menit + 7 sesi*5 + 7*10 = 280 XP -> Lv. 2
    setChecklist({
      pu: {
        0: { status: "paham", tanggalMulai: null, lastReviewDate: null, reviewCount: 3 },
        1: { status: "paham", tanggalMulai: null, lastReviewDate: null, reviewCount: 3 },
        2: { status: "paham", tanggalMulai: null, lastReviewDate: null, reviewCount: 3 },
        3: { status: "paham", tanggalMulai: null, lastReviewDate: null, reviewCount: 3 },
        4: { status: "paham", tanggalMulai: null, lastReviewDate: null, reviewCount: 3 },
        5: { status: "paham", tanggalMulai: null, lastReviewDate: null, reviewCount: 3 },
        6: { status: "paham", tanggalMulai: null, lastReviewDate: null, reviewCount: 3 },
      },
    })

    render(<TrekinProfile />)

    expect(await screen.findByText(/Lv\. 2/)).toBeDefined()
    // 175 menit + 7 sesi*5 + 8 materi*10 = 175+35+80 = 290 XP
    expect(screen.getByText("280 / 400 XP")).toBeDefined()
    // Buka dialog pencapaian, pindah ke tab Tercapai, lalu verifikasi milestone biner tercapai
    fireEvent.click(screen.getByRole("button", { name: /^Pencapaian/i }))
    fireEvent.click(screen.getByRole("tab", { name: "Tercapai" }))
    // Hanya target-locked (biner) yang menampilkan teks "Tercapai"; streak milestone menampilkan rasio
    expect(screen.getAllByText("Tercapai", { selector: "span" })).toHaveLength(1)
    expect(screen.getByText("3/3")).toBeDefined()
    expect(screen.getByText("7/7")).toBeDefined()
    // Tutup dialog pencapaian, buka lencana
    fireEvent.click(screen.getByRole("button", { name: "Tutup pencapaian" }))
    screen.getByRole("button", { name: /^Lencana/i }).click()
    expect(await screen.findByRole("tab", { name: "Terbuka (1)" })).toBeDefined()
    expect(
      screen.getByRole("button", { name: "Pasang Penalaran Umum ke profil" })
    ).toBeDefined()
  })
})
