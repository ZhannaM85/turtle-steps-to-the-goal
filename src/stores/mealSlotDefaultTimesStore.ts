import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import {
  BUILTIN_MEAL_SLOT_DEFAULT_TIMES,
  BUILTIN_MEAL_SLOT_INTERVALS,
  type MealSlotDefaultTimes,
  type MealSlotInterval,
  type MealSlotIntervals,
  type MealSlotKey,
} from '@/shared/lib/mealLabel'

interface MealSlotDefaultTimesStoreState {
  /** #588 — remembered Breakfast/Lunch/Dinner/Snack HH:MM defaults for
   * MyFitnessPal imports and explicit stamping of untimed imported meals.
   * Built-in clocks match #580 until the user changes them on import or in
   * Settings. */
  times: MealSlotDefaultTimes
  /**
   * #1141 — from–to intervals for Add-meal name suggestion. Separate from
   * `times` so import stamping clocks do not silently change.
   */
  intervals: MealSlotIntervals
  setTimes: (times: MealSlotDefaultTimes) => void
  setSlotTime: (slot: MealSlotKey, time: string) => void
  setIntervals: (intervals: MealSlotIntervals) => void
  setSlotInterval: (
    slot: MealSlotKey,
    patch: Partial<MealSlotInterval>,
  ) => void
}

export const useMealSlotDefaultTimesStore =
  create<MealSlotDefaultTimesStoreState>()(
    persist(
      (set) => ({
        times: { ...BUILTIN_MEAL_SLOT_DEFAULT_TIMES },
        intervals: {
          breakfast: { ...BUILTIN_MEAL_SLOT_INTERVALS.breakfast },
          lunch: { ...BUILTIN_MEAL_SLOT_INTERVALS.lunch },
          snack: { ...BUILTIN_MEAL_SLOT_INTERVALS.snack },
          dinner: { ...BUILTIN_MEAL_SLOT_INTERVALS.dinner },
        },
        setTimes: (times) => set({ times: { ...times } }),
        setSlotTime: (slot, time) =>
          set((state) => ({
            times: { ...state.times, [slot]: time },
          })),
        setIntervals: (intervals) =>
          set({
            intervals: {
              breakfast: { ...intervals.breakfast },
              lunch: { ...intervals.lunch },
              snack: { ...intervals.snack },
              dinner: { ...intervals.dinner },
            },
          }),
        setSlotInterval: (slot, patch) =>
          set((state) => ({
            intervals: {
              ...state.intervals,
              [slot]: { ...state.intervals[slot], ...patch },
            },
          })),
      }),
      {
        name: 'turtle-steps-meal-slot-default-times',
        storage: createJSONStorage(() => localStorage),
        merge: (persisted, current) => {
          const partial = persisted as Partial<MealSlotDefaultTimesStoreState>
          return {
            ...current,
            ...partial,
            times: {
              ...BUILTIN_MEAL_SLOT_DEFAULT_TIMES,
              ...(partial.times ?? {}),
            },
            intervals: {
              breakfast: {
                ...BUILTIN_MEAL_SLOT_INTERVALS.breakfast,
                ...(partial.intervals?.breakfast ?? {}),
              },
              lunch: {
                ...BUILTIN_MEAL_SLOT_INTERVALS.lunch,
                ...(partial.intervals?.lunch ?? {}),
              },
              snack: {
                ...BUILTIN_MEAL_SLOT_INTERVALS.snack,
                ...(partial.intervals?.snack ?? {}),
              },
              dinner: {
                ...BUILTIN_MEAL_SLOT_INTERVALS.dinner,
                ...(partial.intervals?.dinner ?? {}),
              },
            },
          }
        },
      },
    ),
  )
