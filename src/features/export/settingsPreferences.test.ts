import { useTrackedFieldsStore } from "@/stores/trackedFieldsStore"
import { useTrackingStopDateStore } from "@/stores/trackingStopDateStore"
import { useWhyDoingThisStore } from "@/stores/whyDoingThisStore"
import { useExemplaryDayStore } from "@/stores/exemplaryDayStore"
import { describe, expect, it } from 'vitest'
import {
  applyPortableDayToggles,
  collectPortableDayToggles,
  PORTABLE_DAY_TOGGLE_KEYS,
  PORTABLE_DAY_TOGGLES,
  portableDayToggleSchema,
} from './portableDayToggles'
import {
  applySettingsPreferences,
  collectSettingsPreferences,
} from './settingsPreferences'
import { settingsPreferencesSchema } from './settingsPreferencesSchema'

it("round-trips optional meal toggles including false (#1071)", () => {
  applySettingsPreferences(settingsPreferencesSchema.parse({ trackedFields: { mealNotes: true, mealReactions: false } }))
  expect(collectSettingsPreferences().trackedFields).toMatchObject({ mealNotes: true, mealReactions: false })
  applySettingsPreferences({ trackedFields: { mealNotes: false, mealReactions: true } })
  expect(useTrackedFieldsStore.getState().tracked).toMatchObject({ mealNotes: false, mealReactions: true })
})

describe('tracking stop dates (#1132)', () => {
  it('round-trips a per-item stop date and leaves it alone when omitted', () => {
    useTrackingStopDateStore.setState({
      stopDates: { bodyComposition: '2026-04-02', sleep: '2026-05-01' },
    })
    expect(collectSettingsPreferences().trackingStopDates).toEqual({
      bodyComposition: '2026-04-02',
      sleep: '2026-05-01',
    })

    useTrackingStopDateStore.setState({ stopDates: { sleep: '2026-01-01' } })
    applySettingsPreferences(settingsPreferencesSchema.parse({ unit: 'kg' }))
    expect(useTrackingStopDateStore.getState().stopDates).toEqual({
      sleep: '2026-01-01',
    })

    applySettingsPreferences(
      settingsPreferencesSchema.parse({
        trackingStopDates: { bodyComposition: '2026-06-15' },
      }),
    )
    expect(useTrackingStopDateStore.getState().stopDates).toEqual({
      bodyComposition: '2026-06-15',
    })

    applySettingsPreferences(
      settingsPreferencesSchema.parse({ trackingStopDates: {} }),
    )
    expect(useTrackingStopDateStore.getState().stopDates).toEqual({})
  })

  it('round-trips stop dates for the other Day items (#1133)', () => {
    const trackingStopDates = {
      water: '2026-04-02',
      ldlImpact: '2026-05-01',
      sodium: '2026-06-01',
      'customMetric:metric-1': '2026-07-01',
    }
    useTrackingStopDateStore.setState({ stopDates: trackingStopDates })
    expect(collectSettingsPreferences().trackingStopDates).toEqual(
      trackingStopDates,
    )

    useTrackingStopDateStore.setState({ stopDates: {} })
    applySettingsPreferences(
      settingsPreferencesSchema.parse({ trackingStopDates }),
    )
    expect(useTrackingStopDateStore.getState().stopDates).toEqual(
      trackingStopDates,
    )
  })
})

describe('portable Day toggles (#861)', () => {
  it('marks every portable toggle on the settings schema', () => {
    const schemaKeys = Object.keys(portableDayToggleSchema.shape)
    expect(schemaKeys).toEqual([...PORTABLE_DAY_TOGGLE_KEYS])
    for (const key of PORTABLE_DAY_TOGGLE_KEYS) {
      expect(settingsPreferencesSchema.shape[key]).toBeDefined()
    }
  })

  it('collects every marked-portable toggle into a fresh settings blob', () => {
    for (const key of PORTABLE_DAY_TOGGLE_KEYS) {
      PORTABLE_DAY_TOGGLES[key].set(true)
    }
    const collected = collectSettingsPreferences()
    for (const key of PORTABLE_DAY_TOGGLE_KEYS) {
      expect(collected[key], `forgotten portable toggle: ${key}`).toBe(true)
    }
    expect(collectPortableDayToggles()).toEqual(
      Object.fromEntries(PORTABLE_DAY_TOGGLE_KEYS.map((key) => [key, true])),
    )
  })

  it('applies a marked-portable toggle including an explicit false', () => {
    for (const key of PORTABLE_DAY_TOGGLE_KEYS) {
      PORTABLE_DAY_TOGGLES[key].set(true)
    }
    applySettingsPreferences({
      alcoholTracking: false,
      eatingReasonTracking: false,
      plannedMealsTracking: true,
      nutritionFacts: false,
      sinceLastMealTimer: true,
      entryComparison: false,
      ldlImpact: false,
    })
    expect(PORTABLE_DAY_TOGGLES.alcoholTracking.get()).toBe(false)
    expect(PORTABLE_DAY_TOGGLES.eatingReasonTracking.get()).toBe(false)
    expect(PORTABLE_DAY_TOGGLES.plannedMealsTracking.get()).toBe(true)
    expect(PORTABLE_DAY_TOGGLES.nutritionFacts.get()).toBe(false)
    expect(PORTABLE_DAY_TOGGLES.sinceLastMealTimer.get()).toBe(true)
    expect(PORTABLE_DAY_TOGGLES.entryComparison.get()).toBe(false)
    expect(PORTABLE_DAY_TOGGLES.copyYesterdayMeals.get()).toBe(true)
    expect(PORTABLE_DAY_TOGGLES.mealKcalVsYesterday.get()).toBe(true)
    expect(PORTABLE_DAY_TOGGLES.ldlImpact.get()).toBe(false)
  })

  it('leaves omitted portable toggles on the device alone', () => {
    for (const key of PORTABLE_DAY_TOGGLE_KEYS) {
      PORTABLE_DAY_TOGGLES[key].set(true)
    }
    applySettingsPreferences({ unit: 'lb' })
    applyPortableDayToggles({})
    for (const key of PORTABLE_DAY_TOGGLE_KEYS) {
      expect(PORTABLE_DAY_TOGGLES[key].get()).toBe(true)
    }
  })

  it('accepts a settings blob that only names the new #861 keys', () => {
    const parsed = settingsPreferencesSchema.safeParse({
      alcoholTracking: true,
      eatingReasonTracking: true,
      plannedMealsTracking: false,
      nutritionFacts: false,
      sinceLastMealTimer: true,
      entryComparison: false,
      copyYesterdayMeals: true,
      mealKcalVsYesterday: false,
      ldlImpact: false,
    })
    expect(parsed.success).toBe(true)
  })

  it('ignores a legacy day-start time from an older backup (#984)', () => {
    const parsed = settingsPreferencesSchema.safeParse({
      unit: 'kg',
      dayStartTime: '05:30',
    })
    expect(parsed.success).toBe(true)
    if (!parsed.success) return
    expect(parsed.data).not.toHaveProperty('dayStartTime')
    expect(parsed.data.unit).toBe('kg')
  })
})

describe('why doing this cards (#1115)', () => {
  it('replaces the list only when the backup contains it', () => {
    useWhyDoingThisStore.setState({
      cards: [{ id: 'keep', text: 'Feel better' }],
    })

    applySettingsPreferences(
      settingsPreferencesSchema.parse({ unit: 'kg' }),
    )
    expect(useWhyDoingThisStore.getState().cards).toEqual([
      { id: 'keep', text: 'Feel better' },
    ])

    applySettingsPreferences(
      settingsPreferencesSchema.parse({
        whyDoingThisCards: [{ id: 'next', text: '  Health  ' }],
      }),
    )
    expect(useWhyDoingThisStore.getState().cards).toEqual([
      { id: 'next', text: 'Health' },
    ])

    applySettingsPreferences(
      settingsPreferencesSchema.parse({ whyDoingThisCards: [] }),
    )
    expect(useWhyDoingThisStore.getState().cards).toEqual([])
  })

  it('includes the list on a fresh settings backup', () => {
    useWhyDoingThisStore.setState({
      cards: [{ id: 'a', text: 'Health' }],
    })
    expect(collectSettingsPreferences().whyDoingThisCards).toEqual([
      { id: 'a', text: 'Health' },
    ])
  })
})

describe('exemplary day pin (#1125)', () => {
  it('replaces the pin and dismissed dates only when the backup contains them', () => {
    useExemplaryDayStore.setState({
      pinnedDate: '2026-03-02',
      dismissedDates: ['2026-03-01'],
    })

    applySettingsPreferences(settingsPreferencesSchema.parse({ unit: 'kg' }))
    expect(useExemplaryDayStore.getState().pinnedDate).toBe('2026-03-02')
    expect(useExemplaryDayStore.getState().dismissedDates).toEqual(['2026-03-01'])

    applySettingsPreferences(
      settingsPreferencesSchema.parse({
        exemplaryDayPin: '2026-04-04',
        exemplaryDayDismissedDates: ['2026-04-01'],
      }),
    )
    expect(useExemplaryDayStore.getState().pinnedDate).toBe('2026-04-04')
    expect(useExemplaryDayStore.getState().dismissedDates).toEqual(['2026-04-01'])

    applySettingsPreferences(
      settingsPreferencesSchema.parse({ exemplaryDayPin: null }),
    )
    expect(useExemplaryDayStore.getState().pinnedDate).toBeNull()
    expect(useExemplaryDayStore.getState().dismissedDates).toEqual(['2026-04-01'])
  })
})
