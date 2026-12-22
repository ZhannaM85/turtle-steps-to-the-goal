import { describe, expect, it } from 'vitest'
import type { DailyEntry } from '@/domain/dailyEntry'
import type { Goal } from '@/domain/goal'
import { getDictionary } from '@/i18n'
import type { AnalysisExportTrackingGate } from './dailyLogExport'
import { buildDailyLogCsv, buildNextMorningWeightByDate } from './exportCsv'

const t = getDictionary('en')

const DAILY_HEADER =
  'Date,Weight (kg),Calories (kcal),Calorie target (kcal),Protein (g),Protein target (g),Fat (g),Fat target (g),Carbs (g),Carb target (g),' +
  'Sleep (h),Deep sleep (h),Steps,Waist (cm),Hip (cm),Body fat (%),' +
  'Mood,Morning note,Evening note,On period,Constipation,Alcohol,Ate late tonight,I remember how I ate,Night food reason,Was it easy?,What helped?,Water (ml),' +
  'Muscle (kg),Visceral fat,Body water (%),Bone (kg),Fiber (g),' +
  'Sodium (mg),Potassium (mg),Magnesium (mg)'

/** One-day export dates note / night-food headers (#900 / #901 / #903). */
const DAILY_HEADER_ONE_DAY =
  'Date,Weight (kg),Calories (kcal),Calorie target (kcal),Protein (g),Protein target (g),Fat (g),Fat target (g),Carbs (g),Carb target (g),' +
  'Sleep (h),Deep sleep (h),Steps,Waist (cm),Hip (cm),Body fat (%),' +
  'Mood,Morning note 2026-03-01,Evening note 2026-03-01,On period,Constipation,Alcohol,Night food 2026-03-01 → 2026-03-02,I remember how I ate,Night food reason,Was it easy?,What helped?,Water (ml),' +
  'Muscle (kg),Visceral fat,Body water (%),Bone (kg),Fiber (g),' +
  'Sodium (mg),Potassium (mg),Magnesium (mg)'

const MEALS_HEADER =
  'Date,Meal,Item,Brand,Calories (kcal),Protein (g),Fat (g),Carbs (g),' +
  'Fiber (g),Sodium (mg),Potassium (mg),Magnesium (mg),LDL impact,LDL reason,Grams,Time,' +
  'Reaction,Meal reaction,Why eating,Item note,Note'

const WATER_HEADER = 'Date,Amount (ml),Time'

function makeEntry(overrides: Partial<DailyEntry> = {}): DailyEntry {
  const now = '2026-03-01T00:00:00.000Z'
  return {
    id: 'entry-1',
    date: '2026-03-01',
    weightKg: 80,
    createdAt: now,
    updatedAt: now,
    ...overrides,
  }
}

function dailyTable(csv: string): string {
  return csv.split('\r\n\r\n')[0] ?? csv
}

const ALL_TRACKED: AnalysisExportTrackingGate = {
  sleep: true,
  steps: true,
  bodyMeasurements: true,
  note: true,
  morningNote: true,
  mood: true,
  bodyComposition: true,
  nightEating: true,
  fiber: true,
  cycle: true,
  digestion: true,
  alcohol: true,
  water: true,
  sodium: true,
  potassium: true,
  magnesium: true,
  eatingReason: true,
  ldlImpact: true,
}

describe('buildDailyLogCsv', () => {
  it('writes the Daily Log header and a Meals header when there are no entries', () => {
    const csv = buildDailyLogCsv([], t)

    expect(csv).toBe(
      `${DAILY_HEADER}\r\n\r\n${MEALS_HEADER}\r\n\r\n${WATER_HEADER}`,
    )
  })

  it('renames the day note column to Evening note and dates one-day exports (#901)', () => {
    const emptyHeader = dailyTable(buildDailyLogCsv([], t)).split('\r\n')[0]!
    expect(emptyHeader.split(',')).toContain('Evening note')
    expect(emptyHeader.split(',')).not.toContain('Note')

    const oneDay = buildDailyLogCsv([makeEntry()], t)
    const header = dailyTable(oneDay).split('\r\n')[0]!
    expect(header).toBe(DAILY_HEADER_ONE_DAY)
    expect(header.split(',')).toContain('Evening note 2026-03-01')

    const ru = buildDailyLogCsv([makeEntry()], getDictionary('ru'))
    expect(dailyTable(ru).split('\r\n')[0]!.split(',')).toContain(
      'Вечерняя заметка 2026-03-01',
    )
  })

  it('dates the Morning note column on one-day exports (#900)', () => {
    const emptyHeader = dailyTable(buildDailyLogCsv([], t)).split('\r\n')[0]!
    expect(emptyHeader.split(',')).toContain('Morning note')

    const header = dailyTable(buildDailyLogCsv([makeEntry()], t)).split(
      '\r\n',
    )[0]!
    expect(header.split(',')).toContain('Morning note 2026-03-01')

    const ru = dailyTable(
      buildDailyLogCsv([makeEntry()], getDictionary('ru')),
    ).split('\r\n')[0]!
    expect(ru.split(',')).toContain('Утренняя заметка 2026-03-01')
  })

  it('writes one row per entry with totals computed across meals', () => {
    const entry = makeEntry({
      weightKg: 79.5,
      sleepHours: 7,
      deepSleepHours: 1.5,
      steps: 8000,
      waistCm: 80,
      hipCm: 95,
      bodyFatPercent: 22,
      note: 'Felt good',
      emotion: 'happy',
      onPeriod: true,
      calorieEntries: [
        {
          id: 'meal-1',
          items: [
            { id: 'item-1', amountKcal: 200, proteinG: 10, fatG: 5 },
            { id: 'item-2', amountKcal: 100, carbsG: 20 },
          ],
          createdAt: '2026-03-01T00:00:00.000Z',
        },
      ],
    })
    const csv = buildDailyLogCsv([entry], t)
    const [, row] = dailyTable(csv).split('\r\n')

    // #394 — nightEating is blank here (not false): the one logged meal has
    // no timeEaten, so hadNightEating() has no signal to derive from.
    // #902 — Constipation is explicit false when unset (matches Day «Нет»).
    expect(row).toBe(
      '2026-03-01,79.5,300,,10,,5,,20,,7h 0m,1h 30m,8000,80,95,22,Happy,,Felt good,true,false,,,,,,,,,,,,,,,',
    )
  })

  it('exports constipation as true/false, defaulting unset to false (#902)', () => {
    const unset = makeEntry({ date: '2026-03-01' })
    const no = makeEntry({ date: '2026-03-02', hadConstipation: false })
    const yes = makeEntry({ date: '2026-03-03', hadConstipation: true })
    const csv = buildDailyLogCsv([unset, no, yes], t)
    const [header, ...rows] = dailyTable(csv).split('\r\n')
    const index = header.split(',').indexOf('Constipation')

    expect(rows[0]!.split(',')[index]).toBe('false')
    expect(rows[1]!.split(',')[index]).toBe('false')
    expect(rows[2]!.split(',')[index]).toBe('true')
  })

  it('exports the effective night-eating value, derived from a late meal with no override (#383)', () => {
    const entry = makeEntry({
      calorieEntries: [
        {
          id: 'meal-1',
          items: [{ id: 'item-1', amountKcal: 400 }],
          timeEaten: '23:00',
          createdAt: '2026-03-01T00:00:00.000Z',
        },
      ],
    })
    const csv = buildDailyLogCsv([entry], t)
    const [header, row] = dailyTable(csv).split('\r\n')
    const nightEatingIndex = header
      .split(',')
      .indexOf('Night food 2026-03-01 → 2026-03-02')

    expect(row.split(',')[nightEatingIndex]).toBe('true')
  })

  it('labels night food with the overnight date span on one-day exports (#903)', () => {
    const emptyHeader = dailyTable(buildDailyLogCsv([], t)).split('\r\n')[0]!
    expect(emptyHeader.split(',')).toContain('Ate late tonight')

    const oneDay = dailyTable(buildDailyLogCsv([makeEntry()], t)).split(
      '\r\n',
    )[0]!
    expect(oneDay.split(',')).toContain('Night food 2026-03-01 → 2026-03-02')

    const ru = dailyTable(
      buildDailyLogCsv([makeEntry()], getDictionary('ru'), 'female'),
    ).split('\r\n')[0]!
    expect(ru.split(',')).toContain('Ночная еда с 1 на 2')
  })

  it('exports night food remember and reason columns (#818)', () => {
    const entry = makeEntry({
      nightEatingOverride: true,
      nightEatingRemember: 'partial',
      nightEatingReason: 'could not sleep',
    })
    const csv = buildDailyLogCsv([entry], t)
    const [header, row] = dailyTable(csv).split('\r\n')
    const cells = row.split(',')
    const rememberIndex = header.split(',').indexOf('I remember how I ate')
    const reasonIndex = header.split(',').indexOf('Night food reason')

    expect(cells[rememberIndex]).toBe('Partially')
    expect(cells[reasonIndex]).toBe('could not sleep')
  })

  it('exports night food No-path easy and what-helped columns (#842)', () => {
    const entry = makeEntry({
      nightEatingOverride: false,
      nightEatingNoEasy: true,
      nightEatingNoThoughts: 'old thoughts',
      nightEatingNoWhatHelped: 'tea helped',
    })
    const csv = buildDailyLogCsv([entry], t)
    const [header, row] = dailyTable(csv).split('\r\n')
    const cells = row.split(',')
    const easyIndex = header.split(',').indexOf('Was it easy?')
    const whatHelpedIndex = header.split(',').indexOf('What helped?')

    expect(header.split(',').indexOf('Night food thoughts')).toBe(-1)
    expect(cells[easyIndex]).toBe('Yes')
    expect(cells[whatHelpedIndex]).toBe('tea helped')
    expect(row).not.toContain('old thoughts')

    const ruCsv = buildDailyLogCsv([entry], getDictionary('ru'))
    const [ruHeader] = dailyTable(ruCsv).split('\r\n')
    expect(ruHeader).toContain('Что помогло?')
    expect(ruHeader).not.toContain('Мысли о ночной еде')
  })

  it('quotes fields containing a comma and escapes embedded quotes', () => {
    const entry = makeEntry({ note: 'Salad, with "extra" dressing' })
    const csv = buildDailyLogCsv([entry], t)
    const [, row] = dailyTable(csv).split('\r\n')

    expect(row).toContain('"Salad, with ""extra"" dressing"')
  })

  it('uses the gender-correct night-eating column header when sex is given (#414)', () => {
    const ru = getDictionary('ru')
    const csv = buildDailyLogCsv([], ru, 'female')
    const [header] = dailyTable(csv).split('\r\n')

    expect(header).toContain('Ела поздно вечером')
    expect(header).not.toContain('Ел(а)')
  })

  it('sorts entries by date ascending, regardless of input order', () => {
    const entries = [
      makeEntry({ id: 'e2', date: '2026-03-02', weightKg: 79 }),
      makeEntry({ id: 'e1', date: '2026-03-01', weightKg: 80 }),
    ]
    const csv = buildDailyLogCsv(entries, t)
    const [, row1, row2] = dailyTable(csv).split('\r\n')

    expect(row1.startsWith('2026-03-01,80')).toBe(true)
    expect(row2.startsWith('2026-03-02,79')).toBe(true)
  })

  it('appends a Meals table with fiber, electrolytes, meal reaction, and item note (#743)', () => {
    const entry = makeEntry({
      calorieEntries: [
        {
          id: 'meal-1',
          label: 'Breakfast',
          timeEaten: '08:00',
          note: 'Meal note',
          reaction: 'happy',
          items: [
            {
              id: 'item-1',
              name: 'Toast',
              amountKcal: 150,
              amountG: 60,
              fiberG: 2,
              sodiumMg: 200,
              emotion: 'thumbsUp',
              noteText: 'Crispy',
            },
          ],
          createdAt: '2026-03-01T00:00:00.000Z',
        },
      ],
    })
    const csv = buildDailyLogCsv([entry], t)
    const [, meals] = csv.split('\r\n\r\n')
    const [header, row] = meals.split('\r\n')

    expect(header).toBe(MEALS_HEADER)
    expect(row).toBe(
      '2026-03-01,Breakfast,Toast,,150,,,,2,200,,,Unknown,,60,08:00,Thumbs up,Happy,,Crispy,Meal note',
    )
  })

  it('adds one Daily Log column per custom metric (#743)', () => {
    const csv = buildDailyLogCsv([makeEntry()], t, undefined, {
      customMetrics: [
        {
          id: 'm-acne',
          name: 'Acne',
          inputKind: 'scale5',
          createdAt: '2026-01-01T00:00:00.000Z',
        },
        {
          id: 'm-reps',
          name: 'Reps',
          inputKind: 'number',
          unit: 'reps',
          createdAt: '2026-01-01T00:00:00.000Z',
        },
      ],
      customMetricEntries: [
        {
          id: 'e-acne',
          metricId: 'm-acne',
          date: '2026-03-01',
          value: 3,
          updatedAt: '2026-03-01T00:00:00.000Z',
        },
      ],
    })
    const [header, row] = dailyTable(csv).split('\r\n')

    expect(header.endsWith(',Acne,Acne note,Reps (reps),Reps note')).toBe(
      true,
    )
    expect(row.endsWith(',3,,,')).toBe(true)
  })

  it('exports a note column next to every custom metric value (#853)', () => {
    const csv = buildDailyLogCsv([makeEntry()], t, undefined, {
      customMetrics: [
        {
          id: 'm-acne',
          name: 'Acne',
          inputKind: 'scale5',
          createdAt: '2026-01-01T00:00:00.000Z',
        },
        {
          id: 'm-sleep-quality',
          name: 'Sleep quality',
          inputKind: 'scale5',
          createdAt: '2026-01-01T00:00:00.000Z',
        },
        {
          id: 'm-reps',
          name: 'Reps',
          inputKind: 'number',
          unit: 'reps',
          createdAt: '2026-01-01T00:00:00.000Z',
        },
      ],
      customMetricEntries: [
        {
          id: 'e-acne',
          metricId: 'm-acne',
          date: '2026-03-01',
          value: 1,
          note: 'Прыщей меньше. Посмотрим.',
          updatedAt: '2026-03-01T00:00:00.000Z',
        },
        {
          id: 'e-sleep',
          metricId: 'm-sleep-quality',
          date: '2026-03-01',
          value: 4,
          note: 'Woke once then back to sleep',
          updatedAt: '2026-03-01T00:00:00.000Z',
        },
        {
          id: 'e-reps',
          metricId: 'm-reps',
          date: '2026-03-01',
          value: 12,
          updatedAt: '2026-03-01T00:00:00.000Z',
        },
      ],
    })
    const [header, row] = dailyTable(csv).split('\r\n')
    const cells = row.split(',')

    expect(
      header.endsWith(
        ',Acne,Acne note,Reps (reps),Reps note,Sleep quality,Sleep quality note',
      ),
    ).toBe(true)
    expect(cells[header.split(',').indexOf('Acne')]).toBe('1')
    expect(cells[header.split(',').indexOf('Acne note')]).toBe(
      'Прыщей меньше. Посмотрим.',
    )
    expect(cells[header.split(',').indexOf('Sleep quality')]).toBe('4')
    expect(cells[header.split(',').indexOf('Sleep quality note')]).toBe(
      'Woke once then back to sleep',
    )
    expect(cells[header.split(',').indexOf('Reps (reps)')]).toBe('12')
    expect(cells[header.split(',').indexOf('Reps note')]).toBe('')
  })

  it('omits a Daily Log column when its Settings gate is off, even if days have values (#744)', () => {
    const entry = makeEntry({ hadAlcohol: true, sleepHours: 7 })
    const csv = buildDailyLogCsv([entry], t, undefined, {
      tracking: { ...ALL_TRACKED, alcohol: false },
    })
    const [header, row] = dailyTable(csv).split('\r\n')

    expect(header).toContain('Sleep (h)')
    expect(header).not.toContain('Alcohol')
    expect(row.split(',')[header.split(',').indexOf('Sleep (h)')]).toBe(
      '7h 0m',
    )
  })

  it('writes sleep and deep sleep as hours and minutes, not decimal hours (#751)', () => {
    const entry = makeEntry({ sleepHours: 10.55, deepSleepHours: 3.43 })
    const csv = buildDailyLogCsv([entry], t)
    const [header, row] = dailyTable(csv).split('\r\n')
    const cells = row.split(',')

    expect(cells[header.split(',').indexOf('Sleep (h)')]).toBe('10h 33m')
    expect(cells[header.split(',').indexOf('Deep sleep (h)')]).toBe('3h 26m')
  })

  it('adds next-morning weight after Weight with the weigh-in date in the header (#829, #832, #899)', () => {
    const csv = buildDailyLogCsv(
      [makeEntry({ date: '2026-03-01', weightKg: 59.65 })],
      t,
      undefined,
      { nextMorningWeightByDate: { '2026-03-01': 59.95 } },
    )
    const [header, row] = dailyTable(csv).split('\r\n')
    const cells = row.split(',')

    expect(
      header.startsWith(
        'Date,Weight (kg),Weight 2026-03-02,Change by next morning (kg),',
      ),
    ).toBe(true)
    expect(cells[2]).toBe('59.95')
    expect(cells[3]).toBe('0.3')
  })

  it('adds next-morning weight per row with an undated header on a range CSV (#1152)', () => {
    const csv = buildDailyLogCsv(
      [
        makeEntry({ date: '2026-12-19', weightKg: 63.4 }),
        makeEntry({ date: '2026-12-20', weightKg: 62.95 }),
      ],
      t,
      undefined,
      { nextMorningWeightByDate: { '2026-12-19': 62.95, '2026-12-20': 62.7 } },
    )
    const [header, first, second] = dailyTable(csv).split('\r\n')

    expect(
      header.startsWith(
        'Date,Weight (kg),Next morning weight,Change by next morning (kg),',
      ),
    ).toBe(true)
    expect(first.split(',').slice(2, 4)).toEqual(['62.95', '-0.45'])
    expect(second.split(',').slice(2, 4)).toEqual(['62.7', '-0.25'])
  })

  it('looks up the next calendar day across all entries, including after the range (#1152)', () => {
    const rows = [
      makeEntry({ date: '2026-12-19', weightKg: 63.4 }),
      makeEntry({ date: '2026-12-20', weightKg: 62.95 }),
    ]
    const all = [
      ...rows,
      makeEntry({ date: '2026-12-21', weightKg: 62.7 }),
      makeEntry({ date: '2026-12-23', weightKg: 62.5 }),
    ]

    expect(buildNextMorningWeightByDate(rows, all)).toEqual({
      '2026-12-19': 62.95,
      '2026-12-20': 62.7,
    })
    expect(
      buildNextMorningWeightByDate(
        [makeEntry({ date: '2026-12-21', weightKg: 62.7 })],
        all,
      ),
    ).toEqual({})
  })

  it('leaves next-morning weight empty when the following day has no weight (#829)', () => {
    const csv = buildDailyLogCsv([makeEntry()], t, undefined, {
      nextMorningWeightByDate: {},
    })
    const [header, row] = dailyTable(csv).split('\r\n')

    expect(header).toContain('Weight 2026-03-02')
    expect(row.split(',')[2]).toBe('')
  })

  it('does not add next-morning weight without the extras map (#829)', () => {
    const csv = buildDailyLogCsv([makeEntry()], t)
    expect(dailyTable(csv)).not.toContain('Weight 2026-03-02')
    expect(dailyTable(csv)).not.toContain('Next morning weight')
  })

  it('uses a dated next-morning weight header in ru (#832, #899)', () => {
    const ru = getDictionary('ru')
    const csv = buildDailyLogCsv(
      [makeEntry({ date: '2026-03-01', weightKg: 59.65 })],
      ru,
      undefined,
      { nextMorningWeightByDate: { '2026-03-01': 59.95 } },
    )
    const [header] = dailyTable(csv).split('\r\n')
    expect(header).toContain('Вес 2026-03-02')
    expect(header).not.toContain('next_morning_weight')
    expect(header).not.toContain('Вес следующим утром')
  })

  it('uses locale sleep units in CSV (#751)', () => {
    const csv = buildDailyLogCsv(
      [makeEntry({ sleepHours: 10.55 })],
      getDictionary('ru'),
    )
    const [header, row] = dailyTable(csv).split('\r\n')

    expect(row.split(',')[header.split(',').indexOf('Сон (ч)')]).toBe(
      '10ч 33м',
    )
  })

  it('keeps a tracked column when some days are blank (#744)', () => {
    const csv = buildDailyLogCsv([makeEntry()], t, undefined, {
      tracking: ALL_TRACKED,
    })
    const [header] = dailyTable(csv).split('\r\n')

    expect(header).toContain('Sleep (h)')
    expect(header).toContain('Alcohol')
    expect(header).toContain('Water (ml)')
  })

  it('omits meal fiber and electrolyte columns when those gates are off (#744)', () => {
    const entry = makeEntry({
      calorieEntries: [
        {
          id: 'meal-1',
          label: 'Breakfast',
          items: [
            {
              id: 'item-1',
              name: 'Toast',
              amountKcal: 150,
              fiberG: 2,
              sodiumMg: 200,
            },
          ],
          createdAt: '2026-03-01T00:00:00.000Z',
        },
      ],
    })
    const csv = buildDailyLogCsv([entry], t, undefined, {
      tracking: {
        ...ALL_TRACKED,
        fiber: false,
        sodium: false,
        potassium: false,
        magnesium: false,
      },
    })
    const [, meals] = csv.split('\r\n\r\n')
    const [header, row] = meals.split('\r\n')

    expect(header).toContain('Meal')
    expect(header).toContain('Item')
    expect(header).toContain('Calories (kcal)')
    expect(header).not.toContain('Fiber (g)')
    expect(header).not.toContain('Sodium (mg)')
    expect(row).toContain('Breakfast,Toast,,150')
  })

  it('includes LDL impact and reason on meal rows, and omits them when the gate is off (#1026)', () => {
    const entry = makeEntry({
      calorieEntries: [
        {
          id: 'meal-1',
          label: 'Breakfast',
          items: [
            {
              id: 'item-1',
              name: 'Овсянка',
              amountKcal: 150,
              cholesterolImpact: 'beneficial',
              cholesterolReason: 'Клетчатка овса',
            },
          ],
          createdAt: '2026-03-01T00:00:00.000Z',
        },
      ],
    })
    const csv = buildDailyLogCsv([entry], t)
    const [, meals] = csv.split('\r\n\r\n')
    const [header, row] = meals.split('\r\n')
    const cells = row.split(',')

    expect(cells[header.split(',').indexOf('LDL impact')]).toBe('Helps')
    expect(cells[header.split(',').indexOf('LDL reason')]).toBe(
      'Клетчатка овса',
    )

    const ru = getDictionary('ru')
    const ruCsv = buildDailyLogCsv([entry], ru)
    const [, ruMeals] = ruCsv.split('\r\n\r\n')
    const [ruHeader, ruRow] = ruMeals.split('\r\n')
    expect(ruRow.split(',')[ruHeader.split(',').indexOf('ЛПНП')]).toBe(
      'Помогает',
    )
    expect(
      ruRow.split(',')[ruHeader.split(',').indexOf('Причина ЛПНП')],
    ).toBe('Клетчатка овса')

    const gated = buildDailyLogCsv([entry], t, undefined, {
      tracking: { ...ALL_TRACKED, ldlImpact: false },
    })
    const [, gatedMeals] = gated.split('\r\n\r\n')
    const [gatedHeader, gatedRow] = gatedMeals.split('\r\n')
    expect(gatedHeader).not.toContain('LDL impact')
    expect(gatedHeader).not.toContain('LDL reason')
    expect(gatedRow).not.toContain('Helps')
    expect(gatedRow).not.toContain('Клетчатка овса')
  })

  it('exports why-eating on the Meals sheet and omits the column when tracking is off (#764)', () => {
    const entry = makeEntry({
      calorieEntries: [
        {
          id: 'meal-1',
          label: 'Breakfast',
          eatingReason: 'hunger',
          items: [{ id: 'item-1', name: 'Toast', amountKcal: 150 }],
          createdAt: '2026-03-01T00:00:00.000Z',
        },
      ],
    })
    const withColumn = buildDailyLogCsv([entry], t)
    const [, mealsWith] = withColumn.split('\r\n\r\n')
    const [headerWith, rowWith] = mealsWith.split('\r\n')

    expect(headerWith).toContain('Why eating')
    expect(
      rowWith.split(',')[headerWith.split(',').indexOf('Why eating')],
    ).toBe('Hunger')

    const withoutColumn = buildDailyLogCsv([entry], t, undefined, {
      tracking: { ...ALL_TRACKED, eatingReason: false },
    })
    const [, mealsWithout] = withoutColumn.split('\r\n\r\n')
    const [headerWithout] = mealsWithout.split('\r\n')

    expect(headerWithout).not.toContain('Why eating')
  })

  it('exports a custom eating reason as the saved text (#765)', () => {
    const entry = makeEntry({
      calorieEntries: [
        {
          id: 'meal-1',
          label: 'Breakfast',
          eatingReason: 'Tired after work',
          items: [{ id: 'item-1', name: 'Toast', amountKcal: 150 }],
          createdAt: '2026-03-01T00:00:00.000Z',
        },
      ],
    })
    const csv = buildDailyLogCsv([entry], t)
    const [, meals] = csv.split('\r\n\r\n')
    const [header, row] = meals.split('\r\n')

    expect(
      row.split(',')[header.split(',').indexOf('Why eating')],
    ).toBe('Tired after work')
  })

  it('exports an edited built-in eating reason label (#766)', () => {
    const entry = makeEntry({
      calorieEntries: [
        {
          id: 'meal-1',
          label: 'Breakfast',
          eatingReason: 'hunger',
          items: [{ id: 'item-1', name: 'Toast', amountKcal: 150 }],
          createdAt: '2026-03-01T00:00:00.000Z',
        },
      ],
    })
    const csv = buildDailyLogCsv([entry], t, undefined, {
      eatingReasonLabelOverrides: { hunger: 'Stomach growl' },
    })
    const [, meals] = csv.split('\r\n\r\n')
    const [header, row] = meals.split('\r\n')

    expect(
      row.split(',')[header.split(',').indexOf('Why eating')],
    ).toBe('Stomach growl')
  })

  it('exports several why-eating reasons as one quoted cell (#774)', () => {
    const entry = makeEntry({
      calorieEntries: [
        {
          id: 'meal-1',
          label: 'Breakfast',
          eatingReason: 'hunger',
          eatingReasons: ['hunger', 'lonely'],
          items: [{ id: 'item-1', name: 'Toast', amountKcal: 150 }],
          createdAt: '2026-03-01T00:00:00.000Z',
        },
      ],
    })
    const csv = buildDailyLogCsv([entry], t)
    const [, meals] = csv.split('\r\n\r\n')
    const row = meals.split('\r\n')[1]

    expect(row).toContain('"Hunger, Lonely"')
  })

  it('leaves meal Time blank when timeEaten is missing (#926)', () => {
    const entry = makeEntry({
      calorieEntries: [
        {
          id: 'meal-1',
          label: 'Breakfast',
          items: [{ id: 'item-1', name: 'Toast', amountKcal: 150 }],
          createdAt: '2026-03-01T00:00:00.000Z',
        },
      ],
    })
    const csv = buildDailyLogCsv([entry], t)
    const [, meals] = csv.split('\r\n\r\n')
    const [header, row] = meals.split('\r\n')

    expect(row.split(',')[header.split(',').indexOf('Time')]).toBe('')
  })

  it('does not use remembered slot clocks when timeEaten is missing (#926)', () => {
    const entry = makeEntry({
      calorieEntries: [
        {
          id: 'meal-1',
          label: 'Breakfast',
          items: [{ id: 'item-1', name: 'Toast', amountKcal: 150 }],
          createdAt: '2026-03-01T00:00:00.000Z',
        },
      ],
    })
    const csv = buildDailyLogCsv([entry], t, undefined, {
      mealSlotTimes: {
        breakfast: '09:15',
        lunch: '13:00',
        dinner: '19:00',
        snack: '16:00',
      },
    })
    const [, meals] = csv.split('\r\n\r\n')
    const [header, row] = meals.split('\r\n')

    expect(row.split(',')[header.split(',').indexOf('Time')]).toBe('')
  })

  it('appends a Water table with amount and time per entry (#849)', () => {
    const entry = makeEntry({
      waterEntries: [
        { id: 'w1', amountMl: 250, timeDrunk: '08:15' },
        { id: 'w2', amountMl: 500 },
      ],
    })
    const csv = buildDailyLogCsv([entry], t)
    const [, , water] = csv.split('\r\n\r\n')
    const [header, row1, row2] = water.split('\r\n')

    expect(header).toBe(WATER_HEADER)
    expect(row1).toBe('2026-03-01,250,08:15')
    expect(row2).toBe('2026-03-01,500,')
  })

  it('omits the Water table when water tracking is gated off (#849)', () => {
    const entry = makeEntry({
      waterEntries: [{ id: 'w1', amountMl: 250, timeDrunk: '08:15' }],
    })
    const csv = buildDailyLogCsv([entry], t, undefined, {
      tracking: { ...ALL_TRACKED, water: false },
    })

    expect(csv.split('\r\n\r\n')).toHaveLength(2)
    expect(csv).not.toContain('Amount (ml)')
  })

  it('fills calorie and macro targets from the goal covering that day (#895)', () => {
    const goal: Goal = {
      id: 'g1',
      targetWeeklyLossKg: 0.5,
      weekStart: '2026-02-24',
      weekEnd: '2026-03-02',
      dailyCalorieTargetKcal: 1800,
      dailyProteinTargetG: 120,
      dailyFatTargetG: 55,
      dailyCarbTargetG: 180,
      createdAt: '2026-02-24T00:00:00.000Z',
      updatedAt: '2026-02-24T00:00:00.000Z',
    }
    const entry = makeEntry({
      calorieEntries: [
        {
          id: 'meal-1',
          items: [{ id: 'i1', amountKcal: 500, proteinG: 40, fatG: 10, carbsG: 50 }],
          createdAt: '2026-03-01T00:00:00.000Z',
        },
      ],
    })
    const csv = buildDailyLogCsv([entry], t, undefined, { goals: [goal] })
    const [header, row] = dailyTable(csv).split('\r\n')
    const cells = row.split(',')

    expect(cells[header.split(',').indexOf('Calories (kcal)')]).toBe('500')
    expect(cells[header.split(',').indexOf('Calorie target (kcal)')]).toBe(
      '1800',
    )
    expect(cells[header.split(',').indexOf('Protein (g)')]).toBe('40')
    expect(cells[header.split(',').indexOf('Protein target (g)')]).toBe('120')
    expect(cells[header.split(',').indexOf('Fat (g)')]).toBe('10')
    expect(cells[header.split(',').indexOf('Fat target (g)')]).toBe('55')
    expect(cells[header.split(',').indexOf('Carbs (g)')]).toBe('50')
    expect(cells[header.split(',').indexOf('Carb target (g)')]).toBe('180')
  })

  it('leaves calorie and macro target cells blank when no covering goal (#895)', () => {
    const csv = buildDailyLogCsv([makeEntry()], t, undefined, { goals: [] })
    const [header, row] = dailyTable(csv).split('\r\n')
    const cells = row.split(',')

    expect(cells[header.split(',').indexOf('Calorie target (kcal)')]).toBe('')
    expect(cells[header.split(',').indexOf('Protein target (g)')]).toBe('')
    expect(cells[header.split(',').indexOf('Fat target (g)')]).toBe('')
    expect(cells[header.split(',').indexOf('Carb target (g)')]).toBe('')
  })
})
