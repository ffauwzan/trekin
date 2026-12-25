import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { Skeleton } from "./skeleton"

describe("Skeleton", () => {
  it("memakai token yang berganti di mode gelap dan menghormati reduced motion", () => {
    const { container } = render(
      <Skeleton label="Mempersiapkan dashboard..." />
    )
    expect(screen.getByRole("status").textContent).toContain(
      "Mempersiapkan dashboard..."
    )
    expect(container.querySelector(".bg-muted")).not.toBeNull()
    expect(container.querySelector(".bg-surface")).not.toBeNull()
    expect(container.querySelector(".border-border")).not.toBeNull()
    expect(container.querySelectorAll(".animate-pulse")).toHaveLength(1)
    expect(container.querySelector(".motion-reduce\\:animate-none")).not.toBeNull()
    expect(
      container.querySelector('[aria-hidden="true"].animate-pulse')
    ).not.toBeNull()
  })
})
