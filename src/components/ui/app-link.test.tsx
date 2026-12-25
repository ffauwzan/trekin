import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { AppLink } from "./app-link"

describe("AppLink", () => {
  it("mematikan prefetch secara default untuk static export", () => {
    render(<AppLink href="/masuk">Masuk</AppLink>)
    const link = screen.getByRole("link", { name: "Masuk" })
    expect(link.getAttribute("href")).toBe("/masuk")
    expect(link.dataset.prefetch).toBe("false")
  })

  it("meneruskan className dan atribut link lainnya", () => {
    render(
      <AppLink href="/overview" className="font-bold" aria-label="Buka overview">
        Overview
      </AppLink>
    )
    const link = screen.getByRole("link", { name: "Buka overview" })
    expect(link.className).toContain("font-bold")
    expect(link.dataset.prefetch).toBe("false")
  })
})
