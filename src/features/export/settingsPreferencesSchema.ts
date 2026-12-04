import { z } from 'zod'
import { portableDayToggleSchema } from './portableDayToggles'

const trendSeriesVisibleSchema = z.object({
  raw: z.boolean(),
  average: z.boolean(),
})

/** #594 / #861 — Settings-page localStorage prefs (beyond #578 appearance/locale). */
export const settingsPreferencesSchema = z
  .object({
    unit: z.enum(['kg', 'lb']).optional(),
    weekStart: z.enum(['monday', 'firstEntryWeekday']).optional(),
    mealSlotDefaultTimes: z
      .object({
        breakfast: z.string(),
        lunch: z.string(),
        snack: z.string(),
        dinner: z.string(),
      })
      .optional(),
    mealSlotIntervals: z
      .object({
        breakfast: z.object({ from: z.string(), to: z.string() }),
        lunch: z.object({ from: z.string(), to: z.string() }),
        snack: z.object({ from: z.string(), to: z.string() }),
        dinner: z.object({ from: z.string(), to: z.string() }),
      })
      .optional(),
    micronutrients: z
      .object({
        sodium: z.boolean().optional(),
        potassium: z.boolean().optional(),
        magnesium: z.boolean().optional(),
      })
      .optional(),
    trackingStopDates: z
      .record(
        z.string().min(1),
        z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      )
      .optional(),
    trackedFields: z
      .object({
        sleep: z.boolean().optional(),
        steps: z.boolean().optional(),
        bodyMeasurements: z.boolean().optional(),
        note: z.boolean().optional(),
        morningNote: z.boolean().optional(),
        mood: z.boolean().optional(),
        bodyComposition: z.boolean().optional(),
        nightEating: z.boolean().optional(),
        dayTotals: z.boolean().optional(),
        fiber: z.boolean().optional(),
        zeppScreenshot: z.boolean().optional(),
        autoSleepScreenshot: z.boolean().optional(),
        mealNotes: z.boolean().optional(),
        mealReactions: z.boolean().optional(),
        whyDoingThis: z.boolean().optional(),
      })
      .optional(),
    dailyReminder: z.boolean().optional(),
    dailyReminderTime: z.string().optional(),
    trendChartVisible: z
      .object({
        weight: trendSeriesVisibleSchema.partial().optional(),
        calories: trendSeriesVisibleSchema.partial().optional(),
      })
      .optional(),
    profile: z
      .object({
        heightCm: z.number().optional(),
        age: z.number().optional(),
        sex: z.enum(['female', 'male']).optional(),
        activityLevel: z
          .enum(['sedentary', 'light', 'moderate', 'active', 'veryActive'])
          .optional(),
      })
      .optional(),
    mealLabelPresets: z.array(z.string()).optional(),
    whyDoingThisCards: z
      .array(z.object({ id: z.string().min(1), text: z.string() }))
      .optional(),
    exemplaryDayPin: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/)
      .nullable()
      .optional(),
    exemplaryDayDismissedDates: z
      .array(z.string().regex(/^\d{4}-\d{2}-\d{2}$/))
      .optional(),
    customEatingReasons: z.array(z.string()).optional(),
    builtinEatingReasonLabels: z
      .object({
        hunger: z.string().optional(),
        angry: z.string().optional(),
        lonely: z.string().optional(),
        tired: z.string().optional(),
        habit: z.string().optional(),
        craving: z.string().optional(),
        stress: z.string().optional(),
        boredom: z.string().optional(),
        company: z.string().optional(),
      })
      .optional(),
  })
  .extend(portableDayToggleSchema.shape)
