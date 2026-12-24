import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import AdminPage from "./page"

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

const requests = [
  {
    id: "req-1",
    name: "Budi Santoso",
    email: "budi@example.com",
    school: "SMA 1",
    status: "pending",
    admin_notes: null,
    created_at: "2026-12-20 08:00:00",
    reviewed_at: null,
  },
  {
    id: "req-2",
    name: "Rina",
    email: "rina@example.com",
    school: null,
    status: "approved",
    admin_notes: null,
    created_at: "2026-12-19 08:00:00",
    reviewed_at: "2026-12-19 09:00:00",
  },
]

const keys = [
  {
    id: "key-1",
    userId: "user-1",
    requestId: "req-2",
    name: "Siti Aminah",
    email: "siti@example.com",
    bound: true,
    boundAt: "2026-12-19T10:00:00.000Z",
    lastUsedAt: "2026-12-19T10:00:00.000Z",
    revokedAt: null,
    expiresAt: null,
    createdAt: "2026-12-19 09:00:00",
  },
]

const fetchMock = vi.fn<typeof fetch>(async (input) => {
  const url = String(input)
  if (url === "/api/admin/requests") return makeResponse(200, { requests })
  if (url === "/api/admin/keys") return makeResponse(200, { keys })
  if (url.includes("/approve")) {
    return makeResponse(201, {
      ok: true,
      key: "TRK-AAAAA-BBBBB-CCCCC-DDDDD",
      keyId: "key-2",
    })
  }
  if (url.includes("/reset-device")) return makeResponse(200, { ok: true })
  return makeResponse(404, { error: "Tidak ditemukan." })
})

beforeEach(() => {
  fetchMock.mockClear()
  router.push.mockClear()
  router.replace.mockClear()
  vi.stubGlobal("fetch", fetchMock)
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe("AdminPage", () => {
  it("renders access requests and keys", async () => {
    render(<AdminPage />)
    expect(await screen.findByText("Budi Santoso")).toBeTruthy()
    expect(screen.getByText("Siti Aminah")).toBeTruthy()
    expect(screen.getByText("Terikat ke satu perangkat")).toBeTruthy()
    expect(screen.getByText("1 menunggu · 2 total")).toBeTruthy()
  })

  it("approves a request and shows the new key once", async () => {
    render(<AdminPage />)
    const approveButton = await screen.findByRole("button", { name: "Setujui" })
    fireEvent.click(approveButton)

    expect(await screen.findByText("TRK-AAAAA-BBBBB-CCCCC-DDDDD")).toBeTruthy()
    expect(screen.getByText("Kunci akses baru untuk Budi Santoso")).toBeTruthy()
    const approveCall = fetchMock.mock.calls.find(([url]) =>
      String(url).includes("/api/admin/requests/req-1/approve")
    )
    expect(approveCall).toBeTruthy()
    expect((approveCall?.[1] as RequestInit | undefined)?.method).toBe("POST")
  })

  it("resets the bound device of a key", async () => {
    render(<AdminPage />)
    const resetButton = await screen.findByRole("button", {
      name: "Reset Perangkat",
    })
    fireEvent.click(resetButton)
    await waitFor(() => {
      const call = fetchMock.mock.calls.find(([url]) =>
        String(url).includes("/api/admin/keys/key-1/reset-device")
      )
      expect(call).toBeTruthy()
      expect((call?.[1] as RequestInit | undefined)?.method).toBe("POST")
    })
  })
})
