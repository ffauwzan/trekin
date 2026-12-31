import { afterEach, beforeEach, describe, expect, it } from "vitest"
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { ExportReminderPopup } from "./export-reminder"
import {
  clearDismissal,
  dismissReminder,
  getDismissedAt,
  getLastExport,
  saveLastExport,
  shouldShowReminder,
  EXPORT_REMINDER_DAYS,
} from "@/core/database/export-reminder"
import { localDateKey } from "@/core/usecases/utils"
import { STORAGE_KEYS } from "@/core/config/constants"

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
})

function heading() {
  return screen.getByRole("heading", { name: "Backup dan Pulihkan Data" })
}

function noHeading() {
  return screen.queryByRole("heading", { name: "Backup dan Pulihkan Data" })
}

describe("ExportReminderPopup", () => {
  it("muncul ketika belum ada trekin-last-export", () => {
    render(<ExportReminderPopup />)
    expect(heading()).toBeDefined()
  })

  it("hilang setelah export (timestamp tersimpan)", () => {
    const { rerender } = render(<ExportReminderPopup />)
    expect(heading()).toBeDefined()

    saveLastExport(new Date())
    expect(getLastExport()).not.toBeNull()

    rerender(<ExportReminderPopup />)
    expect(noHeading()).toBeNull()
  })

  it("tidak muncul jika export kurang dari 7 hari", () => {
    const recent = new Date()
    recent.setHours(recent.getHours() - 1)
    saveLastExport(recent)

    render(<ExportReminderPopup />)
    expect(noHeading()).toBeNull()
  })

  it("muncul jika export lebih dari 7 hari", () => {
    const old = new Date()
    old.setDate(old.getDate() - (EXPORT_REMINDER_DAYS + 1))
    saveLastExport(old)

    render(<ExportReminderPopup />)
    expect(heading()).toBeDefined()
  })

  it("bisa ditutup dan tidak muncul sampai hari berikutnya", () => {
    const { rerender } = render(<ExportReminderPopup />)
    expect(heading()).toBeDefined()

    // Tutup popup: simpan penolakan hingga hari berikutnya.
    fireEvent.click(screen.getByRole("button", { name: "Tutup" }))
    expect(noHeading()).toBeNull()
    expect(dismissReminder).toBeDefined()
    expect(localStorage.getItem(STORAGE_KEYS.exportReminderDismissed)).not.toBeNull()
    expect(getDismissedAt()).not.toBeNull()

    // Keesokan harinya: penolakan tidak lagi berlaku, popup muncul kembali.
    const yesterday = new Date()
    yesterday.setDate(yesterday.getDate() - 1)
    localStorage.setItem(
      STORAGE_KEYS.exportReminderDismissed,
      yesterday.toISOString()
    )

    rerender(<ExportReminderPopup />)
    expect(heading()).toBeDefined()
  })

  it("tidak muncul jika sudah ditolak hari ini", () => {
    const today = new Date()
    localStorage.setItem(
      STORAGE_KEYS.exportReminderDismissed,
      today.toISOString()
    )

    render(<ExportReminderPopup />)
    expect(noHeading()).toBeNull()
  })
})

describe("export-reminder util", () => {
  it("EXPORT_REMINDER_DAYS adalah 7", () => {
    expect(EXPORT_REMINDER_DAYS).toBe(7)
  })

  it("shouldShowReminder true ketika belum pernah export", () => {
    expect(shouldShowReminder(null, null)).toBe(true)
  })

  it("shouldShowReminder false jika export kurang dari 7 hari", () => {
    const recent = new Date()
    recent.setHours(recent.getHours() - 1)
    expect(shouldShowReminder(recent, null)).toBe(false)
  })

  it("shouldShowReminder true jika export lebih dari 7 hari", () => {
    const old = new Date()
    old.setDate(old.getDate() - 8)
    expect(shouldShowReminder(old, null)).toBe(true)
  })

  it("shouldShowReminder false jika ditolak hari ini", () => {
    const today = new Date()
    expect(shouldShowReminder(null, today)).toBe(false)
    expect(shouldShowReminder(new Date(Date.now() - 9 * 86400000), today)).toBe(
      false
    )
  })

  it("saveLastExport dan clearDismissal bersimpas", () => {
    expect(saveLastExport(new Date())).toBe(true)
    expect(getLastExport()).not.toBeNull()
    expect(clearDismissal()).toBe(true)
  })

  it("dismissReminder menyimpan penolakan", () => {
    expect(dismissReminder()).toBe(true)
    expect(getDismissedAt()).not.toBeNull()
    expect(localDateKey(getDismissedAt()!)).toBe(localDateKey())
  })
})
