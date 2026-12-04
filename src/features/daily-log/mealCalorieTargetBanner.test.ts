import { describe, expect, it } from 'vitest'
import type { CalorieEntry } from '@/domain/dailyEntry'
import { mealCalorieProgress } from '@/domain/goal'
import { sumSameSlotKcal } from './mealCalorieTargetBanner'

function meal(
  id: string,
  label: string,
  kcal: number,
): CalorieEntry {
  return {
    id,
    label,
    items: [{ id: `${id}-i`, amountKcal: kcal }],
    createdAt: '2026-12-04T12:00:00.000Z',
  }
}

describe('sumSameSlotKcal (#1142)', () => {
  it('pools every meal mapped to the same slot into one shared budget', () => {
    const entries = [
      meal('a', 'Lunch', 366),
      meal('b', 'Обед', 100),
      meal('c', 'Breakfast', 200),
    ]
    expect(sumSameSlotKcal(entries, 'lunch')).toBe(466)
    expect(sumSameSlotKcal(entries, 'breakfast')).toBe(200)
  })

  it('lets a second lunch drain the same lunch target quietly', () => {
    const lunchTarget = 490
    const entries = [meal('first', 'Lunch', 366), meal('second', 'Lunch', 100)]
    const consumed = sumSameSlotKcal(entries, 'lunch')
    expect(mealCalorieProgress(consumed, lunchTarget)).toEqual({
      kind: 'remaining',
      kcal: 24,
    })
  })

  it('excludes the meal being edited from the shared-slot sum', () => {
    const entries = [meal('first', 'Lunch', 366), meal('second', 'Lunch', 100)]
    expect(sumSameSlotKcal(entries, 'lunch', 'second')).toBe(366)
  })
})
