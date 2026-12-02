import { describe, expect, it } from 'vitest'
import {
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
