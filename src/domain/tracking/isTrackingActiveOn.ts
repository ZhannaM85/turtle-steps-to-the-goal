import { addDays, format } from 'date-fns'

/** What-to-track row id. Known rows use the Settings ids (`bodyComposition`,
 * `sleep`, `water`, …). Later rows, including custom metrics, can use their
 * own ids without a second stop-date store (#1133). */
export type TrackingItemId = string

export type TrackingStopDates = Readonly<Record<string, string | undefined>>

/** One custom metric, not the whole list. Each metric can stop on its own day. */
export function customMetricTrackingId(metricId: string): string {
  return `customMetric:${metricId}`
}

/** Apply `isTrackingActiveOn` to every flag in a toggle map. */
export function trackingActiveFlags<T extends string>(
  flags: Record<T, boolean>,
  date: string,
  stopDates: TrackingStopDates,
): Record<T, boolean> {
  const next = { ...flags }
  for (const key of Object.keys(next) as T[]) {
    next[key] = isTrackingActiveOn(key, date, {
      enabled: flags[key],
      stopDates,
    })
  }
  return next
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

export function isIsoDate(value: unknown): value is string {
  return typeof value === 'string' && ISO_DATE.test(value)
}

/** Tomorrow, as `YYYY-MM-DD` in the local calendar. The Settings control
 * offers this as the suggested stop date; it is not stored until chosen. */
export function suggestedTrackingStopDate(now = new Date()): string {
  return format(addDays(now, 1), 'yyyy-MM-dd')
}

/**
 * Whether a What-to-track item still shows its Day controls on `date`.
 *
 * A stored stop date hides the item on that day and after, and keeps it
 * on earlier days, whether or not the on/off toggle is on. With no stop
 * date, the toggle alone decides — off hides every day.
 */
export function isTrackingActiveOn(
  itemId: TrackingItemId,
  date: string,
  state: { enabled: boolean; stopDates: TrackingStopDates },
): boolean {
  const stopDate = state.stopDates[itemId]
  if (isIsoDate(stopDate) && isIsoDate(date)) return date < stopDate
  return state.enabled
}
