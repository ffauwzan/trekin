import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react"
import { DEFAULT_TARGET, DEFAULT_TRYOUT } from "@/lib/types"
import { TryoutSessionDialog } from "./tryout-session-dialog"

const sessions = [
  {
    id: "session-1",
    label: "TO 1",
    platform: "Adzkia",
    date: "2026-12-10",
    overallScore: 700,
  },
]

const entries = [
  {
    id: "entry-1",
    platform: "Adzkia",
    subtes: "Kemampuan Penalaran Umum",
    score: 680,
    date: "2026-12-10",
    sessionId: "session-1",
  },
]

beforeEach(() => {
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
})

describe("TryoutSessionDialog", () => {
  it("opens the seven-subtest detail without a summary tab", () => {
    render(
      <TryoutSessionDialog
        open
        sessions={sessions}
        entries={entries}
        target={DEFAULT_TARGET}
        state={{ ...DEFAULT_TRYOUT, sessions, entries }}
        persist={vi.fn(() => true)}
        onClose={vi.fn()}
      />
    )

    const dialog = screen.getByRole("dialog", { name: "Detail Tryout" })
    expect(
      within(dialog)
        .getByRole("tab", { name: "7 Subtes" })
        .getAttribute("aria-selected")
    ).toBe("true")
    expect(
      within(dialog).getByRole("heading", { name: "Detail 7 subtes" })
    ).toBeDefined()
    expect(
      within(dialog).queryByRole("tab", { name: "Ringkasan" })
    ).toBeNull()
    expect(within(dialog).getByText("Kemampuan Penalaran Umum")).toBeDefined()
    expect(within(dialog).getByText("Literasi dalam Bahasa Inggris")).toBeDefined()
  })

  it("opens a requested session in the session-values tab", () => {
    render(
      <TryoutSessionDialog
        open
        initialSessionId="session-1"
        sessions={sessions}
        entries={entries}
        target={DEFAULT_TARGET}
        state={{ ...DEFAULT_TRYOUT, sessions, entries }}
        persist={vi.fn(() => true)}
        onClose={vi.fn()}
      />
    )

    const dialog = screen.getByRole("dialog", { name: "Detail Tryout" })
    expect(
      within(dialog)
        .getByRole("tab", { name: "Nilai per Sesi" })
        .getAttribute("aria-selected")
    ).toBe("true")
    expect(
      within(dialog).getByRole("heading", { name: "Nilai per sesi" })
    ).toBeDefined()
    expect(
      within(dialog).queryByRole("heading", { name: "Detail 7 subtes" })
    ).toBeNull()
    expect(
      within(dialog).getByLabelText(
        "PU · Kemampuan Penalaran Umum"
      ).getAttribute("value")
    ).toBe("680")
  })

  it("shows the chart in a separate tab", () => {
    render(
      <TryoutSessionDialog
        open
        sessions={sessions}
        entries={entries}
        target={DEFAULT_TARGET}
        state={{ ...DEFAULT_TRYOUT, sessions, entries }}
        persist={vi.fn(() => true)}
        onClose={vi.fn()}
      />
    )

    const dialog = screen.getByRole("dialog", { name: "Detail Tryout" })
    fireEvent.click(within(dialog).getByRole("tab", { name: "Grafik" }))

    expect(
      within(dialog).getByRole("heading", {
        name: "Grafik skor per subtes",
      })
    ).toBeDefined()
    expect(
      within(dialog).getByRole("img", {
        name: "Grafik tren skor Kemampuan Penalaran Umum",
      })
    ).toBeDefined()
  })
})
