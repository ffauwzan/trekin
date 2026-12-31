"use client"

import { useCallback, useMemo } from "react"
import { normalizePinnedIds } from "@/core/usecases/normalize"
import { DEFAULT_PINNED_IDS, type PinnedIds } from "@/core/types"
import { useLocalStorageState } from "@/core/database/use-local-storage"

/**
 * Menyimpan daftar ID yang dipin/diprioritaskan di localStorage.
 */
export function usePinnedIds(storageKey: string, options?: { max?: number }) {
  const [pinnedIds, setPinnedIds, ready] = useLocalStorageState<PinnedIds>(
    storageKey,
    DEFAULT_PINNED_IDS,
    normalizePinnedIds
  )

  const max = options?.max ?? Infinity
  const pinnedSet = useMemo(() => new Set(pinnedIds), [pinnedIds])

  const isPinned = useCallback((id: string) => pinnedSet.has(id), [pinnedSet])

  const togglePin = useCallback(
    (id: string) => {
      setPinnedIds((prev) => {
        if (prev.includes(id)) return prev.filter((item) => item !== id)
        if (prev.length >= max) return [...prev.slice(1), id]
        return [...prev, id]
      })
    },
    [setPinnedIds, max]
  )

  return { pinnedIds, setPinnedIds, pinnedSet, isPinned, togglePin, ready }
}
