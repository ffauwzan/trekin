import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react"
import { STORAGE_KEYS, SUBTES } from "@/core/config/constants"
import { StudyTimer } from "./study-timer"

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
  vi.useRealTimers()
})

describe("StudyTimer material selection", () => {
  it("opens from the mission link and saves the selected material", async () => {
    render(<StudyTimer subtesId="pilih-materi" />)

    await screen.findByRole("dialog", { name: "Apa yang akan dipelajari?" })
    fireEvent.change(screen.getByLabelText("Subtes"), {
      target: { value: "pk" },
    })
    expect(screen.getByText("PK", { selector: "label" })).toBeDefined()
    fireEvent.change(screen.getByLabelText("Materi"), {
      target: { value: "2" },
    })
    fireEvent.click(screen.getByRole("button", { name: "Simpan pilihan" }))

    const saved = JSON.parse(
      localStorage.getItem(STORAGE_KEYS.studyMaterial) ?? "null"
    )
    expect(saved).toEqual({ subtesId: "pk", itemIndex: 2 })
    const materialLink = screen.getByRole("link", {
      name: "Lihat progres materi",
    })
    expect(materialLink.getAttribute("href")).toBe("#materi/pk")
    expect(materialLink.parentElement?.textContent).toContain(
      SUBTES.find((subtes) => subtes.id === "pk")?.items[2]
    )
  })

  it("marks the selected material as studied after the first focus session", async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2027, 3, 1, 10))
    localStorage.setItem(
      STORAGE_KEYS.timerSettings,
      JSON.stringify({ workMin: 1, breakMin: 5 })
    )
    localStorage.setItem(
      STORAGE_KEYS.studyMaterial,
      JSON.stringify({ subtesId: "pk", itemIndex: 2 })
    )
    localStorage.setItem(
      STORAGE_KEYS.timerSession,
      JSON.stringify({
        phase: "work",
        stage: "paused",
        endAt: null,
        timeLeft: 60,
      })
    )

    render(<StudyTimer />)
    await act(async () => {
      await Promise.resolve()
      await Promise.resolve()
    })
    fireEvent.click(screen.getByRole("button", { name: "Lanjutkan" }))
    await act(async () => {
      vi.advanceTimersByTime(60_000)
    })

    expect(
      JSON.parse(localStorage.getItem(STORAGE_KEYS.timerSession) ?? "{}")
    ).toMatchObject({ phase: "break", stage: "idle" })
    const checklist = JSON.parse(
      localStorage.getItem(STORAGE_KEYS.checklist) ?? "{}"
    )
    expect(checklist.pk["2"]).toMatchObject({
      status: "dipelajari",
      tanggalMulai: "2027-04-01",
      lastReviewDate: null,
      reviewCount: 0,
    })
  })

  it("increments review count only after a due focus session finishes", async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2027, 3, 3, 10))
    localStorage.setItem(
      STORAGE_KEYS.timerSettings,
      JSON.stringify({ workMin: 1, breakMin: 5 })
    )
    localStorage.setItem(
      STORAGE_KEYS.studyMaterial,
      JSON.stringify({ subtesId: "pk", itemIndex: 2 })
    )
    localStorage.setItem(
      STORAGE_KEYS.timerSession,
      JSON.stringify({
        phase: "work",
        stage: "paused",
        endAt: null,
        timeLeft: 60,
      })
    )
    localStorage.setItem(
      STORAGE_KEYS.checklist,
      JSON.stringify({
        pk: {
          2: {
            status: "dipelajari",
            tanggalMulai: "2027-04-01",
            lastReviewDate: null,
            reviewCount: 0,
          },
        },
      })
    )

    render(<StudyTimer />)
    await act(async () => {
      await Promise.resolve()
      await Promise.resolve()
    })
    fireEvent.click(screen.getByRole("button", { name: "Lanjutkan" }))
    await act(async () => {
      vi.advanceTimersByTime(60_000)
    })

    const checklist = JSON.parse(
      localStorage.getItem(STORAGE_KEYS.checklist) ?? "{}"
    )
    expect(checklist.pk["2"]).toMatchObject({
      status: "dipelajari",
      tanggalMulai: "2027-04-01",
      lastReviewDate: "2027-04-03",
      reviewCount: 1,
    })
  })
})
