"use client"

import * as React from "react"

/*
 * Pulau percobaan Web Awesome.
 *
 * Alasan (R-31): komponen WA adalah custom element, jadi modulnya diimpor di
 * dalam efek klien. Ini mencegah `customElements.define` dieksekusi di Node,
 * dan memastikan elemen sudah ada saat listener dipasang. `wa-theme.css`
 * memetakan seluruh `--wa-*` ke token design.md.
 */
type WaControl = React.ComponentType<Record<string, unknown>>
type WaSwitchElement = HTMLElement & { checked: boolean }
type WaInputElement = HTMLElement & { value: string }

type WaBundle = {
  Switch: WaControl
  Input: WaControl
  Button: WaControl
}

export function WaPreviewIsland() {
  const [bundle, setBundle] = React.useState<WaBundle | null>(null)
  const [isDarkPreview, setIsDarkPreview] = React.useState(false)
  const [name, setName] = React.useState("")
  const containerRef = React.useRef<HTMLDivElement | null>(null)

  React.useEffect(() => {
    let cancelled = false
    Promise.all([
      import("@awesome.me/webawesome/dist/react/switch/index.js"),
      import("@awesome.me/webawesome/dist/react/input/index.js"),
      import("@awesome.me/webawesome/dist/react/button/index.js"),
    ]).then(([switchModule, inputModule, buttonModule]) => {
      if (cancelled) return
      setBundle({
        Switch: switchModule.default as unknown as WaControl,
        Input: inputModule.default as unknown as WaControl,
        Button: buttonModule.default as unknown as WaControl,
      })
    })
    return () => {
      cancelled = true
    }
  }, [])

  React.useEffect(() => {
    const container = containerRef.current
    if (!container || !bundle) return

    const switchElement = container.querySelector<WaSwitchElement>("wa-switch")
    const inputElement = container.querySelector<WaInputElement>("wa-input")
    if (!switchElement || !inputElement) return

    const syncSwitch = () => setIsDarkPreview(switchElement.checked)
    const syncInput = () => setName(inputElement.value)

    switchElement.addEventListener("change", syncSwitch)
    switchElement.addEventListener("input", syncSwitch)
    inputElement.addEventListener("input", syncInput)

    return () => {
      switchElement.removeEventListener("change", syncSwitch)
      switchElement.removeEventListener("input", syncSwitch)
      inputElement.removeEventListener("input", syncInput)
    }
  }, [bundle])

  function reset() {
    const container = containerRef.current
    const switchElement = container?.querySelector<WaSwitchElement>("wa-switch")
    const inputElement = container?.querySelector<WaInputElement>("wa-input")
    if (switchElement) switchElement.checked = false
    if (inputElement) inputElement.value = ""
    setIsDarkPreview(false)
    setName("")
  }

  const Switch = bundle?.Switch
  const Input = bundle?.Input
  const Button = bundle?.Button

  return (
    <div ref={containerRef} className="grid gap-4">
      <div
        className={
          isDarkPreview
            ? "grid gap-4 rounded-lg border border-border-strong bg-background p-4 text-foreground"
            : "grid gap-4 rounded-lg border border-border bg-surface p-4 text-foreground"
        }
      >
        <p className="text-sm font-semibold">Pratinjau</p>
        <p id="wa-preview-readout" className="text-sm text-muted-foreground">
          {name
            ? `Halo, ${name}. Panel ini sedang memakai token ${
                isDarkPreview ? "gelap" : "terang"
              }.`
            : `Panel ini sedang memakai token ${isDarkPreview ? "gelap" : "terang"}.`}
        </p>
      </div>

      <div className="grid gap-2">
        <label htmlFor="wa-preview-name" className="text-sm font-medium">
          Nama panggilan
        </label>
        {Input ? (
          <Input
            id="wa-preview-name"
            placeholder="Tulis nama"
            aria-label="Nama panggilan"
          />
        ) : (
          <p className="text-sm text-muted-foreground">Memuat komponen...</p>
        )}
        <p className="text-xs text-muted-foreground">
          Nilai terbaca: {name || "kosong"}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {Switch ? <Switch checked={isDarkPreview}>Pratinjau token gelap</Switch> : null}
        {Button ? (
          <Button variant="brand" onClick={reset}>
            Atur ulang
          </Button>
        ) : null}
      </div>
    </div>
  )
}
