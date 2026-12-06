import { format, parseISO } from 'date-fns'
import { Moon, X } from 'lucide-react'
import {
  calorieEntryCarbs,
  calorieEntryFat,
  calorieEntryKcal,
  calorieEntryProtein,
  hadNightEating,
  totalCalories,
  totalCarbs,
  totalFat,
  totalProtein,
  type DailyEntry,
} from '@/domain/dailyEntry'
import { kgToLb } from '@/domain/goal'
import { MealList } from '@/features/daily-log'
import {
  formatExactNumber,
  formatNumber,
  getDateFnsLocale,
  unitLabel,
  useLocale,
  useTranslation,
} from '@/i18n'
import { DAY_EMOTIONS, MEAL_EMOTIONS } from '@/shared/lib/emotionIcons'
import {
  formatMacroGrams,
  macrosSummaryText,
  macrosSummaryTextCompact,
} from '@/shared/lib/macroDisplay'
import { displayMealLabel, effectiveTimeEaten } from '@/shared/lib/mealLabel'
import { normalizeTextSpaces } from '@/shared/lib/normalizeTextSpaces'
import { cn } from '@/shared/lib/utils'
import { Button } from '@/shared/ui/button'
import {
  useAlcoholTrackingStore,
  useCycleTrackingStore,
  useDigestionTrackingStore,
  useGoalStore,
  useMealSlotDefaultTimesStore,
  useProfileStore,
  useUnitStore,
} from '@/stores'

export interface DayDetailProps {
  entry: DailyEntry
  /**
   * Shows a date/weight/calories header above the note and meals — for
   * contexts where the entry isn't already summarized elsewhere (e.g. the
   * calendar view, #48). EntryRow's own expanded row skips this, since the
   * table row directly above it already shows date/weight/calories.
   */
  standalone?: boolean
  className?: string
  /**
   * Persists a change to this entry — currently only used for the cycle
   * tracking toggle (#71). Optional so DayDetail still works in a purely
   * read-only context; the toggle itself only renders when both this and
   * the Settings preference are present.
   */
  onSaved?: (entry: DailyEntry) => void
}

/**
 * Read-only day summary: meals with their notes/emotions, the daily note,
 * and the day's overall mood (#44) — shared between EntryRow's expanded
 * row (#39) and the calendar view's day panel (#48) so there's only one
 * place that knows how to render a day's details.
 */
export function DayDetail({
  entry,
  standalone = false,
  className,
  onSaved,
}: DayDetailProps) {
  const t = useTranslation()
  const locale = useLocale()
  const dateFnsLocale = getDateFnsLocale(locale)
  const displayUnit = useUnitStore((state) => state.unit)
  const cycleTrackingEnabled = useCycleTrackingStore((state) => state.enabled)
  const digestionTrackingEnabled = useDigestionTrackingStore(
    (state) => state.enabled,
  )
  const alcoholTrackingEnabled = useAlcoholTrackingStore(
    (state) => state.enabled,
  )
  // #398 — grammatically-correct verb form for the night-eating label below.
  const sex = useProfileStore((state) => state.sex)
  const mealSlotTimes = useMealSlotDefaultTimesStore((state) => state.times)
  const mealSlotIntervals = useMealSlotDefaultTimesStore(
    (state) => state.intervals,
  )
  // #399 — passed to MealList's add-food flows for a "remaining calories"
  // preview; already loaded by HistoryScreen's own useHistoryData.
  const dailyCalorieTargetKcal = useGoalStore(
    (state) => state.goal?.dailyCalorieTargetKcal,
  )

  const meals = entry.calorieEntries ?? []
  const DayEmotionIcon = DAY_EMOTIONS.find(
    (e) => e.value === entry.emotion,
  )?.Icon
  const hasNoteOrMood =
    Boolean(entry.note) ||
    Boolean(entry.morningNote) ||
    Boolean(DayEmotionIcon)
  const hasDetails = hasNoteOrMood || meals.length > 0

  const weightDisplay =
    entry.weightKg === undefined
      ? '—'
      : `${formatExactNumber(displayUnit === 'lb' ? kgToLb(entry.weightKg) : entry.weightKg, locale)} ${unitLabel(displayUnit, t)}`
  const calories = totalCalories(entry.calorieEntries, entry.dayTotals)
  const caloriesDisplay =
    calories === undefined ? '—' : formatNumber(calories, locale, 0)
  // Only shown standalone (#52) — non-standalone (EntryRow's expanded
  // panel) already has the day's macro total in the table's Calories cell.
  const dayMacrosSummary = macrosSummaryText(
    totalProtein(entry.calorieEntries, entry.dayTotals),
    totalFat(entry.calorieEntries, entry.dayTotals),
    totalCarbs(entry.calorieEntries, entry.dayTotals),
    locale,
    t,
  )

  return (
    <div className={cn('flex flex-col gap-2 text-sm', className)}>
      {standalone && (
        <div className="flex flex-col gap-0.5">
          <span className="font-medium text-foreground">
            {format(parseISO(entry.date), 'PP', { locale: dateFnsLocale })}
          </span>
          <span className="text-muted-foreground">
            {weightDisplay} · {caloriesDisplay} {t.dailyEntry.kcalUnit}
          </span>
          {dayMacrosSummary && (
            <span className="text-xs text-muted-foreground">
              {dayMacrosSummary}
            </span>
          )}
        </div>
      )}

      {onSaved && (
        <div className="flex flex-wrap gap-1.5">
          {cycleTrackingEnabled && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              aria-pressed={entry.onPeriod ?? false}
              className={cn(entry.onPeriod && 'bg-muted text-foreground')}
              onClick={() =>
                onSaved({
                  ...entry,
                  onPeriod: !entry.onPeriod,
                  updatedAt: new Date().toISOString(),
                })
              }
            >
              {t.dailyEntry.onPeriodLabel}
            </Button>
          )}
          {digestionTrackingEnabled && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              aria-pressed={entry.hadConstipation ?? false}
              className={cn(
                entry.hadConstipation && 'bg-muted text-foreground',
              )}
              onClick={() =>
                onSaved({
                  ...entry,
                  hadConstipation: !entry.hadConstipation,
                  updatedAt: new Date().toISOString(),
                })
              }
            >
              {t.dailyEntry.hadConstipationLabel}
            </Button>
          )}
          {alcoholTrackingEnabled && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              aria-pressed={entry.hadAlcohol ?? false}
              className={cn(entry.hadAlcohol && 'bg-muted text-foreground')}
              onClick={() =>
                onSaved({
                  ...entry,
                  hadAlcohol: !entry.hadAlcohol,
                  updatedAt: new Date().toISOString(),
                })
              }
            >
              {t.dailyEntry.hadAlcoholLabel}
            </Button>
          )}
          {/* #383 — always shown (no Settings opt-in, unlike onPeriod/
           * hadConstipation above): mirrors DailyEntryForm's own toggle,
           * flipping the *effective* (derived-or-overridden) value into an
           * explicit override each time it's pressed. #413: unlike
           * onPeriod/hadConstipation, night eating has a real third state
           * (no override, use the derived value) — this single button has
           * no natural third click state the way #406's two-option
           * ToggleGroup does, so a separate clear affordance appears next
           * to it (same small "×" pattern DailyEntryForm's own water-entry
           * pills already use to remove one entry) once an explicit
           * override actually exists. */}
          <span className="inline-flex items-center gap-1">
            <Button
              type="button"
              variant="outline"
              size="sm"
              aria-pressed={hadNightEating(entry)}
              className={cn(
                hadNightEating(entry) && 'bg-muted text-foreground',
              )}
              onClick={() =>
                onSaved({
                  ...entry,
                  nightEatingOverride: !hadNightEating(entry),
                  updatedAt: new Date().toISOString(),
                })
              }
            >
              <Moon aria-hidden="true" className="mr-1 inline size-4" />
              {t.dailyEntry.nightEatingLabel(sex)}
            </Button>
            {entry.nightEatingOverride !== undefined && (
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                aria-label={t.dailyEntry.clearNightEatingOverrideLabel}
                onClick={() =>
                  onSaved({
                    ...entry,
                    nightEatingOverride: undefined,
                    updatedAt: new Date().toISOString(),
                  })
                }
              >
                <X aria-hidden="true" />
              </Button>
            )}
          </span>
        </div>
      )}

      {entry.morningNote && (
        <div className="text-sm text-muted-foreground">
          {entry.morningNote}
        </div>
      )}

      {hasNoteOrMood && (
        <div className="flex items-center gap-1.5 text-muted-foreground">
          {/* Note text duplicates the table's Note column on sm+ screens
           * (EntryRow use only) — the mood icon has no such column, so it
           * always stays visible regardless of screen size (#44). */}
          {entry.note && (
            <span className={standalone ? undefined : 'sm:hidden'}>
              {entry.note}
            </span>
          )}
          {DayEmotionIcon && (
            <>
              {/* #210/#243 — see the matching comment on
               * DailyEntryForm.tsx's own day-mood icon for the full
               * history. Synced to size-5 for consistency; the
               * text-muted-foreground color here is unchanged and
               * intentional — this whole row (note text included) is
               * deliberately muted in this History context, unlike
               * Today's row where only the icon was (wrongly) muted. */}
              <DayEmotionIcon aria-hidden="true" className="size-5" />
              <span className="sr-only">
                {t.dailyEntry.emotionLabel(entry.emotion!)}
              </span>
            </>
          )}
        </div>
      )}

      {/* #145: meals become directly editable (add/edit/delete/reorder)
       * right here once a save path exists — previously the only way to
       * change a meal from History was EntryRow's "Edit" button, which
       * pulled in the *entire* day's form (Weight/Sleep/Steps/Note too) just
       * to fix one meal. Read-only fallback (no onSaved) keeps the original
       * plain-text rendering, e.g. for a future purely-read-only caller. */}
      {onSaved ? (
        <MealList
          calorieEntries={meals}
          date={entry.date}
          onChange={(next) =>
            onSaved({
              ...entry,
              calorieEntries: next,
              updatedAt: new Date().toISOString(),
            })
          }
          dailyCalorieTargetKcal={dailyCalorieTargetKcal}
          dayTotals={entry.dayTotals}
        />
      ) : (
        meals.length > 0 && (
          <ul className="flex flex-col gap-1.5">
            {meals.map((meal, index) => {
              const mealMacrosSummary = macrosSummaryText(
                calorieEntryProtein(meal),
                calorieEntryFat(meal),
                calorieEntryCarbs(meal),
                locale,
                t,
              )
              return (
                <li key={meal.id} className="flex flex-col gap-0.5">
                  <span className="flex items-center gap-1.5">
                    {/* #141: also picks up a custom label (#110) here now —
                     * this view never read `meal.label` at all before,
                     * always showing the positional name regardless of what
                     * Today displayed for the same meal. */}
                    {displayMealLabel(
                      t,
                      index + 1,
                      meal.label,
                      meal.timeEaten,
                      mealSlotIntervals,
                    )}{' '}
                    —{' '}
                    {formatNumber(calorieEntryKcal(meal), locale, 0)}{' '}
                    {t.dailyEntry.kcalUnit}
                    {effectiveTimeEaten(meal, mealSlotTimes) && (
                      <span className="text-muted-foreground">
                        · {effectiveTimeEaten(meal, mealSlotTimes)}
                      </span>
                    )}
                  </span>
                  {meal.note && (
                    <span className="text-xs text-muted-foreground">
                      {meal.note}
                    </span>
                  )}
                  {mealMacrosSummary && (
                    <span className="text-xs text-muted-foreground">
                      {mealMacrosSummary}
                    </span>
                  )}
                  {/* Item sub-list (#81) — a group's individual dishes, each
                   * with its own reaction (#129). #559: no pl-4; grid
                   * minmax(0,1fr) so Safari wraps at spaces (not
                   * break-words — WebKit mid-splits Cyrillic, #555). */}
                  <ul className="grid min-w-0 max-w-full grid-cols-1 gap-0.5">
                    {meal.items.map((item) => {
                      const itemMacros = macrosSummaryTextCompact(
                        item.proteinG,
                        item.fatG,
                        item.carbsG,
                        locale,
                        t,
                      )
                      const itemEmotionOption = MEAL_EMOTIONS.find(
                        (e) => e.value === item.emotion,
                      )
                      return (
                        <li
                          key={item.id}
                          className="min-w-0 max-w-full text-xs text-muted-foreground"
                        >
                          {/* #302 — see the matching comment on
                           * MealList.tsx's own item row: the title stands
                           * alone on its own row, kcal/amount/macros/
                           * reaction all move down to a second row
                           * together. */}
                          {item.name && (
                            <p className="min-w-0 max-w-full break-normal hyphens-none">
                              {normalizeTextSpaces(item.name)}
                              {item.brand
                                ? ` (${normalizeTextSpaces(item.brand)})`
                                : ''}
                            </p>
                          )}
                          <p>
                            {formatNumber(item.amountKcal, locale, 0)}{' '}
                            {t.dailyEntry.kcalUnit}
                            {/* #206 — see the matching comment on
                             * MealList.tsx's own item row. */}
                            {item.amountG !== undefined &&
                              ` · ${formatMacroGrams(item.amountG, locale, t)}`}
                            {itemMacros && ` · ${itemMacros}`}
                            {itemEmotionOption && (
                              <>
                                {' '}
                                {/* leading-none removed (#156 follow-up on
                                 * MealList.tsx, same fallback-rendering
                                 * shape here) — a larger text-sm glyph
                                 * forced to line-height:1 inside
                                 * text-xs wrapping text left an
                                 * inconsistent line-box height, which
                                 * WebKit could render as visible overlap
                                 * with the line above. */}
                                <span aria-hidden="true" className="text-sm">
                                  {itemEmotionOption.emoji}
                                </span>
                                <span className="sr-only">
                                  {t.dailyEntry.mealEmotionLabel(item.emotion!)}
                                </span>
                              </>
                            )}
                          </p>
                        </li>
                      )
                    })}
                  </ul>
                </li>
              )
            })}
          </ul>
        )
      )}

      {!hasDetails && (
        <p className="text-muted-foreground">{t.history.noDetailsLabel}</p>
      )}
    </div>
  )
}
