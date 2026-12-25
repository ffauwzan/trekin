import { afterEach, beforeEach, describe, expect, it } from "vitest"
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { AppShell } from "./app-shell"

beforeEach(() => {
  localStorage.clear()
})

afterEach(() => {
  cleanup()
  localStorage.clear()
})

describe("AppShell sidebar", () => {
  it("hides and restores the sidebar using the icon control", () => {
    render(
      <AppShell activeRoute="ringkasan">
        <p>Konten</p>
      </AppShell>
    )

    const sidebar = document.getElementById("desktop-sidebar")
    const hideButton = screen.getByRole("button", {
      name: "Sembunyikan sidebar (Ctrl+B)",
    })

    expect(sidebar?.getAttribute("aria-hidden")).toBe("false")
    fireEvent.click(hideButton)

    expect(sidebar?.getAttribute("aria-hidden")).toBe("true")
    expect(sidebar?.hasAttribute("inert")).toBe(true)
    expect(localStorage.getItem("trekin_sidebar_open")).toBe("false")

    const showButton = screen.getByRole("button", {
      name: "Tampilkan sidebar (Ctrl+B)",
    })
    expect(showButton.textContent?.trim()).toBe("")
    fireEvent.click(showButton)

    expect(sidebar?.getAttribute("aria-hidden")).toBe("false")
    expect(sidebar?.hasAttribute("inert")).toBe(false)
    expect(localStorage.getItem("trekin_sidebar_open")).toBe("true")

    expect(
      screen.getByRole("link", { name: "Checklist Materi" }).getAttribute("href")
    ).toBe("#materi")
    expect(
      screen.getByRole("link", { name: "Rencana Belajar" }).getAttribute("href")
    ).toBe("#rencana")
    expect(
      screen.getByRole("link", { name: "Konsultasi" }).getAttribute("href")
    ).toBe("#konsultasi")
    expect(screen.queryByRole("link", { name: "Alur Belajar" })).toBeNull()
  })
})

describe("AppShell mobile menu", () => {
  it("shows navigation labels without item descriptions", () => {
    render(
      <AppShell activeRoute="ringkasan">
        <p>Konten</p>
      </AppShell>
    )

    const menuLinks = Array.from(
      document.querySelectorAll("#menu-mobile a"),
      (link) => link.textContent?.trim()
    )

    expect(menuLinks).toEqual([
      "Today's Focus",
      "Ringkasan",
      "Rencana Belajar",
      "Checklist Materi",
      "Skor Tryout",
      "Profil Belajar",
      "Jurnal Pribadi",
      "Konsultasi",
    ])
  })
})
