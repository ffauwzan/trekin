"use client"

import { Component, type ReactNode } from "react"
import { Button } from "@/components/ui/button"

type Props = { children: ReactNode }
type State = { error: Error | null }

export class AppErrorBoundary extends Component<Props, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error) {
    console.error("Trekin gagal merender:", error)
  }

  private resetData = () => {
    try {
      Object.keys(window.localStorage)
        .filter((key) => key.startsWith("trekin-") && key !== "trekin-theme")
        .forEach((key) => window.localStorage.removeItem(key))
    } catch (err) {
      console.warn("Gagal menghapus data lokal:", err)
    }
    window.location.reload()
  }

  render() {
    if (!this.state.error) return this.props.children

    return (
      <div role="alert" className="mx-auto max-w-lg px-4 py-16">
        <h1 className="text-xl font-bold text-foreground">
          Data lokal tidak bisa dibaca
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Trekin menyimpan data di browser ini. Muat ulang halaman dulu. Kalau
          masih gagal, reset data Trekin, lalu isi ulang progresmu.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button variant="primary" onClick={() => window.location.reload()}>
            Muat ulang
          </Button>
          <Button variant="destructive" onClick={this.resetData}>
            Reset data Trekin
          </Button>
        </div>
      </div>
    )
  }
}
