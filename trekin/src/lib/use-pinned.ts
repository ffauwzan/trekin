import { useCallback, useMemo } from "react"
import { normalizeStringList } from "./normalize"
import { useLocalStorageState } from "./use-local-storage"

type UsePinnedIdsOptions = {
  max?: number
}

export function usePinnedIds(
  storageKey: string,
  options: UsePinnedIdsOptions = {}
) {
  const max = options.max ?? 3
  const [pinnedIds, setPinnedIds, ready] = useLocalStorageState<string[]>(
    storageKey,
    [],
    normalizeStringList
  )

  const pinnedSet = useMemo(() => new Set(pinnedIds), [pinnedIds])

  const togglePin = useCallback(
    (id: string) => {
      setPinnedIds((prev) => {
        if (prev.includes(id)) {
          return prev.filter((item) => item !== id)
        }
        const next = [...prev, id]
        if (next.length > max) {
          return next.slice(next.length - max)
        }
        return next
      })
    },
    [max, setPinnedIds]
  )

  return {
    pinnedIds,
    setPinnedIds,
    pinnedSet,
    togglePin,
    ready,
  }
}
