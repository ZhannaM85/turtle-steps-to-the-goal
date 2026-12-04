import { calorieEntryKcal, type CalorieEntry } from '@/domain/dailyEntry'
import type { MealCalorieProgress, MealCalorieTargetsKcal } from '@/domain/goal'
import { mealCalorieProgress } from '@/domain/goal'
import type { Dictionary, Locale } from '@/i18n'
import { formatKcal } from '@/shared/lib/macroDisplay'
import {
  mealSlotKeyForLabel,
  type MealSlotKey,
} from '@/shared/lib/mealLabel'

/**
 * Sum kcal for every meal whose label maps to `slot` (#1136/#1137/#1142).
 * A second sitting in the same slot (e.g. two lunches) shares one budget —
 * remaining/over banners use this total; never a fresh target per sitting.
 */
export function sumSameSlotKcal(
  entries: readonly CalorieEntry[],
  slot: MealSlotKey | undefined,
  excludeEntryId?: string,
): number {
  if (!slot) return 0
  return entries.reduce((sum, entry) => {
    if (excludeEntryId && entry.id === excludeEntryId) return sum
    if (mealSlotKeyForLabel(entry.label) !== slot) return sum
    return sum + calorieEntryKcal(entry)
  }, 0)
}

export function mealSlotTargetKcal(
  targets: MealCalorieTargetsKcal | undefined,
  mealLabel: string | number | undefined,
): { slot: MealSlotKey; targetKcal: number } | null {
  if (!targets) return null
  const slot = mealSlotKeyForLabel(mealLabel)
  if (!slot) return null
  const targetKcal = targets[slot]
  if (typeof targetKcal !== 'number' || !Number.isFinite(targetKcal)) {
    return null
  }
  return { slot, targetKcal }
}

export function formatMealCalorieTargetBanner(
  progress: MealCalorieProgress,
  mealName: string,
  locale: Locale,
  t: Dictionary,
): string {
  switch (progress.kind) {
    case 'remaining':
      return t.goal.mealCalorieRemainingLabel(
        formatKcal(progress.kcal, locale, t),
        mealName,
      )
    case 'over':
      return t.goal.mealCalorieOverLabel(
        formatKcal(progress.kcal, locale, t),
        mealName,
      )
    case 'onTarget':
      return t.goal.mealCalorieOnTargetLabel(mealName)
  }
}

export function mealCalorieTargetBannerForConsumed(
  consumedKcal: number,
  targets: MealCalorieTargetsKcal | undefined,
  mealLabel: string | number | undefined,
  mealName: string,
  locale: Locale,
  t: Dictionary,
): string | null {
  const resolved = mealSlotTargetKcal(targets, mealLabel)
  if (!resolved) return null
  return formatMealCalorieTargetBanner(
    mealCalorieProgress(consumedKcal, resolved.targetKcal),
    mealName,
    locale,
    t,
  )
}
