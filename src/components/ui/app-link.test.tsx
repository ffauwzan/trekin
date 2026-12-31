import { render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { AppLink } from "./app-link"

const router = vi.hoisted(() => ({
  push: vi.fn(),
  replace: vi.fn(),
}))

vi.mock("next/navigation", () => ({
  useRouter: () => router,
}))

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
