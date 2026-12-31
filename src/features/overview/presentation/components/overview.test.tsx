import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react"
import { STORAGE_KEYS } from "@/core/config/constants"
import { localDateKey } from "@/core/usecases/utils"
import { Overview } from "./overview"
import { OverviewSparkSection } from "./overview-spark"

const router = vi.hoisted(() => ({
  push: vi.fn(),
  replace: vi.fn(),
}))

vi.mock("next/navigation", () => ({
  useRouter: () => router,
}))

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

describe("Overview actions", () => {
  it("does not render PUEBI or LBI label in overview", () => {
    const { container } = render(<Overview />)
    expect(container.textContent).not.toMatch(/PUEBI/)
    expect(container.textContent).not.toMatch(/\bLBI\b/)
  })

  it("shows today's plan and links to the plan page", async () => {
    const today = localDateKey()
    localStorage.setItem(
      STORAGE_KEYS.weeklyPlan,
      JSON.stringify({
        [today]: [
          {
            id: "task-1",
            date: today,
            startTime: "08:00",
            endTime: "09:30",
            title: "Latihan Soal PU",
            subtesId: "PU",
            type: "latihan",
            isCompleted: false,
          },
        ],
      })
    )

    render(<Overview />)

    const planLink = await screen.findByRole("link", {
      name: "Buka rencana belajar hari ini",
    })
    expect(planLink.getAttribute("href")).toBe("/overview#rencana")
    expect(screen.getByText("0 dari 1 misi selesai")).toBeDefined()
    expect(screen.getByText("Latihan Soal PU")).toBeDefined()
  })

  it("shows 14 days of activity by default", async () => {
    render(<Overview />)

    await screen.findByRole("button", { name: /Mulai sesi/ })

    expect(
      screen.getByRole("heading", { name: "Aktivitas 14 hari terakhir" })
    ).toBeDefined()
    expect(
      screen.getAllByRole("button", {
        name: /Klik untuk lihat detail sesi fokus/,
      })
    ).toHaveLength(14)
    expect(screen.getByText("total 14 hari")).toBeDefined()
  })

  it("updates activity for an edited date range and rejects reversed dates", async () => {
    render(<Overview />)
    await screen.findByRole("button", { name: /Mulai sesi/ })

    const endDate = new Date()
    endDate.setDate(endDate.getDate() - 2)
    const startDate = new Date(endDate)
    startDate.setDate(startDate.getDate() - 3)
    const startKey = localDateKey(startDate)
    const endKey = localDateKey(endDate)

    fireEvent.click(screen.getByRole("button", { name: "Ubah tanggal" }))
    fireEvent.change(screen.getByLabelText("Tanggal mulai"), {
      target: { value: startKey },
    })
    fireEvent.change(screen.getByLabelText("Tanggal akhir"), {
      target: { value: endKey },
    })
    fireEvent.click(screen.getByRole("button", { name: "Terapkan" }))

    await waitFor(() => {
      expect(
        screen.getAllByRole("button", {
          name: /Klik untuk lihat detail sesi fokus/,
        })
      ).toHaveLength(4)
    })
    expect(screen.getByText("total 4 hari")).toBeDefined()
    expect(
      screen.getByRole("heading", {
        name: "Aktivitas belajar pada rentang pilihan",
      })
    ).toBeDefined()

    fireEvent.click(screen.getByRole("button", { name: "Ubah tanggal" }))
    fireEvent.change(screen.getByLabelText("Tanggal mulai"), {
      target: { value: localDateKey(new Date(endDate.getTime() + 86400000)) },
    })
    const editor = screen.getByLabelText("Tanggal mulai").closest("form")
    if (!editor) throw new Error("Form rentang aktivitas tidak ditemukan.")
    fireEvent.submit(editor)

    expect(screen.getByRole("alert").textContent).toContain(
      "Pilih rentang tanggal yang valid"
    )
    expect(
      screen.getByLabelText("Tanggal mulai").getAttribute("aria-invalid")
    ).toBe("true")
  })

  it("navigates to a focus session from the main action", async () => {
    render(<Overview />)

    const startButton = await screen.findByRole("button", {
      name: /Mulai sesi/,
    })
    fireEvent.click(startButton)

    expect(window.location.hash).toMatch(/^#deep-learning(?:\/|$)/)
  })

  it("shows studied materials and opens the due review target", async () => {
    const studyDate = new Date()
    studyDate.setDate(studyDate.getDate() - 2)
    localStorage.setItem(
      STORAGE_KEYS.checklist,
      JSON.stringify({
        pu: {
          0: {
            status: "dipelajari",
            tanggalMulai: localDateKey(studyDate),
            lastReviewDate: null,
            reviewCount: 0,
          },
        },
      })
    )

    render(<Overview />)

    const studiedSection = await screen.findByRole("region", {
      name: "Materi yang dipelajari",
    })
    expect(
      within(studiedSection).getByText("Logika dasar dan proposisi.")
    ).toBeDefined()
    expect(
      within(studiedSection).getByText("Perlu diulang · 0/3")
    ).toBeDefined()
    fireEvent.click(await screen.findByRole("button", { name: "Review sekarang" }))

    expect(window.location.hash).toBe("#deep-learning/pu")
    expect(
      JSON.parse(localStorage.getItem(STORAGE_KEYS.studyMaterial) ?? "null")
    ).toEqual({ subtesId: "pu", itemIndex: 0 })
  })

  it("opens the UTBK date dialog and saves the selected date", async () => {
    const { container } = render(<Overview />)
    const dateDialog = container.querySelector(
      'dialog[aria-labelledby="ubah-tanggal-utbk-heading"]'
    )
    expect(dateDialog?.classList.contains("hidden")).toBe(true)

    fireEvent.click(
      await screen.findByRole("button", { name: "Ubah tanggal UTBK" })
    )

    const dialog = screen.getByRole("dialog", { name: "Ubah tanggal UTBK" })
    expect(dialog.classList.contains("hidden")).toBe(false)
    const dateInput = within(dialog).getByLabelText("Tanggal UTBK")
    fireEvent.change(dateInput, { target: { value: "2027-05-01" } })
    fireEvent.click(within(dialog).getByRole("button", { name: "Simpan" }))

    await waitFor(() => {
      expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.target) ?? "{}")).toMatchObject({
        targetDate: "2027-05-01",
      })
    })
    expect(dialog.hasAttribute("open")).toBe(false)
    expect(dialog.classList.contains("hidden")).toBe(true)
  })

  it("opens a heatmap day detail and closes it from its close button", async () => {
    const { container } = render(<Overview />)

    await screen.findByRole("button", { name: /Mulai sesi/ })
    const dialog = container.querySelector(
      'dialog[aria-labelledby="detail-hari-heading"]'
    )
    expect(dialog?.classList.contains("hidden")).toBe(true)
    const heatmapDay = within(container)
      .getAllByRole("button")
      .find((button) =>
        !button.hasAttribute("disabled") &&
        button
          .getAttribute("aria-label")
          ?.includes("Klik untuk lihat detail sesi fokus")
      )

    if (!heatmapDay) throw new Error("Hari heatmap aktif tidak ditemukan.")
    fireEvent.click(heatmapDay)

    expect(dialog?.hasAttribute("open")).toBe(true)
    expect(dialog?.classList.contains("hidden")).toBe(false)
    const closeButton = dialog?.querySelector(
      'button[aria-label="Tutup detail hari"]'
    )
    if (!closeButton) throw new Error("Tombol tutup detail hari tidak ditemukan.")
    fireEvent.click(closeButton)

    await waitFor(() => expect(dialog?.hasAttribute("open")).toBe(false))
    expect(dialog?.classList.contains("hidden")).toBe(true)
  })

  it("navigates to a focus session from the day detail", async () => {
    const { container } = render(<Overview />)

    await screen.findByRole("button", { name: /Mulai sesi/ })
    const heatmapDay = within(container)
      .getAllByRole("button")
      .find(
        (button) =>
          !button.hasAttribute("disabled") &&
          button
            .getAttribute("aria-label")
            ?.includes("Klik untuk lihat detail sesi fokus")
      )
    if (!heatmapDay) throw new Error("Hari heatmap aktif tidak ditemukan.")
    fireEvent.click(heatmapDay)

    const detailDialog = container.querySelector(
      'dialog[aria-labelledby="detail-hari-heading"]'
    )
    const startButton = detailDialog?.querySelector("button.bg-primary-strong")
    if (!startButton) throw new Error("Tombol sesi fokus tidak ditemukan.")
    fireEvent.click(startButton)

    expect(window.location.hash).toBe("#deep-learning")
  })

  it("updates the selected subtest and its action destinations", () => {
    render(<OverviewSparkSection recommendations={[]} />)

    const pkButton = screen.getByRole("button", { name: "PK" })
    fireEvent.click(pkButton)

    expect(pkButton.getAttribute("aria-pressed")).toBe("true")
    expect(
      screen.getByRole("heading", { name: "Pengetahuan Kuantitatif" })
    ).toBeDefined()
    const materialLink = screen.getByRole("link", { name: /Buka materi/i })
    expect(materialLink.getAttribute("href")).toBe("#materi/pk")
    expect(
      screen.getByRole("link", { name: "Sesi fokus PK" }).getAttribute("href")
    ).toBe("#deep-learning/pk")
  })
})
