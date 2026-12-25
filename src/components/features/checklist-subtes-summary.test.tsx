import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { SubtesProgressSummary } from "./checklist-subtes-summary"

const ROWS = [
  {
    id: "pu",
    singkat: "PU",
    nama: "Kemampuan Penalaran Umum",
    total: 20,
    paham: 4,
    dipelajari: 8,
    pct: 20,
  },
  {
    id: "ppu",
    singkat: "PPU",
    nama: "Pengetahuan dan Pemahaman Umum",
    total: 20,
    paham: 2,
    dipelajari: 5,
    pct: 10,
  },
]

function renderSummary() {
  const onSelect = vi.fn()
  const onTogglePin = vi.fn()
  render(
    <SubtesProgressSummary
      rows={ROWS}
      isPinned={() => false}
      onTogglePin={onTogglePin}
      onSelect={onSelect}
      activeId={null}
      isOpen={() => false}
    />
  )
  return { onSelect, onTogglePin }
}

afterEach(cleanup)

describe("SubtesProgressSummary", () => {
  it("menampilkan nama subtes lengkap tanpa clipping dan menyediakan title", () => {
    renderSummary()

    for (const row of ROWS) {
      const labels = screen.getAllByText(row.nama)
      const desktopLabel = labels.find((el) =>
        el.className.includes("text-xs font-semibold")
      )
      expect(desktopLabel).toBeDefined()
      expect(desktopLabel?.className).not.toContain("line-clamp")
      expect(desktopLabel?.getAttribute("title")).toBe(row.nama)
    }
  })

  it("tetap memilih subtes dan mengubah prioritas lewat tombolnya", () => {
    const { onSelect, onTogglePin } = renderSummary()
    const desktopButton = screen.getByRole("button", {
      name: /PU4\/20 Kemampuan Penalaran Umum/,
    })

    fireEvent.click(desktopButton)
    expect(onSelect).toHaveBeenCalledWith("pu")

    fireEvent.click(
      screen.getAllByRole("button", {
        name: "Tandai prioritas subtes Kemampuan Penalaran Umum",
      })[0]
    )
    expect(onTogglePin).toHaveBeenCalledWith("pu")
  })
})
