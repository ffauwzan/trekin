import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import AjukanAksesPage from "./page"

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

const fetchMock = vi.fn(async () => makeResponse(201, { ok: true, id: "req-1" }))

beforeEach(() => {
  fetchMock.mockClear()
  vi.stubGlobal("fetch", fetchMock)
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe("AjukanAksesPage", () => {
  it("validates the name before sending", async () => {
    render(<AjukanAksesPage />)
    fireEvent.click(screen.getByRole("button", { name: "Ajukan Akses" }))
    expect(
      await screen.findByText("Nama wajib diisi, minimal 2 karakter.")
    ).toBeTruthy()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it("submits the request and then offers the WhatsApp link", async () => {
    render(<AjukanAksesPage />)
    fireEvent.change(screen.getByLabelText("Nama Lengkap"), {
      target: { value: "Budi Santoso" },
    })
    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "budi@example.com" },
    })
    fireEvent.change(screen.getByLabelText(/Sekolah/), {
      target: { value: "SMA 1" },
    })
    fireEvent.click(screen.getByRole("button", { name: "Ajukan Akses" }))

    const link = await screen.findByRole("link", {
      name: "Kirim Pesan ke Admin via WhatsApp",
    })
    expect(link.getAttribute("href")).toContain("https://wa.me/62881080558047")
    expect(link.getAttribute("href")).toContain("budi%40example.com")
    expect(fetchMock).toHaveBeenCalledOnce()
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toBe("/api/access/request")
    expect(JSON.parse(String(init.body))).toEqual({
      name: "Budi Santoso",
      email: "budi@example.com",
      school: "SMA 1",
    })
  })

  it("shows the server error when the email is already registered", async () => {
    fetchMock.mockResolvedValueOnce(
      makeResponse(409, {
        error: "Email ini sudah terdaftar. Silakan masuk dengan kunci dari admin.",
      })
    )
    render(<AjukanAksesPage />)
    fireEvent.change(screen.getByLabelText("Nama Lengkap"), {
      target: { value: "Budi Santoso" },
    })
    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "budi@example.com" },
    })
    fireEvent.click(screen.getByRole("button", { name: "Ajukan Akses" }))
    expect(
      await screen.findByText(
        "Email ini sudah terdaftar. Silakan masuk dengan kunci dari admin."
      )
    ).toBeTruthy()
  })
})
