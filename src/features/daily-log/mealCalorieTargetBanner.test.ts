import { describe, expect, it } from 'vitest'
import type { CalorieEntry } from '@/domain/dailyEntry'
import { mealCalorieProgress } from '@/domain/goal'
import { getDictionary } from '@/i18n'
import {
  formatMealCalorieTargetBanner,
  mealSlotKeyForCalorieBanner,
  resolveMealSlotBannerTarget,
  sumSameSlotKcal,
} from './mealCalorieTargetBanner'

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

  it('counts a timed Lunch under breakfast when intervals say so (#1144)', () => {
    const intervals = {
      breakfast: { from: '05:00', to: '12:59' },
      lunch: { from: '13:00', to: '15:59' },
      snack: { from: '16:00', to: '19:59' },
      dinner: { from: '20:00', to: '22:59' },
    }
    const entries = [
      {
        ...meal('a', 'Lunch', 200),
        timeEaten: '11:31',
      },
    ]
    expect(sumSameSlotKcal(entries, 'lunch', undefined, intervals)).toBe(0)
    expect(sumSameSlotKcal(entries, 'breakfast', undefined, intervals)).toBe(
      200,
    )
  })

  it('counts a blank positional name as breakfast, lunch, dinner, or snack (#1146)', () => {
    const entries = [
      meal('b', '', 100),
      meal('l', '', 50),
      meal('d', '', 80),
      meal('s', '', 20),
    ]
    entries[0]!.label = undefined
    entries[1]!.label = undefined
    entries[2]!.label = undefined
    entries[3]!.label = undefined
    expect(sumSameSlotKcal(entries, 'breakfast')).toBe(100)
    expect(sumSameSlotKcal(entries, 'lunch')).toBe(50)
    expect(sumSameSlotKcal(entries, 'dinner')).toBe(80)
    expect(sumSameSlotKcal(entries, 'snack')).toBe(20)
  })

  it('does not treat a custom name in the first slot as breakfast (#1146)', () => {
    const entries = [meal('oats', 'Oatmeal', 100)]
    expect(mealSlotKeyForCalorieBanner('Oatmeal', undefined, 1)).toBeUndefined()
    expect(sumSameSlotKcal(entries, 'breakfast')).toBe(0)
  })
})

describe('resolveMealSlotBannerTarget (#1140)', () => {
  const targets = {
    breakfast: 300,
    lunch: 490,
    snack: 0,
    dinner: 280,
  }

  it('formats remaining with an incl. carry hint when breakfast was skipped', () => {
    const resolved = resolveMealSlotBannerTarget(targets, 'Lunch', {
      breakfast: 0,
      lunch: 0,
    })
    expect(resolved?.targetKcal).toBe(790)
    expect(resolved?.carryFrom).toEqual([{ slot: 'breakfast', kcal: 300 }])
    const t = getDictionary('en')
    expect(
      formatMealCalorieTargetBanner(
        mealCalorieProgress(0, resolved!.targetKcal),
        'Lunch',
        'en',
        t,
        resolved!.carryFrom,
      ),
    ).toBe('790 kcal left for Lunch (incl. 300 kcal from Breakfast)')
  })

  it('uses the positional slot when the saved name was cleared (#1146)', () => {
    const resolved = resolveMealSlotBannerTarget(
      targets,
      undefined,
      { breakfast: 100 },
      undefined,
      undefined,
      1,
    )
    expect(resolved?.slot).toBe('breakfast')
    expect(resolved?.targetKcal).toBe(300)
    expect(
      mealSlotKeyForCalorieBanner('Oatmeal', '08:00', 1),
    ).toBeUndefined()
  })
})
