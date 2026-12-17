import { useCallback, useEffect, useRef, useState } from "react"
import { DATA_CHANGED_EVENT } from "./constants"
import { loadFromStorage, saveToStorage } from "./utils"

export function useLocalStorageState<T>(
  key: string,
  initialValue: T,
  normalize?: (raw: unknown) => T
): [T, (updater: T | ((prev: T) => T)) => void, boolean] {
  const initialValueRef = useRef(initialValue)
  const normalizeRef = useRef(normalize)
  initialValueRef.current = initialValue
  normalizeRef.current = normalize

  const [state, setState] = useState<T>(initialValue)
  const [ready, setReady] = useState(false)

  const readLatest = useCallback(() => {
    const raw = loadFromStorage<unknown>(key, initialValueRef.current)
    return normalizeRef.current ? normalizeRef.current(raw) : (raw as T)
  }, [key])

  useEffect(() => {
    setState(readLatest())
    setReady(true)

    const onStorage = (event: StorageEvent) => {
      if (event.key === key) {
        setState(readLatest())
      }
    }
    const onDataChanged = () => {
      setState(readLatest())
    }

    window.addEventListener("storage", onStorage)
    window.addEventListener(DATA_CHANGED_EVENT, onDataChanged)
    return () => {
      window.removeEventListener("storage", onStorage)
      window.removeEventListener(DATA_CHANGED_EVENT, onDataChanged)
    }
  }, [key, readLatest])

  const setValue = useCallback(
    (updater: T | ((prev: T) => T)) => {
      setState((prev) => {
        const nextRaw =
          typeof updater === "function"
            ? (updater as (prev: T) => T)(prev)
            : updater
        const next = normalizeRef.current ? normalizeRef.current(nextRaw) : nextRaw
        saveToStorage(key, next)
        return next
      })
    },
    [key]
  )

  return [state, setValue, ready]
}
