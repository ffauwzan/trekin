import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import MasukPage from "./page"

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

const fetchMock = vi.fn(async (_input: RequestInfo | URL, init?: RequestInit) => {
  const body = JSON.parse(String(init?.body ?? "{}")) as { key?: string }
  return body.key?.trim().toLowerCase() === "kunciuji123"
    ? makeResponse(200, { ok: true })
    : makeResponse(401, { error: "Kunci tidak valid." })
})

beforeEach(() => {
  fetchMock.mockClear()
  vi.stubGlobal("fetch", fetchMock)
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe("MasukPage", () => {
  it("requires a key", async () => {
    render(<MasukPage />)
    fireEvent.click(screen.getByRole("button", { name: "Masuk" }))
    expect(await screen.findByText("Masukkan kunci akses.")).toBeTruthy()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it("shows an error for an invalid key", async () => {
    render(<MasukPage />)
    fireEvent.change(screen.getByLabelText("Kunci Akses"), {
      target: { value: "salah" },
    })
    fireEvent.click(screen.getByRole("button", { name: "Masuk" }))
    expect(await screen.findByText("Kunci tidak valid.")).toBeTruthy()
  })

  it("shows the server error message, such as a device-binding rejection", async () => {
    fetchMock.mockImplementationOnce(async () =>
      makeResponse(403, {
        error: "Kunci sudah terikat ke perangkat lain. Minta admin reset.",
      })
    )
    render(<MasukPage />)
    fireEvent.change(screen.getByLabelText("Kunci Akses"), {
      target: { value: "TRK-AAAAA-BBBBB-CCCCC-DDDDD" },
    })
    fireEvent.click(screen.getByRole("button", { name: "Masuk" }))
    expect(
      await screen.findByText(
        "Kunci sudah terikat ke perangkat lain. Minta admin reset."
      )
    ).toBeTruthy()
  })

  it("submits a valid key to the verification endpoint", async () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {})
    render(<MasukPage />)
    fireEvent.change(screen.getByLabelText("Kunci Akses"), {
      target: { value: "KunciUji123" },
    })
    fireEvent.click(screen.getByRole("button", { name: "Masuk" }))
    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalled())
    expect(String(fetchMock.mock.calls[0][0])).toContain("/api/access/verify")
    consoleError.mockRestore()
  })
})
