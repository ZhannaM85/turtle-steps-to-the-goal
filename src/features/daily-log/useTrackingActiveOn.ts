import { useContext, useMemo } from 'react'
import {
  isTrackingActiveOn,
  trackingActiveFlags,
  type TrackingItemId,
} from '@/domain/tracking/isTrackingActiveOn'
import {
  useAverageWeightStore,
  useCopyYesterdayMealsStore,
  useEatingReasonTrackingStore,
  useExemplaryDayStore,
  useLdlImpactStore,
  useMealKcalVsYesterdayStore,
  useMicronutrientTrackingStore,
  usePlannedMealsTrackingStore,
  useTrackedFieldsStore,
  useTrackingStopDateStore,
} from '@/stores'
import type { TrackedField } from '@/stores/trackedFieldsStore'
import { DailyEntryFormStateContext } from './dailyEntryFormStateContextValue'

/**
 * Whether a What-to-track item still shows its Day controls (#1133).
 * An explicit `date` always applies the cutoff. With no date, the cutoff
 * applies only inside the Day form, so History and charts keep the
 * plain on/off toggle and are not filtered by the stop date.
 */
export function useTrackingActiveOn(
  itemId: TrackingItemId,
  enabled: boolean,
  date?: string,
): boolean {
  const form = useContext(DailyEntryFormStateContext)
  const stopDates = useTrackingStopDateStore((state) => state.stopDates)
  const resolved = date ?? form?.date
  if (!resolved || (date === undefined && form === null)) return enabled
  return isTrackingActiveOn(itemId, resolved, { enabled, stopDates })
}

export function useTrackedActive(field: TrackedField): boolean {
  const enabled = useTrackedFieldsStore((state) => state.tracked[field])
  return useTrackingActiveOn(field, enabled)
}

/** Day-form copy of the tracked-field toggles, or the raw toggles outside it. */
export function useDayTrackedFields() {
  const tracked = useTrackedFieldsStore((state) => state.tracked)
  const form = useContext(DailyEntryFormStateContext)
  const stopDates = useTrackingStopDateStore((state) => state.stopDates)
  const date = form?.date
  return useMemo(
    () => (date ? trackingActiveFlags(tracked, date, stopDates) : tracked),
    [tracked, date, stopDates],
  )
}

/** Day-form copy of the electrolyte toggles, or the raw toggles outside it. */
export function useDayMicronutrients() {
  const tracked = useMicronutrientTrackingStore((state) => state.tracked)
  const form = useContext(DailyEntryFormStateContext)
  const stopDates = useTrackingStopDateStore((state) => state.stopDates)
  const date = form?.date
  return useMemo(
    () => (date ? trackingActiveFlags(tracked, date, stopDates) : tracked),
    [tracked, date, stopDates],
  )
}

export function useLdlImpactActive(): boolean {
  return useTrackingActiveOn(
    'ldlImpact',
    useLdlImpactStore((state) => state.enabled),
  )
}

export function useEatingReasonActive(): boolean {
  return useTrackingActiveOn(
    'eatingReason',
    useEatingReasonTrackingStore((state) => state.enabled),
  )
}

export function usePlannedMealsActive(): boolean {
  return useTrackingActiveOn(
    'plannedMeals',
    usePlannedMealsTrackingStore((state) => state.enabled),
  )
}

export function useExemplaryDayActive(): boolean {
  return useTrackingActiveOn(
    'exemplaryDay',
    useExemplaryDayStore((state) => state.enabled),
  )
}

export function useAverageWeightActive(): boolean {
  return useTrackingActiveOn(
    'averageWeight',
    useAverageWeightStore((store) => store.enabled),
  )
}

export function useCopyYesterdayMealsActive(): boolean {
  return useTrackingActiveOn(
    'copyYesterdayMeals',
    useCopyYesterdayMealsStore((state) => state.enabled),
  )
}

export function useMealKcalVsYesterdayActive(): boolean {
  return useTrackingActiveOn(
    'mealKcalVsYesterday',
    useMealKcalVsYesterdayStore((state) => state.enabled),
  )
}
