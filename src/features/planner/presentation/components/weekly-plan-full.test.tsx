import { afterEach, beforeEach, describe, expect, it } from "vitest"
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react"
import { STORAGE_KEYS, SUBTES } from "@/core/config/constants"
import { formatLongDateId, localDateKey, parseDateKey } from "@/core/usecases/utils"
import { WeeklyPlanFull } from "./weekly-plan-full"

beforeEach(() => {
  localStorage.clear()
  sessionStorage.clear()
})

afterEach(() => {
  cleanup()
  localStorage.clear()
  sessionStorage.clear()
})

describe("WeeklyPlanFull", () => {
  it("prefills a schedule draft with the selected study material", () => {
    const title = SUBTES[0].items[0]
    sessionStorage.setItem(
      STORAGE_KEYS.weeklyPlanDraft,
      JSON.stringify({ title, subtesId: SUBTES[0].singkat })
    )

    render(<WeeklyPlanFull />)

    expect(
      screen.getByRole("form", { name: "Buat misi belajar" })
    ).toBeDefined()
    expect(screen.getByLabelText("Judul kegiatan")).toHaveProperty(
      "value",
      title
    )
    expect(screen.getByLabelText("Subtes")).toHaveProperty(
      "value",
      SUBTES[0].singkat
    )
    expect(sessionStorage.getItem(STORAGE_KEYS.weeklyPlanDraft)).toBeNull()
  })

  it("offers every subtest and saves a mission under the local date", () => {
    render(<WeeklyPlanFull />)

    const activeDate = parseDateKey(localDateKey())
    if (!activeDate) throw new Error("Tanggal lokal tidak valid.")
    expect(screen.getByText(formatLongDateId(activeDate))).toBeDefined()

    fireEvent.click(screen.getByRole("button", { name: "Tambah Misi" }))

    const subtestSelect = screen.getByLabelText("Subtes")
    const options = within(subtestSelect).getAllByRole("option")
    expect(options).toHaveLength(SUBTES.length)

    fireEvent.change(screen.getByLabelText("Judul kegiatan"), {
      target: { value: "Review literasi Inggris" },
    })
    fireEvent.change(subtestSelect, { target: { value: "LBE" } })
    fireEvent.submit(
      screen.getByRole("form", { name: "Buat misi belajar" })
    )

    const saved = JSON.parse(
      localStorage.getItem(STORAGE_KEYS.weeklyPlan) ?? "{}"
    )
    expect(saved[localDateKey()]).toMatchObject([
      {
        title: "Review literasi Inggris",
        subtesId: "LBE",
        date: localDateKey(),
      },
    ])
    expect(
      screen.getByRole("button", {
        name: "Tandai selesai: Review literasi Inggris",
      })
    ).toBeDefined()
  })

  it("opens the mission form and saves to a date selected from the calendar", () => {
    render(<WeeklyPlanFull />)

    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    const tomorrowKey = localDateKey(tomorrow)
    const tomorrowLabel = new Intl.DateTimeFormat("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(tomorrow)

    fireEvent.click(screen.getByRole("button", { name: tomorrowLabel }))

    expect(
      screen.getByRole("form", { name: "Buat misi belajar" })
    ).toBeDefined()

    fireEvent.change(screen.getByLabelText("Judul kegiatan"), {
      target: { value: "Belajar PU besok" },
    })
    fireEvent.submit(
      screen.getByRole("form", { name: "Buat misi belajar" })
    )

    const saved = JSON.parse(
      localStorage.getItem(STORAGE_KEYS.weeklyPlan) ?? "{}"
    )
    expect(saved[tomorrowKey]).toMatchObject([
      {
        title: "Belajar PU besok",
        date: tomorrowKey,
      },
    ])
  })

  it("rejects a mission whose end time is not after its start time", () => {
    render(<WeeklyPlanFull />)

    fireEvent.click(screen.getByRole("button", { name: "Tambah Misi" }))
    fireEvent.change(screen.getByLabelText("Judul kegiatan"), {
      target: { value: "Latihan soal" },
    })
    fireEvent.change(screen.getByLabelText("Jam mulai"), {
      target: { value: "12:00" },
    })
    fireEvent.change(screen.getByLabelText("Jam selesai"), {
      target: { value: "11:00" },
    })
    fireEvent.submit(
      screen.getByRole("form", { name: "Buat misi belajar" })
    )

    expect(
      screen.getByRole("alert").textContent
    ).toBe("Jam selesai harus setelah jam mulai.")
    expect(localStorage.getItem(STORAGE_KEYS.weeklyPlan)).toBeNull()
  })
})
