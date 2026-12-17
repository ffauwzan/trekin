import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { JurnalPribadi } from "./jurnal-pribadi"

beforeEach(() => {
  localStorage.clear()
  Object.defineProperty(HTMLElement.prototype, "scrollIntoView", {
    configurable: true,
    value: vi.fn(),
  })
})

afterEach(() => {
  cleanup()
  localStorage.clear()
})

describe("JurnalPribadi", () => {
  it("starts with the form closed and opens it from the journal button", async () => {
    const user = userEvent.setup()
    render(<JurnalPribadi />)

    const openButton = screen.getByRole("button", {
      name: "Catat jurnal baru",
    })

    expect(screen.queryByRole("heading", { name: "Evaluasi Diri" })).toBeNull()
    expect(openButton.getAttribute("aria-expanded")).toBe("false")

    await user.click(openButton)

    expect(
      screen.getByRole("heading", { name: "Evaluasi Diri" })
    ).toBeDefined()
    expect(
      screen.getByRole("button", { name: "Tutup form" }).getAttribute(
        "aria-expanded"
      )
    ).toBe("true")
  })
})
