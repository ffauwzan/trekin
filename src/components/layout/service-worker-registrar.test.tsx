import { act, render, waitFor } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { ServiceWorkerRegistrar } from "./service-worker-registrar"

const register = vi.fn(async () => ({}))

function stubServiceWorker(readyState: DocumentReadyState = "complete") {
  Object.defineProperty(navigator, "serviceWorker", {
    configurable: true,
    value: { register },
  })
  Object.defineProperty(document, "readyState", {
    configurable: true,
    writable: true,
    value: readyState,
  })
}

afterEach(() => {
  register.mockClear()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe("ServiceWorkerRegistrar", () => {
  it("mendaftarkan /sw.js setelah dokumen siap", async () => {
    vi.stubEnv("NODE_ENV", "production")
    stubServiceWorker()
    render(<ServiceWorkerRegistrar />)
    await waitFor(() => expect(register).toHaveBeenCalledWith("/sw.js"))
  })

  it("menunggu event load bila dokumen belum selesai", async () => {
    vi.stubEnv("NODE_ENV", "production")
    stubServiceWorker("loading")
    const addEventListener = vi.spyOn(window, "addEventListener")
    render(<ServiceWorkerRegistrar />)
    expect(register).not.toHaveBeenCalled()

    const loadCallback = addEventListener.mock.calls.find(
      ([type]) => type === "load"
    )?.[1] as (() => void) | undefined
    expect(loadCallback).toBeTypeOf("function")
    await act(async () => loadCallback?.())
    expect(register).toHaveBeenCalledWith("/sw.js")
  })

  it("tidak mendaftarkan service worker saat mode development", () => {
    vi.stubEnv("NODE_ENV", "development")
    stubServiceWorker()
    render(<ServiceWorkerRegistrar />)
    expect(register).not.toHaveBeenCalled()
  })
})
