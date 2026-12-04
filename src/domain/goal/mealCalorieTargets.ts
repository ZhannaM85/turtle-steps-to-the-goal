import type { MealSlotKey } from '@/shared/lib/mealLabel'

/**
 * #1135 — optional per-meal calorie budget on a Goal. When present, all
 * four slots are set and must sum to `dailyCalorieTargetKcal`. Snack may
 * be 0 for three-meal days.
 */
export type MealCalorieTargetsKcal = Record<MealSlotKey, number>

/** Front-loaded Suggest shares (#1135): breakfast / lunch / snack / dinner. */
export const MEAL_CALORIE_TARGET_SHARES: MealCalorieTargetsKcal = {
  breakfast: 0.3,
  lunch: 0.35,
  snack: 0.15,
  dinner: 0.2,
}

export const MEAL_CALORIE_TARGET_SLOT_ORDER: readonly MealSlotKey[] = [
  'breakfast',
  'lunch',
  'snack',
  'dinner',
] as const

/**
 * Integer kcal per slot that sum exactly to `dailyKcal`, using largest-
 * remainder rounding on the fixed Suggest shares.
 */
export function suggestMealCalorieTargets(
  dailyKcal: number,
): MealCalorieTargetsKcal {
  const daily = Math.max(0, Math.round(dailyKcal))
  const raw = MEAL_CALORIE_TARGET_SLOT_ORDER.map(
    (slot) => daily * MEAL_CALORIE_TARGET_SHARES[slot],
  )
  const floored = raw.map((value) => Math.floor(value))
  const remainder = daily - floored.reduce((sum, value) => sum + value, 0)
  const byFrac = raw
    .map((value, index) => ({ index, frac: value - floored[index]! }))
    .sort((a, b) => b.frac - a.frac)
  const result = [...floored]
  for (let i = 0; i < remainder; i += 1) {
    const slotIndex = byFrac[i % byFrac.length]!.index
    result[slotIndex] = (result[slotIndex] ?? 0) + 1
  }
  return {
    breakfast: result[0] ?? 0,
    lunch: result[1] ?? 0,
    snack: result[2] ?? 0,
    dinner: result[3] ?? 0,
  }
}

export function mealCalorieTargetsSum(
  targets: MealCalorieTargetsKcal,
): number {
  return MEAL_CALORIE_TARGET_SLOT_ORDER.reduce(
    (sum, slot) => sum + targets[slot],
    0,
  )
}

/** Scale existing meal targets onto a new daily total; preserves exact sum. */
export function scaleMealCalorieTargets(
  targets: MealCalorieTargetsKcal,
  newDailyKcal: number,
): MealCalorieTargetsKcal {
  const newDaily = Math.max(0, Math.round(newDailyKcal))
  const oldSum = mealCalorieTargetsSum(targets)
  if (oldSum <= 0) {
    return suggestMealCalorieTargets(newDaily)
  }
  const raw = MEAL_CALORIE_TARGET_SLOT_ORDER.map(
    (slot) => (targets[slot] / oldSum) * newDaily,
  )
  const floored = raw.map((value) => Math.floor(value))
  const remainder = newDaily - floored.reduce((sum, value) => sum + value, 0)
  const byFrac = raw
    .map((value, index) => ({ index, frac: value - floored[index]! }))
    .sort((a, b) => b.frac - a.frac)
  const result = [...floored]
  for (let i = 0; i < remainder; i += 1) {
    const slotIndex = byFrac[i % byFrac.length]!.index
    result[slotIndex] = (result[slotIndex] ?? 0) + 1
  }
  return {
    breakfast: result[0] ?? 0,
    lunch: result[1] ?? 0,
    snack: result[2] ?? 0,
    dinner: result[3] ?? 0,
  }
}

export type MealCalorieProgress =
  | { kind: 'remaining'; kcal: number }
  | { kind: 'over'; kcal: number }
  | { kind: 'onTarget' }

/** Delta of consumed vs a meal-slot target (#1136 / #1137). */
export function mealCalorieProgress(
  consumedKcal: number,
  targetKcal: number,
): MealCalorieProgress {
  const delta = Math.round(targetKcal) - Math.round(consumedKcal)
  if (delta > 0) return { kind: 'remaining', kcal: delta }
  if (delta < 0) return { kind: 'over', kcal: -delta }
  return { kind: 'onTarget' }
}

/** #1140 — unused earlier-slot kcal folded into a later slot's effective target. */
export type MealSlotCarrySource = { slot: MealSlotKey; kcal: number }

/**
 * #1140 — display-only soft carry-forward. Goals meal targets stay fixed.
 * Earlier slots with target > 0 and 0 kcal logged pool into later slots in
 * `MEAL_CALORIE_TARGET_SLOT_ORDER`. A 0 snack target does not invent carry.
 */
export function carryForwardUnusedEarlierMealKcal(
  targets: MealCalorieTargetsKcal,
  consumedBySlot: Readonly<Partial<Record<MealSlotKey, number>>>,
  forSlot: MealSlotKey,
): MealSlotCarrySource[] {
  const sources: MealSlotCarrySource[] = []
  for (const slot of MEAL_CALORIE_TARGET_SLOT_ORDER) {
    if (slot === forSlot) break
    const slotTarget = targets[slot]
    if (!(slotTarget > 0)) continue
    const consumed = Math.round(consumedBySlot[slot] ?? 0)
    if (consumed === 0) {
      sources.push({ slot, kcal: slotTarget })
    }
  }
  return sources
}

/** Own slot target plus unused earlier-slot kcal (#1140). */
export function effectiveMealSlotTargetKcal(
  targets: MealCalorieTargetsKcal,
  consumedBySlot: Readonly<Partial<Record<MealSlotKey, number>>>,
  forSlot: MealSlotKey,
): { targetKcal: number; carryFrom: MealSlotCarrySource[] } {
  const carryFrom = carryForwardUnusedEarlierMealKcal(
    targets,
    consumedBySlot,
    forSlot,
  )
  const carryKcal = carryFrom.reduce((sum, source) => sum + source.kcal, 0)
  return {
    targetKcal: targets[forSlot] + carryKcal,
    carryFrom,
  }
}
