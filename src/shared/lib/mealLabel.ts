import { adjustForDayStart } from '@/domain/stats/dayStart'
import { getDictionary, type Dictionary, type Locale } from '@/i18n'

const ALL_LOCALES: Locale[] = ['en', 'ru']

/** #580/#588 — the four named meal slots that get a default clock time. */
export type MealSlotKey = 'breakfast' | 'lunch' | 'dinner' | 'snack'

function timeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}

/** #1141 — from–to window when a meal slot “is happening” for name suggest. */
export type MealSlotInterval = { from: string; to: string }
export type MealSlotIntervals = Record<MealSlotKey, MealSlotInterval>

/**
 * #1141 builtins match the former hard-coded hour bands in
 * `suggestedMealLabelForTime` (breakfast <11, lunch <15, snack <19,
 * dinner until night-food). Import default clocks stay separate
 * (`BUILTIN_MEAL_SLOT_DEFAULT_TIMES`).
 */
export const BUILTIN_MEAL_SLOT_INTERVALS: MealSlotIntervals = {
  breakfast: { from: '05:00', to: '10:59' },
  lunch: { from: '11:00', to: '14:59' },
  snack: { from: '15:00', to: '18:59' },
  dinner: { from: '19:00', to: '22:59' },
}

/** Stable overlap / nearest order (#1141) — breakfast → lunch → snack → dinner. */
export const MEAL_SLOT_INTERVAL_ORDER: readonly MealSlotKey[] = [
  'breakfast',
  'lunch',
  'snack',
  'dinner',
] as const

function mealSlotPresetIndex(slot: MealSlotKey): number {
  return slot === 'breakfast' ? 0 : slot === 'lunch' ? 1 : slot === 'dinner' ? 2 : 3
}

function intervalContainsMinutes(
  interval: MealSlotInterval,
  minutes: number,
): boolean {
  const from = timeToMinutes(interval.from)
  const to = timeToMinutes(interval.to)
  if (!(to >= from)) return false // overnight not supported in v1
  return minutes >= from && minutes <= to
}

function distanceToIntervalMinutes(
  interval: MealSlotInterval,
  minutes: number,
): number | null {
  const from = timeToMinutes(interval.from)
  const to = timeToMinutes(interval.to)
  if (!(to >= from)) return null
  if (minutes < from) return from - minutes
  if (minutes > to) return minutes - to
  return 0
}

/**
 * #1141 — which slot owns `time` under configured intervals.
 * Contained match wins (first in `MEAL_SLOT_INTERVAL_ORDER` on overlap).
 * Gaps use the nearest interval; classic night hours with no match stay
 * night-food.
 */
export function suggestedMealSlotForTime(
  time: string,
  intervals: MealSlotIntervals = BUILTIN_MEAL_SLOT_INTERVALS,
): MealSlotKey | 'nightFood' {
  const minutes = timeToMinutes(time)
  for (const slot of MEAL_SLOT_INTERVAL_ORDER) {
    if (intervalContainsMinutes(intervals[slot], minutes)) return slot
  }
  const hour = Math.floor(minutes / 60)
  if (hour < 5 || hour >= 23) return 'nightFood'

  let best: { slot: MealSlotKey; distance: number } | null = null
  for (const slot of MEAL_SLOT_INTERVAL_ORDER) {
    const distance = distanceToIntervalMinutes(intervals[slot], minutes)
    if (distance == null) continue
    if (!best || distance < best.distance) {
      best = { slot, distance }
    }
  }
  return best?.slot ?? 'nightFood'
}

/**
 * #1093 / #1141 — new-meal suggestions use the device's local clock against
 * Settings meal intervals (builtin bands when unset).
 */
export function suggestedMealLabelForTime(
  t: Dictionary,
  time: string,
  intervals: MealSlotIntervals = BUILTIN_MEAL_SLOT_INTERVALS,
): string {
  const slot = suggestedMealSlotForTime(time, intervals)
  if (slot === 'nightFood') return t.dailyEntry.nightFoodCardTitle
  return (
    t.dailyEntry.defaultMealNamePresets[mealSlotPresetIndex(slot)] ??
    t.dailyEntry.nightFoodCardTitle
  )
}

/**
 * #1144 — slot for calorie banners / Day title when the stored name is a
 * builtin preset. Timed meals whose name still matches the **builtin**
 * time-band suggestion (looks auto-suggested for that clock) re-resolve
 * against current Settings intervals — so an 11:31 meal saved as Lunch
 * becomes Breakfast when breakfast runs through 12:59. An explicit
 * Lunch at 09:00 (builtins would have said Breakfast) keeps Lunch.
 * Custom names, untimed meals, and night-food clocks keep the label slot.
 */
export function resolvedMealSlotKey(
  label: string | number | undefined,
  timeEaten: string | undefined,
  intervals: MealSlotIntervals = BUILTIN_MEAL_SLOT_INTERVALS,
): MealSlotKey | undefined {
  const fromLabel = mealSlotKeyForLabel(label)
  if (fromLabel == null) return undefined
  if (!timeEaten) return fromLabel
  const underBuiltins = suggestedMealSlotForTime(
    timeEaten,
    BUILTIN_MEAL_SLOT_INTERVALS,
  )
  if (underBuiltins !== 'nightFood' && fromLabel !== underBuiltins) {
    return fromLabel
  }
  const underCurrent = suggestedMealSlotForTime(timeEaten, intervals)
  if (underCurrent === 'nightFood') return fromLabel
  return underCurrent
}

/**
 * #1144 — Day / History title for a meal. Timed builtin labels that look
 * auto-suggested under default bands follow current intervals; otherwise
 * same as `effectiveMealLabel`.
 */
export function displayMealLabel(
  t: Dictionary,
  position: number,
  label: string | number | undefined,
  timeEaten: string | undefined,
  intervals: MealSlotIntervals = BUILTIN_MEAL_SLOT_INTERVALS,
): string {
  const fromLabel = mealSlotKeyForLabel(label)
  if (fromLabel == null || !timeEaten) {
    return effectiveMealLabel(t, position, label)
  }
  const slot = resolvedMealSlotKey(label, timeEaten, intervals)
  if (slot == null || slot === fromLabel) {
    return effectiveMealLabel(t, position, label)
  }
  return (
    t.dailyEntry.defaultMealNamePresets[mealSlotPresetIndex(slot)] ??
    effectiveMealLabel(t, position, label)
  )
}

/**
 * The positional default for a meal group's name (#141) — Breakfast/Lunch/
 * Dinner/Snack for the first 4 meals of a day (the same translated names
 * `dailyEntry.defaultMealNamePresets` already offers as quick-pick presets
 * in Settings), falling back to the original positional "Meal N" from the
 * 5th meal onward, where a default name stops being a safe assumption.
 */
export function defaultMealLabel(t: Dictionary, position: number): string {
  return (
    t.dailyEntry.defaultMealNamePresets[position - 1] ??
    t.dailyEntry.mealLabel(position)
  )
}

/**
 * Historical rows (and some JSON backups) stored meal-slot ids as numbers
 * (#579). Domain callers type `label?: string`, but IndexedDB may still
 * hold a number until the next import/rewrite — coerce before `.trim()`
 * so Dashboard correlation readers (#580/#587) do not crash.
 */
function coerceMealLabel(
  label: string | number | undefined | null,
): string | undefined {
  if (label == null) return undefined
  return typeof label === 'string' ? label : String(label)
}

/** A meal group's actual effective display name — its custom label (#110)
 * when one was set, else the positional default above. Empty string is
 * treated like unset so a cleared-then-saved name still re-translates (#141). */
export function effectiveMealLabel(
  t: Dictionary,
  position: number,
  label: string | number | undefined,
): string {
  const text = coerceMealLabel(label)
  if (text == null || text.trim() === '') return defaultMealLabel(t, position)
  return text
}

/**
 * #997 / #1000 — name used in "Repeat yesterday's …?". The action
 * copies yesterday's same-position foods (#190) and names this meal's
 * title, not yesterday's free-text (#843). A cleared field stays blank
 * in the input (#568) but the confirm must not render empty quotes; use
 * the positional type (Завтрак / Breakfast / …) an unlabeled meal already
 * displays as.
 */
export function repeatMealDisplayLabel(
  t: Dictionary,
  mealLabel: string,
  mealPosition?: number,
): string {
  const position = mealPosition != null && mealPosition > 0 ? mealPosition : 1
  return effectiveMealLabel(t, position, mealLabel)
}

/**
 * Value for the Add/Edit meal name field (#568) — unlike
 * `effectiveMealLabel`, an explicit empty string stays empty so clearing
 * the field does not reseed the positional default mid-typing.
 */
export function editableMealLabel(
  t: Dictionary,
  position: number,
  label: string | number | undefined,
): string {
  const text = coerceMealLabel(label)
  return text !== undefined ? text : defaultMealLabel(t, position)
}

/**
 * #817 — leftover English built-in templates (Breakfast/Lunch/Dinner/Snack)
 * become the active locale's names. Custom names are unchanged. If the
 * translated name is already in the list, the English leftover is dropped
 * instead of duplicating. English locale is a no-op so this is not a
 * rewrite on every language switch (#110 / #142).
 */
export function localizeLeftoverEnglishMealPresets(
  presets: readonly string[],
  locale: Locale,
): string[] {
  if (locale === 'en') return [...presets]
  const englishNames = getDictionary('en').dailyEntry.defaultMealNamePresets
  const localeNames = getDictionary(locale).dailyEntry.defaultMealNamePresets
  const byEnglish = new Map(
    englishNames.map((name, index) => [name, localeNames[index] ?? name]),
  )
  const result: string[] = []
  const seen = new Set<string>()
  for (const preset of presets) {
    const next = byEnglish.get(preset) ?? preset
    if (seen.has(next)) continue
    seen.add(next)
    result.push(next)
  }
  return result
}

function localeForDictionary(t: Dictionary): Locale {
  for (const locale of ALL_LOCALES) {
    if (getDictionary(locale) === t) return locale
  }
  return 'en'
}

/**
 * #1075 — Settings and every meal-name picker share one stored sequence.
 * Leftover English built-ins are rewritten in place for the active locale
 * (#817/#567) so a language switch does not leave "Breakfast" beside
 * «Завтрак», and built-in names stay where the user put them. An empty
 * list still offers the four locale defaults, because nothing is stored
 * to order yet (#563).
 */
export function mealLabelSuggestionsForLocale(
  t: Dictionary,
  presets: readonly string[],
): string[] {
  if (presets.length === 0) return [...t.dailyEntry.defaultMealNamePresets]
  return localizeLeftoverEnglishMealPresets(presets, localeForDictionary(t))
}

/**
 * #843 — add-meal may reuse yesterday's same-position title only when that
 * name is a built-in / Settings template (the same names the flyout
 * offers). Free-text custom names stay off the default so they are not
 * invented at log time; add the name in Settings first, then pick it.
 *
 * #844 — new-meal title seeding no longer uses this for the field default
 * (`nextUnusedMealTemplate` walks unused templates instead). Kept as the
 * template-vs-free-text filter so a prior-day custom name cannot sneak
 * back in if a caller still has a yesterday label in hand.
 */
export function seedAddMealLabelFromPrevious(
  previousLabel: string | number | undefined,
  allowedTemplates: readonly string[],
): string | undefined {
  const text = coerceMealLabel(previousLabel)
  if (text == null) return undefined
  const trimmed = text.trim()
  if (!trimmed) return undefined
  return allowedTemplates.includes(trimmed) ? trimmed : undefined
}

/**
 * #844 — first template not already used today, walking
 * `allowedTemplates` (the stored Settings order, or the four locale
 * defaults when nothing is stored — #1075) from `startIndex` (the new
 * meal's 0-based position) and wrapping once.
 * Returns undefined when every template is already used so the field can
 * stay unset for a chip pick, instead of repeating a used name.
 */
export function nextUnusedMealTemplate(
  allowedTemplates: readonly string[],
  usedToday: readonly string[],
  startIndex = 0,
): string | undefined {
  if (allowedTemplates.length === 0) return undefined
  const used = new Set(
    usedToday.map((label) => label.trim()).filter((label) => label !== ''),
  )
  const len = allowedTemplates.length
  for (let i = 0; i < len; i++) {
    const candidate = allowedTemplates[(startIndex + i) % len]
    if (!used.has(candidate)) return candidate
  }
  return undefined
}

export type MealSlotDefaultTimes = Record<MealSlotKey, string>

/**
 * #580 built-in clocks — used until the user sets remembered prefs (#588)
 * on import or in Settings. Kept as the pure-function default so domain
 * callers without store access stay deterministic in tests.
 */
export const BUILTIN_MEAL_SLOT_DEFAULT_TIMES: MealSlotDefaultTimes = {
  breakfast: '08:00',
  lunch: '13:00',
  dinner: '19:00',
  snack: '16:00',
}

/**
 * Lowercased meal-slot labels → slot key. Includes RU presets and MFP's
 * plural "Snacks" (#580).
 */
const MEAL_LABEL_TO_SLOT: Record<string, MealSlotKey> = {
  breakfast: 'breakfast',
  lunch: 'lunch',
  dinner: 'dinner',
  snack: 'snack',
  snacks: 'snack',
  завтрак: 'breakfast',
  обед: 'lunch',
  ужин: 'dinner',
  перекус: 'snack',
}

export function mealSlotKeyForLabel(
  label: string | number | undefined,
): MealSlotKey | undefined {
  const text = coerceMealLabel(label)
  if (text == null || text.trim() === '') return undefined
  return MEAL_LABEL_TO_SLOT[text.trim().toLowerCase()]
}

/**
 * #580/#588 — a chosen import clock for a known meal-slot label. Pass
 * remembered prefs from `useMealSlotDefaultTimesStore`; omit to use the
 * built-in clocks. #926: never use this as an implicit display time.
 */
export function defaultTimeEatenForMealLabel(
  label: string | number | undefined,
  slotTimes: MealSlotDefaultTimes = BUILTIN_MEAL_SLOT_DEFAULT_TIMES,
): string | undefined {
  const slot = mealSlotKeyForLabel(label)
  return slot ? slotTimes[slot] : undefined
}

/** Only a recorded time is an actual meal time (#926). Slot defaults remain
 * available for explicit import decisions, never for display or analysis. */
export function effectiveTimeEaten(
  meal: {
    timeEaten?: string
    label?: string | number
  },
  _slotTimes: MealSlotDefaultTimes = BUILTIN_MEAL_SLOT_DEFAULT_TIMES,
): string | undefined {
  void _slotTimes // Preserve existing call sites while ignoring slot defaults.
  return meal.timeEaten || undefined
}

/**
 * #597/#926 — Day meal cards: earliest recorded clock first; meals with no
 * resolvable time stay at the end (stable among ties). A meal at 01:00 on
 * the same day as 14:09 sorts last: clocks before 06:00 are the late-night
 * tail of that entry (#984). An 08:27 breakfast stays before 11:00.
 */
export function sortCalorieEntriesByLoggedTime<
  T extends { timeEaten?: string; label?: string | number },
>(
  entries: readonly T[],
  slotTimes: MealSlotDefaultTimes = BUILTIN_MEAL_SLOT_DEFAULT_TIMES,
): T[] {
  return entries
    .map((entry, index) => ({
      entry,
      index,
      time: effectiveTimeEaten(entry, slotTimes),
    }))
    .sort((a, b) => {
      if (a.time == null && b.time == null) return a.index - b.index
      if (a.time == null) return 1
      if (b.time == null) return -1
      const aMinutes = adjustForDayStart(timeToMinutes(a.time))
      const bMinutes = adjustForDayStart(timeToMinutes(b.time))
      return aMinutes !== bMinutes ? aMinutes - bMinutes : a.index - b.index
    })
    .map(({ entry }) => entry)
}
