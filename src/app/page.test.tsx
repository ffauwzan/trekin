import { renderToStaticMarkup } from "react-dom/server"
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import LandingPage from "./page"

const router = vi.hoisted(() => ({
  push: vi.fn(),
  replace: vi.fn(),
}))

vi.mock("next/navigation", () => ({
  useRouter: () => router,
}))

function makeResponse(status: number, body: unknown) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as Response
}

const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
  const url = String(input)
  if (url.includes("/api/access/session")) {
    return makeResponse(200, { authenticated: false })
  }
  if (url.includes("/api/access/verify")) {
    const body = JSON.parse(String(init?.body ?? "{}")) as { key?: string }
    return body.key?.trim().toLowerCase() === "kunciuji123"
      ? makeResponse(200, { ok: true })
      : makeResponse(401, { error: "Kunci tidak valid." })
  }
  return makeResponse(404, {})
})

beforeEach(() => {
  localStorage.clear()
  sessionStorage.clear()
  router.push.mockClear()
  router.replace.mockClear()
  fetchMock.mockClear()
  vi.stubGlobal("fetch", fetchMock)
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
      takeRecords() {
        return []
      }
    }
  )
})

afterEach(() => {
  cleanup()
  localStorage.clear()
  sessionStorage.clear()
  vi.unstubAllGlobals()
})

function fillFields() {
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
}

describe("LandingPage onboarding", () => {
  it("does not allow native form submission before hydration", () => {
    const markup = renderToStaticMarkup(<LandingPage />)
    const container = document.createElement("div")
    container.innerHTML = markup

    expect(
      container.querySelector<HTMLButtonElement>("#onboarding-submit")?.disabled
    ).toBe(true)
  })

  it("enters the dashboard after hydration, valid key, and valid submission", async () => {
    render(<LandingPage />)

    fillFields()
    fireEvent.click(
      screen.getByRole("button", { name: "Punya Kunci Akses? (Opsional)" })
    )
    fireEvent.change(screen.getByLabelText("Kunci Akses (opsional)"), {
      target: { value: "KunciUji123" },
    })

    const submit = screen.getByRole("button", { name: "Mulai Gratis" })
    expect(submit).not.toHaveProperty("disabled", true)
    fireEvent.click(submit)

    await waitFor(() =>
      expect(router.push).toHaveBeenCalledWith("/overview#today")
    )
  })

  it("starts the free dashboard without a key", async () => {
    render(<LandingPage />)

    fillFields()
    fireEvent.click(screen.getByRole("button", { name: "Mulai Gratis" }))

    await waitFor(() =>
      expect(router.push).toHaveBeenCalledWith("/overview#today")
    )
  })

  it("shows an error for an invalid key", async () => {
    render(<LandingPage />)

    fillFields()
    fireEvent.click(
      screen.getByRole("button", { name: "Punya Kunci Akses? (Opsional)" })
    )
    fireEvent.change(screen.getByLabelText("Kunci Akses (opsional)"), {
      target: { value: "salah" },
    })
    fireEvent.click(screen.getByRole("button", { name: "Mulai Gratis" }))

    expect(
      await screen.findByText("Kunci tidak valid. Periksa lagi atau ajukan akses.")
    ).toBeTruthy()
    expect(router.push).not.toHaveBeenCalled()
  })

  it("provides an Ajukan Akses link in the onboarding card", () => {
    render(<LandingPage />)
    const links = screen.getAllByRole("link", { name: "Ajukan Akses" })
    expect(
      links.some((link) => link.getAttribute("href") === "/ajukan-akses")
    ).toBe(true)
  })
})
