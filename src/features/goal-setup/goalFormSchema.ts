import { z } from 'zod'
import type { Dictionary } from '@/i18n'

/**
 * Form field shape for RHF (#534). Kept explicit (not `z.infer`) so
 * `zodResolver` stays assignable when the schema accepts RHF’s post-`reset`
 * empty strings via preprocess — preprocess widens Zod’s *input* to
 * `unknown`, which otherwise breaks `Resolver<GoalFormValues>`.
 */
export type GoalFormValues = {
  targetWeeklyLoss?: number
  dailyCalorieTarget?: number
  /** #1135 — optional per-slot kcal; when any is set, all four + daily required. */
  mealCalorieBreakfast?: number
  mealCalorieLunch?: number
  mealCalorieSnack?: number
  mealCalorieDinner?: number
  dailyProteinTarget?: number
  dailyFatTarget?: number
  dailyCarbTarget?: number
  dailyFiberTarget?: number
  dailySodiumTarget?: number
  dailyPotassiumTarget?: number
  dailyMagnesiumTarget?: number
  dailyWaterTarget?: number
  /** #671 — the window's editable "starts on" date (ISO). Always
   * prefilled (see `defaultWeekStartDate` in goalFormMapping.ts). */
  weekStartDate?: string
  /** #659 — the window's editable "ends on" date (ISO). Always prefilled
   * (see `defaultWeekEndDate` in goalFormMapping.ts), never left blank by
   * the app itself. */
  weekEndDate?: string
}

/** RHF may hold `''` after reset (#241 / #534); Zod number fields reject that. */
function optionalNumber(schema: z.ZodNumber) {
  return z.preprocess(
    (value) => (value === '' || value === null ? undefined : value),
    schema.optional(),
  )
}

export function makeGoalFormSchema(t: Dictionary) {
  return z
    .object({
      targetWeeklyLoss: optionalNumber(z.number().max(10)),
      // #208 — genuinely optional, unlike targetWeeklyLoss: no superRefine
      // requiring it below, since not everyone wants a daily calories
      // target alongside the weekly weight-loss one.
      dailyCalorieTarget: optionalNumber(z.number().positive().max(10000)),
      // #1135 — per-meal budgets; 0 allowed (e.g. unused snack). Cross-field
      // sum check lives in superRefine below.
      mealCalorieBreakfast: optionalNumber(z.number().min(0).max(10000)),
      mealCalorieLunch: optionalNumber(z.number().min(0).max(10000)),
      mealCalorieSnack: optionalNumber(z.number().min(0).max(10000)),
      mealCalorieDinner: optionalNumber(z.number().min(0).max(10000)),
      // #220 — same reasoning as dailyCalorieTarget, independent of it.
      dailyProteinTarget: optionalNumber(z.number().positive().max(1000)),
      // #252 — same reasoning again, each independent of the other three.
      dailyFatTarget: optionalNumber(z.number().positive().max(1000)),
      dailyCarbTarget: optionalNumber(z.number().positive().max(1000)),
      // #341 — same reasoning again, independent of the other four.
      dailyFiberTarget: optionalNumber(z.number().positive().max(1000)),
      // #530 — electrolytes in mg; independent optional targets.
      dailySodiumTarget: optionalNumber(z.number().positive().max(20000)),
      dailyPotassiumTarget: optionalNumber(z.number().positive().max(20000)),
      dailyMagnesiumTarget: optionalNumber(z.number().positive().max(5000)),
      // #258 — same reasoning again, independent of the macro targets.
      dailyWaterTarget: optionalNumber(z.number().positive().max(10000)),
      // #671/#659 — date inputs; `min` on the end-date field keeps the
      // range ordered (same pattern as DeleteRangeSection). No separate
      // Zod cross-field check.
      weekStartDate: z.string().optional(),
      weekEndDate: z.string().optional(),
    })
    .superRefine((data, ctx) => {
      if (!data.targetWeeklyLoss || data.targetWeeklyLoss <= 0) {
        ctx.addIssue({
          code: 'custom',
          path: ['targetWeeklyLoss'],
          message: t.goal.targetRequired,
        })
      }

      // #1135 — meal targets are all-or-nothing and must sum to daily.
      const mealFields = [
        {
          path: 'mealCalorieBreakfast' as const,
          value: data.mealCalorieBreakfast,
        },
        { path: 'mealCalorieLunch' as const, value: data.mealCalorieLunch },
        { path: 'mealCalorieSnack' as const, value: data.mealCalorieSnack },
        { path: 'mealCalorieDinner' as const, value: data.mealCalorieDinner },
      ]
      const anyMealSet = mealFields.some(
        (field) => typeof field.value === 'number' && Number.isFinite(field.value),
      )
      if (!anyMealSet) return

      if (!data.dailyCalorieTarget || data.dailyCalorieTarget <= 0) {
        ctx.addIssue({
          code: 'custom',
          path: ['dailyCalorieTarget'],
          message: t.goal.mealCalorieTargetsNeedDaily,
        })
      }

      for (const field of mealFields) {
        if (typeof field.value !== 'number' || !Number.isFinite(field.value)) {
          ctx.addIssue({
            code: 'custom',
            path: [field.path],
            message: t.goal.mealCalorieTargetsIncomplete,
          })
        }
      }

      const allPresent = mealFields.every(
        (field) => typeof field.value === 'number' && Number.isFinite(field.value),
      )
      if (
        allPresent &&
        data.dailyCalorieTarget &&
        data.dailyCalorieTarget > 0
      ) {
        const sum = mealFields.reduce(
          (total, field) => total + (field.value as number),
          0,
        )
        if (sum !== data.dailyCalorieTarget) {
          ctx.addIssue({
            code: 'custom',
            path: ['mealCalorieBreakfast'],
            message: t.goal.mealCalorieTargetsSumMismatch(
              String(sum),
              String(data.dailyCalorieTarget),
            ),
          })
        }
      }
    })
}
