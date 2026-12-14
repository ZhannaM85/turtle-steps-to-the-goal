import { calorieEntryKcal, type CalorieEntry } from '@/domain/dailyEntry'
import type {
  MealCalorieProgress,
  MealCalorieTargetsKcal,
  MealSlotCarrySource,
} from '@/domain/goal'
import {
  effectiveMealSlotTargetKcal,
  MEAL_CALORIE_TARGET_SLOT_ORDER,
  mealCalorieProgress,
} from '@/domain/goal'
import type { Dictionary, Locale } from '@/i18n'
import { formatKcal } from '@/shared/lib/macroDisplay'
import {
  BUILTIN_MEAL_SLOT_INTERVALS,
  resolvedMealSlotKey,
  type MealSlotIntervals,
  type MealSlotKey,
} from '@/shared/lib/mealLabel'

/**
 * Storage order of the four positional default names (#141): Breakfast,
 * Lunch, Dinner, Snack — same slots in English and Russian.
 */
const POSITIONAL_MEAL_SLOTS: readonly MealSlotKey[] = [
  'breakfast',
  'lunch',
  'dinner',
  'snack',
]

function isBlankMealLabel(label: string | number | undefined): boolean {
  if (label == null) return true
  const text = typeof label === 'string' ? label : String(label)
  return text.trim() === ''
}

/**
 * Slot for remaining/over banners (#1136/#1146).
 * A timed builtin label follows Settings intervals (#1144).
 * A blank label is the positional default (Breakfast…Snack for the first
 * four meals). Saving clears that name on purpose (#141), and the Day
 * card still shows it — the banner has to use the same slot.
 * A custom name that is not a meal slot stays unmapped.
 * `position` is the 1-based index in storage order, not display order.
 */
export function mealSlotKeyForCalorieBanner(
  label: string | number | undefined,
  timeEaten: string | undefined,
  position: number,
  intervals: MealSlotIntervals = BUILTIN_MEAL_SLOT_INTERVALS,
): MealSlotKey | undefined {
  const fromLabel = resolvedMealSlotKey(label, timeEaten, intervals)
  if (fromLabel) return fromLabel
  if (!isBlankMealLabel(label)) return undefined
  if (position < 1 || position > POSITIONAL_MEAL_SLOTS.length) return undefined
  return POSITIONAL_MEAL_SLOTS[position - 1]
}

/**
 * Sum kcal for every meal whose label maps to `slot` (#1136/#1137/#1142).
 * A second sitting in the same slot (e.g. two lunches) shares one budget —
 * remaining/over banners use this total; never a fresh target per sitting.
 * #1144 — timed builtin labels follow Settings intervals.
 * #1146 — blank positional names count as Breakfast/Lunch/Dinner/Snack.
 * `entries` must be storage order so position matches the Day card title.
 */
export function sumSameSlotKcal(
  entries: readonly CalorieEntry[],
  slot: MealSlotKey | undefined,
  excludeEntryId?: string,
  intervals: MealSlotIntervals = BUILTIN_MEAL_SLOT_INTERVALS,
): number {
  if (!slot) return 0
  return entries.reduce((sum, entry, index) => {
    if (excludeEntryId && entry.id === excludeEntryId) return sum
    if (
      mealSlotKeyForCalorieBanner(
        entry.label,
        entry.timeEaten,
        index + 1,
        intervals,
      ) !== slot
    ) {
      return sum
    }
    return sum + calorieEntryKcal(entry)
  }, 0)
}

/** Per-slot kcal logged today (#1140 carry-forward input). */
export function slotConsumedKcalMap(
  entries: readonly CalorieEntry[],
  excludeEntryId?: string,
  intervals: MealSlotIntervals = BUILTIN_MEAL_SLOT_INTERVALS,
): Partial<Record<MealSlotKey, number>> {
  const map: Partial<Record<MealSlotKey, number>> = {}
  for (const slot of MEAL_CALORIE_TARGET_SLOT_ORDER) {
    map[slot] = sumSameSlotKcal(entries, slot, excludeEntryId, intervals)
  }
  return map
}

export function mealSlotTargetKcal(
  targets: MealCalorieTargetsKcal | undefined,
  mealLabel: string | number | undefined,
  timeEaten?: string,
  intervals: MealSlotIntervals = BUILTIN_MEAL_SLOT_INTERVALS,
): { slot: MealSlotKey; targetKcal: number } | null {
  if (!targets) return null
  const slot = resolvedMealSlotKey(mealLabel, timeEaten, intervals)
  if (!slot) return null
  const targetKcal = targets[slot]
  if (typeof targetKcal !== 'number' || !Number.isFinite(targetKcal)) {
    return null
  }
  return { slot, targetKcal }
}

/** Locale meal-slot display name for carry hints (#1140). */
export function mealSlotDisplayName(
  slot: MealSlotKey,
  t: Dictionary,
): string {
  const index =
    slot === 'breakfast'
      ? 0
      : slot === 'lunch'
        ? 1
        : slot === 'dinner'
          ? 2
          : 3
  return t.dailyEntry.defaultMealNamePresets[index] ?? slot
}

function formatCarryHint(
  carryFrom: readonly MealSlotCarrySource[],
  locale: Locale,
  t: Dictionary,
): string | null {
  if (carryFrom.length === 0) return null
  const parts = carryFrom.map((source) =>
    t.goal.mealCalorieCarryFromPart(
      formatKcal(source.kcal, locale, t),
      mealSlotDisplayName(source.slot, t),
    ),
  )
  return t.goal.mealCalorieCarryIncludedHint(parts.join(', '))
}

export function formatMealCalorieTargetBanner(
  progress: MealCalorieProgress,
  mealName: string,
  locale: Locale,
  t: Dictionary,
  carryFrom: readonly MealSlotCarrySource[] = [],
): string {
  switch (progress.kind) {
    case 'remaining': {
      const base = t.goal.mealCalorieRemainingLabel(
        formatKcal(progress.kcal, locale, t),
        mealName,
      )
      const hint = formatCarryHint(carryFrom, locale, t)
      return hint ? `${base} (${hint})` : base
    }
    case 'over':
      return t.goal.mealCalorieOverLabel(
        formatKcal(progress.kcal, locale, t),
        mealName,
      )
    case 'onTarget':
      return t.goal.mealCalorieOnTargetLabel(mealName)
  }
}

/**
 * Resolve slot target including #1140 soft carry-forward from unused
 * earlier slots. Falls back to the raw slot target when targets are unset.
 */
export function resolveMealSlotBannerTarget(
  targets: MealCalorieTargetsKcal | undefined,
  mealLabel: string | number | undefined,
  consumedBySlot: Readonly<Partial<Record<MealSlotKey, number>>>,
  timeEaten?: string,
  intervals: MealSlotIntervals = BUILTIN_MEAL_SLOT_INTERVALS,
  /** 1-based storage index. Blank labels use the positional meal slot (#1146). */
  position?: number,
): {
  slot: MealSlotKey
  targetKcal: number
  carryFrom: MealSlotCarrySource[]
} | null {
  const slot =
    position == null
      ? resolvedMealSlotKey(mealLabel, timeEaten, intervals)
      : mealSlotKeyForCalorieBanner(
          mealLabel,
          timeEaten,
          position,
          intervals,
        )
  if (!slot || !targets) return null
  const targetKcal = targets[slot]
  if (typeof targetKcal !== 'number' || !Number.isFinite(targetKcal)) {
    return null
  }
  const effective = effectiveMealSlotTargetKcal(targets, consumedBySlot, slot)
  return {
    slot,
    targetKcal: effective.targetKcal,
    carryFrom: effective.carryFrom,
  }
}

export function mealCalorieTargetBannerForConsumed(
  consumedKcal: number,
  targets: MealCalorieTargetsKcal | undefined,
  mealLabel: string | number | undefined,
  mealName: string,
  locale: Locale,
  t: Dictionary,
  consumedBySlot: Readonly<Partial<Record<MealSlotKey, number>>> = {},
  timeEaten?: string,
  intervals: MealSlotIntervals = BUILTIN_MEAL_SLOT_INTERVALS,
): string | null {
  const resolved = resolveMealSlotBannerTarget(
    targets,
    mealLabel,
    consumedBySlot,
    timeEaten,
    intervals,
  )
  if (!resolved) return null
  return formatMealCalorieTargetBanner(
    mealCalorieProgress(consumedKcal, resolved.targetKcal),
    mealName,
    locale,
    t,
    resolved.carryFrom,
  )
}
