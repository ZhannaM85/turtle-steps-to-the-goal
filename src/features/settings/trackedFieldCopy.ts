import type { Sex } from '@/domain/stats'
import type { Dictionary } from '@/i18n/Dictionary'
import type { TrackedField } from '@/stores/trackedFieldsStore'

export type UnifiedTrackedKey =
  | TrackedField
  | 'cycle'
  | 'constipation'
  | 'alcohol'
  | 'water'
  | 'plannedMeals'
  | 'exemplaryDay'
  | 'averageWeight'
  | 'eatingReason'
  | 'copyYesterdayMeals'
  | 'mealKcalVsYesterday'
  | 'ldlImpact'

export function trackedFieldCopy(
  key: UnifiedTrackedKey,
  t: Dictionary,
  sex: Sex | undefined,
): { label: string; description: string } {
  switch (key) {
    case 'mealNotes':
      return {
        label: t.settings.mealNotesTrackingLabel,
        description: t.settings.trackedFieldHintMealNotes,
      }
    case 'mealReactions':
      return {
        label: t.settings.mealReactionsTrackingLabel,
        description: t.settings.trackedFieldHintMealReactions,
      }
    case 'sleep':
      return {
        label: t.dailyEntry.sleepLabel,
        description: t.settings.trackedFieldHintSleep,
      }
    case 'bodyMeasurements':
      return {
        label: t.dailyEntry.bodyMeasurementsLabel,
        description: t.settings.trackedFieldHintBodyMeasurements,
      }
    case 'bodyComposition':
      return {
        label: t.dailyEntry.bodyCompositionLabel,
        description: t.settings.trackedFieldHintBodyComposition,
      }
    case 'morningNote':
      return {
        label: t.dailyEntry.morningNoteLabel,
        description: t.settings.trackedFieldHintMorningNote,
      }
    case 'steps':
      return {
        label: t.dailyEntry.stepsLabel,
        description: t.settings.trackedFieldHintSteps,
      }
    case 'note':
      return {
        label: t.dailyEntry.noteLabel,
        description: t.settings.trackedFieldHintNote,
      }
    case 'mood':
      return {
        label: t.dailyEntry.dayMoodLabel,
        description: t.settings.trackedFieldHintMood,
      }
    case 'constipation':
      return {
        label: t.settings.digestionTrackingLabel,
        description: t.settings.trackedFieldHintDigestion,
      }
    case 'alcohol':
      return {
        label: t.settings.alcoholTrackingLabel,
        description: t.settings.trackedFieldHintAlcohol,
      }
    case 'nightEating':
      return {
        label: t.dailyEntry.nightEatingLabel(sex),
        description: t.settings.trackedFieldHintNightEating,
      }
    case 'cycle':
      return {
        label: t.settings.cycleTrackingLabel,
        description: t.settings.trackedFieldHintCycle,
      }
    case 'water':
      return {
        label: t.settings.waterTrackingLabel,
        description: t.settings.trackedFieldHintWater,
      }
    case 'dayTotals':
      return {
        label: t.dailyEntry.dayTotalsLabel,
        description: t.settings.trackedFieldHintDayTotals,
      }
    case 'fiber':
      return {
        label: t.dailyEntry.fiberLabel,
        description: t.settings.trackedFieldHintFiber,
      }
    case 'plannedMeals':
      return {
        label: t.settings.plannedMealsTrackingLabel,
        description: t.settings.trackedFieldHintPlannedMeals,
      }
    case 'exemplaryDay':
      return {
        label: t.settings.exemplaryDayTrackingLabel,
        description: t.settings.trackedFieldHintExemplaryDay,
      }
    case 'averageWeight':
      return {
        label: t.settings.averageWeightTrackingLabel,
        description: t.settings.trackedFieldHintAverageWeight,
      }
    case 'copyYesterdayMeals':
      return {
        label: t.settings.copyYesterdayMealsTrackingLabel,
        description: t.settings.trackedFieldHintCopyYesterdayMeals,
      }
    case 'mealKcalVsYesterday':
      return {
        label: t.settings.mealKcalVsYesterdayTrackingLabel,
        description: t.settings.trackedFieldHintMealKcalVsYesterday,
      }
    case 'ldlImpact':
      return {
        label: t.settings.ldlImpactTrackingLabel,
        description: t.settings.trackedFieldHintLdlImpact,
      }
    case 'whyDoingThis':
      return {
        label: t.settings.whyDoingThisTrackingLabel,
        description: t.settings.trackedFieldHintWhyDoingThis,
      }
    case 'eatingReason':
      return {
        label: t.settings.eatingReasonTrackingLabel,
        description: t.settings.trackedFieldHintEatingReason,
      }
    case 'autoSleepScreenshot':
      return {
        label: t.settings.autoSleepScreenshotTrackingLabel,
        description: t.settings.trackedFieldHintAutoSleepScreenshot,
      }
    case 'zeppScreenshot':
      return {
        label: t.settings.zeppScreenshotTrackingLabel,
        description: t.settings.trackedFieldHintZeppScreenshot,
      }
  }
}
