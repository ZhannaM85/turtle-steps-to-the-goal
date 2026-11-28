import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import {
  isIsoDate,
  type TrackingItemId,
} from '@/domain/tracking/isTrackingActiveOn'

/**
 * Optional “stop tracking from this date” per What-to-track item (#1132).
 * Sits beside the on/off flags. Empty means no cutoff. Only body
 * composition writes a date for now; the map is keyed by item id so other
 * rows can reuse it (#1133).
 */
interface TrackingStopDateState {
  stopDates: Record<string, string>
  setStopDate: (itemId: TrackingItemId, date: string | null) => void
}

export const useTrackingStopDateStore = create<TrackingStopDateState>()(
  persist(
    (set) => ({
      stopDates: {},
      setStopDate: (itemId, date) =>
        set((state) => {
          if (!itemId) return state
          const stopDates = { ...state.stopDates }
          if (isIsoDate(date)) stopDates[itemId] = date
          else delete stopDates[itemId]
          return { stopDates }
        }),
    }),
    {
      name: 'turtle-steps-tracking-stop-dates',
      storage: createJSONStorage(() => localStorage),
      merge: (persisted, current) => {
        const raw = (persisted as { stopDates?: unknown } | undefined)
          ?.stopDates
        const stopDates: Record<string, string> = {}
        if (raw && typeof raw === 'object') {
          for (const [key, value] of Object.entries(raw)) {
            if (key && isIsoDate(value)) stopDates[key] = value
          }
        }
        return { ...current, stopDates }
      },
    },
  ),
)
