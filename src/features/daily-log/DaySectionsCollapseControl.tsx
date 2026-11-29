import { nextMorningWeight } from '@/domain/dailyEntry'
import {
  customMetricTrackingId,
  isTrackingActiveOn,
} from '@/domain/tracking/isTrackingActiveOn'
import { useNextDayEntry } from '@/shared/hooks'
import {
  anyTodaySectionExpanded,
  useCustomMetricStore,
  useTodaySectionsCollapseStore,
  useTrackingStopDateStore,
  type TodaySectionKey,
} from '@/stores'
import { useDailyEntryFormStateContext } from './useDailyEntryFormStateContext'

function asWeightKg(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isFinite(value) ? value : undefined
}

/**
 * #511 — quiet Collapse all / Expand all for Today's top-level section
 * shells. Sits tightly above Morning (not a full `gap-6` peer) so it
 * doesn't add a sparse empty band; only counts sections that are
 * actually on screen (macros/water/custom metrics are conditional).
 */
export function DaySectionsCollapseControl() {
  const state = useDailyEntryFormStateContext()
  const { t } = state
  const sections = useTodaySectionsCollapseStore((s) => s.sections)
  const collapseAll = useTodaySectionsCollapseStore((s) => s.collapseAll)
  const expandAll = useTodaySectionsCollapseStore((s) => s.expandAll)
  const metrics = useCustomMetricStore((s) => s.metrics)
  const stopDates = useTrackingStopDateStore((s) => s.stopDates)
  const hasCustomMetrics = metrics.some((metric) =>
    isTrackingActiveOn(customMetricTrackingId(metric.id), state.date, {
      enabled: true,
      stopDates,
    }),
  )
  const nextDayEntry = useNextDayEntry(state.date)

  const activeKeys: TodaySectionKey[] = [
    'morning',
    'stats',
    'dayTotals',
    'meals',
    'evening',
  ]
  if (state.dayMacrosSummary || state.dayRemainingMacrosSummary) {
    activeKeys.push('macros')
  }
  if (state.waterTrackingEnabled) {
    activeKeys.push('water')
  }
  if (hasCustomMetrics) {
    activeKeys.push('customMetrics')
  }
  if (state.trackedFields.nightEating) {
    activeKeys.push('nightFood')
  }
  if (
    nextMorningWeight(asWeightKg(state.weightKg), nextDayEntry?.weightKg)
  ) {
    activeKeys.push('nextMorningWeight')
  }

  const anyExpanded = anyTodaySectionExpanded(sections, activeKeys)

  return (
    <div className="flex justify-end">
      <button
        type="button"
        className="text-sm text-muted-foreground hover:text-foreground"
        onClick={() => {
          if (anyExpanded) collapseAll()
          else expandAll()
        }}
      >
        {anyExpanded
          ? t.today.collapseAllSectionsLabel
          : t.today.expandAllSectionsLabel}
      </button>
    </div>
  )
}
