import { describe, expect, it } from 'vitest'
import { getDictionary } from '@/i18n'
import {
  BUILTIN_MEAL_SLOT_INTERVALS,
  defaultTimeEatenForMealLabel,
  displayMealLabel,
  editableMealLabel,
  effectiveMealLabel,
  repeatMealDisplayLabel,
  effectiveTimeEaten,
  localizeLeftoverEnglishMealPresets,
  mealLabelSuggestionsForLocale,
  nextUnusedMealTemplate,
  resolvedMealSlotKey,
  seedAddMealLabelFromPrevious,
  sortCalorieEntriesByLoggedTime,
  suggestedMealLabelForTime,
  type MealSlotIntervals,
} from './mealLabel'

describe('mealLabel helpers', () => {
  const en = getDictionary('en')
  const ru = getDictionary('ru')

  it.each([
    ['00:00', 'Night food', 'Ночная еда'],
    ['04:59', 'Night food', 'Ночная еда'],
    ['05:00', 'Breakfast', 'Завтрак'],
    ['10:59', 'Breakfast', 'Завтрак'],
    ['11:00', 'Lunch', 'Обед'],
    ['14:59', 'Lunch', 'Обед'],
    ['15:00', 'Snack', 'Перекус'],
    ['18:59', 'Snack', 'Перекус'],
    ['19:00', 'Dinner', 'Ужин'],
    ['21:37', 'Dinner', 'Ужин'],
    ['22:59', 'Dinner', 'Ужин'],
    ['23:00', 'Night food', 'Ночная еда'],
    ['23:59', 'Night food', 'Ночная еда'],
  ])('suggests a meal name at %s in both languages (#1093/#1141 builtins)', (time, english, russian) => {
    expect(suggestedMealLabelForTime(en, time)).toBe(english)
    expect(suggestedMealLabelForTime(ru, time)).toBe(russian)
  })

  it('suggests from Settings intervals instead of hard-coded bands (#1141)', () => {
    const intervals: MealSlotIntervals = {
      ...BUILTIN_MEAL_SLOT_INTERVALS,
      breakfast: { from: '12:00', to: '14:59' },
      lunch: { from: '15:00', to: '17:59' },
      snack: { from: '18:00', to: '20:59' },
      dinner: { from: '21:00', to: '22:59' },
    }
    expect(suggestedMealLabelForTime(en, '15:24', intervals)).toBe('Lunch')
    expect(suggestedMealLabelForTime(ru, '15:24', intervals)).toBe('Обед')
    expect(suggestedMealLabelForTime(en, '12:30', intervals)).toBe('Breakfast')
    expect(suggestedMealLabelForTime(en, '18:30', intervals)).toBe('Snack')
  })

  it('retitles timed builtin labels when Settings intervals move (#1144)', () => {
    const intervals: MealSlotIntervals = {
      ...BUILTIN_MEAL_SLOT_INTERVALS,
      breakfast: { from: '05:00', to: '12:59' },
      lunch: { from: '13:00', to: '15:59' },
      snack: { from: '16:00', to: '19:59' },
      dinner: { from: '20:00', to: '22:59' },
    }
    expect(resolvedMealSlotKey('Lunch', '11:31', intervals)).toBe('breakfast')
    expect(resolvedMealSlotKey('Обед', '11:31', intervals)).toBe('breakfast')
    expect(displayMealLabel(en, 2, 'Lunch', '11:31', intervals)).toBe(
      'Breakfast',
    )
    expect(displayMealLabel(ru, 2, 'Обед', '11:31', intervals)).toBe('Завтрак')
    expect(displayMealLabel(en, 2, 'Brunch', '11:31', intervals)).toBe('Brunch')
    expect(displayMealLabel(en, 2, 'Lunch', undefined, intervals)).toBe('Lunch')
    // Explicit Lunch at breakfast o'clock (builtins would say Breakfast) sticks.
    expect(resolvedMealSlotKey('Lunch', '09:00', intervals)).toBe('lunch')
    expect(displayMealLabel(en, 2, 'Lunch', '09:00', intervals)).toBe('Lunch')
    // Breakfast kept at 12:00 even though builtins call that lunch.
    expect(displayMealLabel(en, 1, 'Breakfast', '12:00', intervals)).toBe(
      'Breakfast',
    )
  })

  it('effectiveMealLabel falls back for unset or blank custom labels (#141/#568)', () => {
    expect(effectiveMealLabel(en, 1, undefined)).toBe('Breakfast')
    expect(effectiveMealLabel(en, 1, '')).toBe('Breakfast')
    expect(effectiveMealLabel(en, 1, 'Brunch')).toBe('Brunch')
  })

  it('editableMealLabel keeps an explicit empty string (#568)', () => {
    expect(editableMealLabel(en, 1, undefined)).toBe('Breakfast')
    expect(editableMealLabel(en, 1, '')).toBe('')
    expect(editableMealLabel(en, 1, 'Brunch')).toBe('Brunch')
  })

  it('repeatMealDisplayLabel uses the positional meal type when the name is blank (#997)', () => {
    expect(repeatMealDisplayLabel(en, '', 1)).toBe('Breakfast')
    expect(repeatMealDisplayLabel(en, '   ', 2)).toBe('Lunch')
    expect(repeatMealDisplayLabel(en, 'Dinner', 1)).toBe('Dinner')
    expect(repeatMealDisplayLabel(en, '', 5)).toBe('Meal 5')
    expect(repeatMealDisplayLabel(en, '', undefined)).toBe('Breakfast')
    expect(repeatMealDisplayLabel(ru, '', 4)).toBe('Перекус')
    expect(
      ru.dailyEntry.repeatMealDialogTitle(repeatMealDisplayLabel(ru, '', 1)),
    ).toBe('Повторить вчерашний завтрак?')
    expect(ru.dailyEntry.repeatMealDialogTitle('')).toBe(
      'Повторить вчерашний приём пищи?',
    )
    expect(ru.dailyEntry.repeatMealDialogTitle('  ')).toBe(
      'Повторить вчерашний приём пищи?',
    )
    expect(ru.dailyEntry.repeatMealDialogTitle('Ужин')).toBe(
      'Повторить вчерашний ужин?',
    )
    expect(en.dailyEntry.repeatMealDialogTitle('')).toBe(
      "Repeat yesterday's meal?",
    )
    expect(en.dailyEntry.repeatMealDialogTitle('Dinner')).toBe(
      "Repeat yesterday's dinner?",
    )
  })

  it('seedAddMealLabelFromPrevious keeps templates and drops free-text (#843)', () => {
    const templates = mealLabelSuggestionsForLocale(en, [
      'Breakfast',
      'Lunch',
      'Dinner',
      'Snack',
      'Night food',
    ])
    expect(seedAddMealLabelFromPrevious('Lunch', templates)).toBe('Lunch')
    expect(seedAddMealLabelFromPrevious('Night food', templates)).toBe(
      'Night food',
    )
    expect(seedAddMealLabelFromPrevious('Lunch two', templates)).toBeUndefined()
    expect(seedAddMealLabelFromPrevious('Обед два', templates)).toBeUndefined()
    expect(seedAddMealLabelFromPrevious('', templates)).toBeUndefined()
    expect(seedAddMealLabelFromPrevious(undefined, templates)).toBeUndefined()
  })

  it('nextUnusedMealTemplate skips names already used today (#844)', () => {
    const templates = mealLabelSuggestionsForLocale(en, [
      'Breakfast',
      'Lunch',
      'Dinner',
      'Snack',
      'Night food',
    ])
    expect(nextUnusedMealTemplate(templates, [], 0)).toBe('Breakfast')
    expect(nextUnusedMealTemplate(templates, ['Breakfast'], 1)).toBe('Lunch')
    expect(nextUnusedMealTemplate(templates, ['Lunch'], 1)).toBe('Dinner')
    expect(nextUnusedMealTemplate(templates, ['Lunch', 'Dinner'], 2)).toBe(
      'Snack',
    )
    expect(
      nextUnusedMealTemplate(
        templates,
        ['Breakfast', 'Lunch', 'Dinner', 'Snack'],
        4,
      ),
    ).toBe('Night food')
    expect(
      nextUnusedMealTemplate(
        templates,
        ['Breakfast', 'Lunch', 'Dinner', 'Snack', 'Night food'],
        5,
      ),
    ).toBeUndefined()
    expect(
      nextUnusedMealTemplate(
        templates,
        ['Lunch', 'Dinner', 'Snack', 'Night food'],
        4,
      ),
    ).toBe('Breakfast')

    const ruTemplates = mealLabelSuggestionsForLocale(ru, [])
    expect(nextUnusedMealTemplate(ruTemplates, ['Обед'], 1)).toBe('Ужин')
    expect(
      nextUnusedMealTemplate(
        mealLabelSuggestionsForLocale(en, ['Night food', 'Breakfast', 'Lunch']),
        [],
        0,
      ),
    ).toBe('Night food')
  })

  it('mealLabelSuggestionsForLocale keeps the stored order (#1075)', () => {
    expect(
      mealLabelSuggestionsForLocale(ru, [
        'Ночная еда',
        'Перекус',
        'Завтрак',
        'Обед',
        'Ужин',
      ]),
    ).toEqual(['Ночная еда', 'Перекус', 'Завтрак', 'Обед', 'Ужин'])

    expect(
      mealLabelSuggestionsForLocale(en, ['Snack', 'Breakfast', 'Brunch']),
    ).toEqual(['Snack', 'Breakfast', 'Brunch'])

    expect(mealLabelSuggestionsForLocale(en, [])).toEqual([
      'Breakfast',
      'Lunch',
      'Dinner',
      'Snack',
    ])
    expect(mealLabelSuggestionsForLocale(ru, [])).toEqual([
      'Завтрак',
      'Обед',
      'Ужин',
      'Перекус',
    ])
  })

  it('localizes leftover English built-ins in place (#567/#817/#1075)', () => {
    expect(
      mealLabelSuggestionsForLocale(ru, [
        'Breakfast',
        'Завтрак',
        'Перекус',
        'Brunch',
      ]),
    ).toEqual(['Завтрак', 'Перекус', 'Brunch'])

    expect(
      mealLabelSuggestionsForLocale(en, ['Завтрак', 'Snack', 'Brunch']),
    ).toEqual(['Завтрак', 'Snack', 'Brunch'])
  })

  it('localizeLeftoverEnglishMealPresets rewrites English built-ins only (#817)', () => {
    expect(
      localizeLeftoverEnglishMealPresets(
        ['Breakfast', 'Lunch', 'Snack', 'Dinner', 'Ночная еда'],
        'ru',
      ),
    ).toEqual(['Завтрак', 'Обед', 'Перекус', 'Ужин', 'Ночная еда'])

    expect(
      localizeLeftoverEnglishMealPresets(['Breakfast', 'Завтрак', 'Brunch'], 'ru'),
    ).toEqual(['Завтрак', 'Brunch'])

    expect(
      localizeLeftoverEnglishMealPresets(['Breakfast', 'Brunch'], 'en'),
    ).toEqual(['Breakfast', 'Brunch'])
  })

  it('defaultTimeEatenForMealLabel maps known slots including MFP Snacks (#580)', () => {
    expect(defaultTimeEatenForMealLabel('Breakfast')).toBe('08:00')
    expect(defaultTimeEatenForMealLabel('Lunch')).toBe('13:00')
    expect(defaultTimeEatenForMealLabel('Dinner')).toBe('19:00')
    expect(defaultTimeEatenForMealLabel('Snack')).toBe('16:00')
    expect(defaultTimeEatenForMealLabel('Snacks')).toBe('16:00')
    expect(defaultTimeEatenForMealLabel('Завтрак')).toBe('08:00')
    expect(defaultTimeEatenForMealLabel('Brunch')).toBeUndefined()
    expect(defaultTimeEatenForMealLabel(undefined)).toBeUndefined()
  })

  it('defaultTimeEatenForMealLabel uses remembered slot prefs when passed (#588)', () => {
    const prefs = {
      breakfast: '12:00',
      lunch: '15:00',
      dinner: '21:00',
      snack: '18:00',
    }
    expect(defaultTimeEatenForMealLabel('Breakfast', prefs)).toBe('12:00')
    expect(defaultTimeEatenForMealLabel('Snacks', prefs)).toBe('18:00')
    expect(defaultTimeEatenForMealLabel('Ужин', prefs)).toBe('21:00')
  })

  it('effectiveTimeEaten reports only a recorded time, never a slot default (#926)', () => {
    expect(effectiveTimeEaten({ label: 'Breakfast', timeEaten: '07:15' })).toBe(
      '07:15',
    )
    expect(effectiveTimeEaten({ label: 'Breakfast' })).toBeUndefined()
    expect(
      effectiveTimeEaten(
        { label: 'Breakfast' },
        {
          breakfast: '12:00',
          lunch: '15:00',
          dinner: '21:00',
          snack: '18:00',
        },
      ),
    ).toBeUndefined()
  })

  it('coerces numeric meal labels instead of throwing (#579/#587)', () => {
    // Historical IndexedDB / backup rows used numbers as meal-slot ids;
    // #580's slot-default path must not call `.trim()` on a non-string.
    expect(effectiveMealLabel(en, 1, 503)).toBe('503')
    expect(editableMealLabel(en, 1, 503)).toBe('503')
    expect(defaultTimeEatenForMealLabel(503)).toBeUndefined()
    expect(effectiveTimeEaten({ label: 503 })).toBeUndefined()
    expect(effectiveTimeEaten({ label: 503, timeEaten: '21:30' })).toBe('21:30')
  })

  it('sortCalorieEntriesByLoggedTime is earliest-first; untimed last (#597)', () => {
    const sorted = sortCalorieEntriesByLoggedTime([
      { id: 'd', label: 'Dinner', timeEaten: '21:00' },
      { id: 'l', label: 'Lunch', timeEaten: '15:00' },
      { id: 'b', label: 'Breakfast', timeEaten: '12:00' },
      { id: 'x', label: 'Brunch' },
    ])
    expect(sorted.map((m) => m.id)).toEqual(['b', 'l', 'd', 'x'])
  })

  it('keeps untimed meals in their entered order instead of assigning slot times (#926)', () => {
    const sorted = sortCalorieEntriesByLoggedTime([
      { id: 'd', label: 'Dinner' },
      { id: 'b', label: 'Breakfast' },
      { id: 'l', label: 'Lunch' },
    ])
    expect(sorted.map((m) => m.id)).toEqual(['d', 'b', 'l'])
  })

  it('sorts a past-midnight meal after the evening it followed (#984)', () => {
    const meals = [
      { id: 'night', label: 'Night snack', timeEaten: '01:00' },
      { id: 'lunch', label: 'Lunch', timeEaten: '14:09' },
      { id: 'lunch2', label: 'Lunch two', timeEaten: '15:23' },
    ]
    const sorted = sortCalorieEntriesByLoggedTime(meals)
    expect(sorted.map((m) => m.id)).toEqual(['lunch', 'lunch2', 'night'])
  })

  it('keeps 08:27 before 11:00 (#755)', () => {
    const meals = [
      { id: 'later', label: 'Lunch two', timeEaten: '11:00' },
      { id: 'earlier', label: 'Lunch', timeEaten: '08:27' },
    ]
    const sorted = sortCalorieEntriesByLoggedTime(meals)
    expect(sorted.map((m) => m.id)).toEqual(['earlier', 'later'])
  })
})
