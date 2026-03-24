import { useState, useCallback } from 'react'

const STORAGE_KEY = 'pos_item_frequency'

function loadFrequency(): Record<string, number> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as Record<string, number>) : {}
  } catch {
    return {}
  }
}

function saveFrequency(freq: Record<string, number>): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(freq))
}

export function useItemFrequency() {
  const [frequency, setFrequency] = useState<Record<string, number>>(loadFrequency)

  const recordTap = useCallback((itemName: string) => {
    setFrequency((prev) => {
      const next = { ...prev, [itemName]: (prev[itemName] ?? 0) + 1 }
      saveFrequency(next)
      return next
    })
  }, [])

  const getFrequency = useCallback(
    (itemName: string) => frequency[itemName] ?? 0,
    [frequency],
  )

  return { frequency, recordTap, getFrequency }
}
