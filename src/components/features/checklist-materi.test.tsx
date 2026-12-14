import { describe, it, expect, beforeEach, afterEach, vi } from "vitest"
import { render, within, fireEvent, act } from "@testing-library/react"
import { STORAGE_KEYS } from "@/lib/constants"
import { ChecklistMateri } from "./checklist-materi"

Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: vi.fn().mockImplementation(() => ({
    matches: false,
    media: "",
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
})
Object.defineProperty(HTMLElement.prototype, "scrollIntoView", {
  writable: true,
  value: vi.fn(),
})

describe("ChecklistMateri (mobile refactor)", () => {
  beforeEach(() => {
    localStorage.clear()
    vi.useRealTimers()
  })

  afterEach(() => {
    localStorage.clear()
    vi.useRealTimers()
  })

  it("renders 7 subtes grid cells without nested buttons", () => {
    const { container } = render(<ChecklistMateri />)

    const cells = within(container).getAllByRole("button", {
      name: /Buka materi/,
    })
    expect(cells).toHaveLength(7)

    // Setiap cell adalah satu tombol tunggal; tidak ada tombol bersarang di dalamnya.
    cells.forEach((cell) => {
      expect(cell.querySelector("button")).toBeNull()
    })
  })

  it("membuka subtes dan menyorot cell saat grid diklik", () => {
    const { container } = render(<ChecklistMateri />)

    const puCell = within(container).getByRole("button", {
      name: /Buka materi Kemampuan Penalaran Umum/,
    })
    fireEvent.click(puCell)

    within(container).getByRole("button", {
      name: /Kemampuan Penalaran Umum0\/7/,
      expanded: true,
    })

    expect(puCell.classList.contains("ring-2")).toBe(true)
    expect(puCell.classList.contains("bg-primary-soft/40")).toBe(true)
  })

  it("menghapus sorotan cell setelah waktu tunggu singkat", () => {
    vi.useFakeTimers()
    const { container } = render(<ChecklistMateri />)

    const puCell = within(container).getByRole("button", {
      name: /Buka materi Kemampuan Penalaran Umum/,
    })
    fireEvent.click(puCell)
    expect(puCell.classList.contains("ring-2")).toBe(true)

    act(() => {
      vi.advanceTimersByTime(1300)
    })
    expect(puCell.classList.contains("ring-2")).toBe(false)
  })

  it("chip filter masih berfungsi dan chip aktif ditandai", () => {
    const { container } = render(<ChecklistMateri />)

    // Aksesible name chip = "Semua" + count tanpa spasi (contoh "Semua77").
    within(container).getByRole("button", { name: /^Semua\d+$/ })

    within(container).getByRole("button", { name: /^Review\d+$/ })
    within(container).getByRole("button", { name: /^Yakin\d+$/ })

    const belumChip = within(container).getByRole("button", {
      name: /^Belum\d+$/,
    })
    fireEvent.click(belumChip)

    expect(belumChip.classList.contains("bg-primary/15")).toBe(true)
  })

  it("shows clear names and guidance for the three checklist statuses", () => {
    const { container } = render(<ChecklistMateri />)

    expect(container.textContent).toContain(
      "Klik Review jika masih perlu latihan soal, dan ubah ke Yakin jika sudah lancar mengerjakan tipe soal HOTS."
    )

    fireEvent.click(
      within(container).getByRole("button", {
        name: /Buka materi Kemampuan Penalaran Umum/,
      })
    )
    const [statusGroup] = within(container).getAllByRole("group", {
      name: "Status materi",
    })
    within(statusGroup).getByRole("button", { name: "Belum" })
    within(statusGroup).getByRole("button", { name: "Review" })
    within(statusGroup).getByRole("button", { name: "Yakin" })
  })

  it("mengarahkan review jatuh tempo ke Deep Learning tanpa menambah hitungan dulu", async () => {
    localStorage.setItem(
      STORAGE_KEYS.checklist,
      JSON.stringify({
        pu: {
          0: {
            status: "dipelajari",
            tanggalMulai: "2020-01-01",
            lastReviewDate: "2020-01-02",
            reviewCount: 0,
          },
        },
      })
    )
    const { container } = render(<ChecklistMateri subtesId="pu" />)

    fireEvent.click(
      within(container).getByRole("button", {
        name: /Buka materi Kemampuan Penalaran Umum/,
      })
    )
    const reviewButton = await within(container).findByRole("button", {
      name: /Catat review untuk/,
    })
    fireEvent.click(reviewButton)

    expect(window.location.hash).toBe("#deep-learning/pu")
    expect(
      JSON.parse(localStorage.getItem(STORAGE_KEYS.studyMaterial) ?? "null")
    ).toEqual({ subtesId: "pu", itemIndex: 0 })
    expect(
      JSON.parse(localStorage.getItem(STORAGE_KEYS.checklist) ?? "{}").pu["0"]
        .reviewCount
    ).toBe(0)
  })
})
