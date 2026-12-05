"use client"

import { useCallback, useMemo } from "react"
import { normalizePinnedIds } from "@/lib/normalize"
import { DEFAULT_PINNED_IDS, type PinnedIds } from "@/lib/types"
import { useLocalStorageState } from "@/lib/use-local-storage"

/**
 * Menyimpan daftar ID yang dipin/diprioritaskan di localStorage.
 */
export function usePinnedIds(storageKey: string) {
  const [pinnedIds, setPinnedIds, ready] = useLocalStorageState<PinnedIds>(
    storageKey,
    DEFAULT_PINNED_IDS,
    normalizePinnedIds
  )

  const pinnedSet = useMemo(() => new Set(pinnedIds), [pinnedIds])

  const isPinned = useCallback((id: string) => pinnedSet.has(id), [pinnedSet])

  const togglePin = useCallback(
    (id: string) => {
      setPinnedIds((prev) =>
        prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
      )
    },
    [setPinnedIds]
  )

  return { pinnedIds, pinnedSet, isPinned, togglePin, ready }
}
