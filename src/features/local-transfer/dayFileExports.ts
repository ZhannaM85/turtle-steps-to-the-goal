import { addDays, format, parseISO } from 'date-fns'
import type { DailyEntry } from '@/domain/dailyEntry'
import { currentAnalysisExportTracking } from '@/features/export/analysisExportTracking'
import { buildSingleDayPdf } from '@/features/export/buildSingleDayPdf'
import {
  downloadOrShareFile,
  ShareCancelledError,
} from '@/features/export/downloadOrShareFile'
import { buildDailyLogCsv, CSV_BOM } from '@/features/export/exportCsv'
import { openPdfPreview } from '@/features/export/sharePdfFile'
import type { Dictionary, Locale } from '@/i18n'
import {
  IndexedDbDailyEntryRepository,
  IndexedDbGoalRepository,
} from '@/infrastructure/persistence/indexeddb'
import {
  useCustomMetricStore,
  useEatingReasonTrackingStore,
  useMealSlotDefaultTimesStore,
  useProfileStore,
  useUnitStore,
} from '@/stores'

const dailyEntryRepository = new IndexedDbDailyEntryRepository()

/**
 * #795 / #1148 — one-day CSV with the next morning's weight. Shared by the
 * Send day sheet and Day's Download menu. A cancelled share sheet is not
 * an error.
 */
export async function saveDayCsv(
  entry: DailyEntry,
  t: Dictionary,
): Promise<void> {
  const nextDate = format(addDays(parseISO(entry.date), 1), 'yyyy-MM-dd')
  const next = await dailyEntryRepository.getByDate(nextDate)
  const nextMorningWeightByDate: Record<string, number> = {}
  if (next?.weightKg !== undefined) {
    nextMorningWeightByDate[entry.date] = next.weightKg
  }
  const goals = await new IndexedDbGoalRepository().getAll()
  const csv = buildDailyLogCsv([entry], t, useProfileStore.getState().sex, {
    customMetrics: useCustomMetricStore.getState().metrics,
    customMetricEntries: useCustomMetricStore.getState().entries,
    mealSlotTimes: useMealSlotDefaultTimesStore.getState().times,
    eatingReasonLabelOverrides:
      useEatingReasonTrackingStore.getState().builtinLabelOverrides,
    nextMorningWeightByDate,
    tracking: currentAnalysisExportTracking(),
    goals,
  })
  const blob = new Blob([CSV_BOM, csv], { type: 'text/csv' })
  try {
    await downloadOrShareFile(blob, `turtle-steps-daily-log-${entry.date}.csv`)
  } catch (err) {
    if (err instanceof ShareCancelledError) return
    throw err
  }
}

/** #894 / #1148 — readable one-day PDF, opened in the preview. */
export async function openDayPdf(
  entry: DailyEntry,
  t: Dictionary,
  locale: Locale,
): Promise<void> {
  const pdf = await buildSingleDayPdf(
    entry,
    t,
    locale,
    useUnitStore.getState().unit,
    {
      customMetrics: useCustomMetricStore.getState().metrics,
      customMetricEntries: useCustomMetricStore.getState().entries,
      tracking: currentAnalysisExportTracking(),
      mealSlotTimes: useMealSlotDefaultTimesStore.getState().times,
      eatingReasonLabelOverrides:
        useEatingReasonTrackingStore.getState().builtinLabelOverrides,
    },
  )
  openPdfPreview(pdf)
}
