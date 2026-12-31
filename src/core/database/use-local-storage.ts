"use client"

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react"
import { loadFromStorage, saveToStorage } from "@/core/usecases/utils"
import { DATA_EVENT } from "@/core/config/constants"

export function useLocalStorageState<T>(
  key: string,
  initialValue: T,
  normalize: (value: unknown) => T = (value) => value as T
): [T, Dispatch<SetStateAction<T>>, boolean, (next: T) => boolean] {
  const initialRef = useRef(initialValue)
  const normalizeRef = useRef(normalize)
  const [state, setState] = useState<T>(initialValue)
  const [ready, setReady] = useState(false)
  const isInternalUpdate = useRef(false)

  useEffect(() => {
    normalizeRef.current = normalize
  }, [normalize])

  /* eslint-disable react-hooks/set-state-in-effect -- data localStorage baru bisa dibaca setelah hidrasi */
  useEffect(() => {
    setReady(false)
    setState(normalizeRef.current(loadFromStorage(key, initialRef.current)))
    setReady(true)
  }, [key])
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    if (!ready) return
    if (isInternalUpdate.current) {
      isInternalUpdate.current = false
      return
    }
    saveToStorage(key, state)
  }, [key, ready, state])

  useEffect(() => {
    if (!ready) return
    const handler = (event: Event) => {
      const detail = (event as CustomEvent<{ key?: string }>).detail
      if (!detail || detail.key !== key) return
      isInternalUpdate.current = true
      setState(normalizeRef.current(loadFromStorage(key, initialRef.current)))
    }
    window.addEventListener(DATA_EVENT, handler)
    return () => window.removeEventListener(DATA_EVENT, handler)
  }, [key, ready])

  useEffect(() => {
    if (!ready) return
    const handler = (event: StorageEvent) => {
      if (event.key !== key || event.newValue == null) return
      isInternalUpdate.current = true
      setState(normalizeRef.current(loadFromStorage(key, initialRef.current)))
    }
    window.addEventListener("storage", handler)
    return () => window.removeEventListener("storage", handler)
  }, [key, ready])

  const persist = useCallback(
    (next: T): boolean => {
      if (!saveToStorage(key, next)) return false
      isInternalUpdate.current = true
      setState(next)
      return true
    },
    [key]
  )

  return [state, setState, ready, persist]
}