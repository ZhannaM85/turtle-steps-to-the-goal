import { describe, expect, it } from 'vitest'
import {
  carryForwardUnusedEarlierMealKcal,
  effectiveMealSlotTargetKcal,
  mealCalorieProgress,
  mealCalorieTargetsSum,
  scaleMealCalorieTargets,
  suggestMealCalorieTargets,
} from './mealCalorieTargets'

describe('suggestMealCalorieTargets (#1135)', () => {
  it('uses 30/35/15/20 shares that sum to the daily total', () => {
    const targets = suggestMealCalorieTargets(1400)
    expect(targets).toEqual({
      breakfast: 420,
      lunch: 490,
      snack: 210,
      dinner: 280,
    })
    expect(mealCalorieTargetsSum(targets)).toBe(1400)
  })

  it('keeps an exact sum for awkward daily totals', () => {
    for (const daily of [1, 7, 1417, 2000, 3333]) {
      expect(mealCalorieTargetsSum(suggestMealCalorieTargets(daily))).toBe(
        daily,
      )
    }
  })
})

describe('scaleMealCalorieTargets (#1135)', () => {
  it('preserves relative shares and the new daily sum', () => {
    const scaled = scaleMealCalorieTargets(
      { breakfast: 420, lunch: 490, snack: 210, dinner: 280 },
      2800,
    )
    expect(mealCalorieTargetsSum(scaled)).toBe(2800)
    expect(scaled.breakfast).toBe(840)
    expect(scaled.lunch).toBe(980)
    expect(scaled.snack).toBe(420)
    expect(scaled.dinner).toBe(560)
  })
})

describe('mealCalorieProgress (#1136/#1137)', () => {
  it('reports remaining, over, and on-target', () => {
    expect(mealCalorieProgress(200, 500)).toEqual({
      kind: 'remaining',
      kcal: 300,
    })
    expect(mealCalorieProgress(600, 500)).toEqual({ kind: 'over', kcal: 100 })
    expect(mealCalorieProgress(500, 500)).toEqual({ kind: 'onTarget' })
  })
})

describe('effectiveMealSlotTargetKcal (#1140)', () => {
  const targets = {
    breakfast: 300,
    lunch: 490,
    snack: 0,
    dinner: 280,
  }

  it('adds skipped breakfast into lunch remaining', () => {
    const { targetKcal, carryFrom } = effectiveMealSlotTargetKcal(
      targets,
      { breakfast: 0, lunch: 0 },
      'lunch',
    )
    expect(carryFrom).toEqual([{ slot: 'breakfast', kcal: 300 }])
    expect(targetKcal).toBe(790)
    expect(mealCalorieProgress(0, targetKcal)).toEqual({
      kind: 'remaining',
      kcal: 790,
    })
  })

  it('leaves lunch at its own target when breakfast was eaten', () => {
    const { targetKcal, carryFrom } = effectiveMealSlotTargetKcal(
      targets,
      { breakfast: 250, lunch: 100 },
      'lunch',
    )
    expect(carryFrom).toEqual([])
    expect(targetKcal).toBe(490)
  })

  it('does not invent carry from a 0 snack target', () => {
    expect(
      carryForwardUnusedEarlierMealKcal(
        targets,
        { breakfast: 300, lunch: 490, snack: 0 },
        'dinner',
      ),
    ).toEqual([])
  })

  it('reports over against the effective budget after carry', () => {
    const { targetKcal } = effectiveMealSlotTargetKcal(
      targets,
      { breakfast: 0 },
      'lunch',
    )
    expect(mealCalorieProgress(900, targetKcal)).toEqual({
      kind: 'over',
      kcal: 110,
    })
  })

  it('pools several unused earlier slots into dinner', () => {
    const withSnack = { ...targets, snack: 210 }
    const { targetKcal, carryFrom } = effectiveMealSlotTargetKcal(
      withSnack,
      { breakfast: 0, lunch: 0, snack: 0 },
      'dinner',
    )
    expect(carryFrom).toEqual([
      { slot: 'breakfast', kcal: 300 },
      { slot: 'lunch', kcal: 490 },
      { slot: 'snack', kcal: 210 },
    ])
    expect(targetKcal).toBe(1280)
  })
})
