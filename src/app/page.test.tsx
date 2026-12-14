import { renderToStaticMarkup } from "react-dom/server"
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import LandingPage from "./page"

const router = vi.hoisted(() => ({
  push: vi.fn(),
  replace: vi.fn(),
}))

vi.mock("next/navigation", () => ({
  useRouter: () => router,
}))

beforeEach(() => {
  localStorage.clear()
  router.push.mockClear()
  router.replace.mockClear()
})

afterEach(() => {
  cleanup()
  localStorage.clear()
})

describe("LandingPage onboarding", () => {
  it("does not allow native form submission before hydration", () => {
    const markup = renderToStaticMarkup(<LandingPage />)
    const container = document.createElement("div")
    container.innerHTML = markup

    expect(
      container.querySelector<HTMLButtonElement>("#onboarding-submit")?.disabled
    ).toBe(true)
  })

  it("enters the dashboard after hydration and valid submission", () => {
    render(<LandingPage />)

    fireEvent.change(screen.getByLabelText("Nama Panggilan"), {
      target: { value: "Sari" },
    })
    fireEvent.change(screen.getByLabelText("Kampus PTN"), {
      target: { value: "UI" },
    })
    fireEvent.change(screen.getByLabelText("Jurusan"), {
      target: { value: "Ilmu Komputer" },
    })
    fireEvent.change(screen.getByLabelText("Target Skor"), {
      target: { value: "750" },
    })

    const submit = screen.getByRole("button", { name: "Mulai Sekarang" })
    expect(submit).not.toHaveProperty("disabled", true)
    fireEvent.click(submit)

    expect(router.push).toHaveBeenCalledWith("/overview#today")
  })
})
