import { useLocaleStore } from '@/i18n'
import {
  useDailyReminderStore,
  useMealLabelPresetStore,
  useWhyDoingThisStore,
  useExemplaryDayStore,
  useEatingReasonTrackingStore,
  useMealSlotDefaultTimesStore,
  useMicronutrientTrackingStore,
  useProfileStore,
  useTrackedFieldsStore,
  useTrackingStopDateStore,
  useTrendChartSeriesStore,
  useUnitStore,
  useWeekStartStore,
} from '@/stores'
import { applyTheme, useThemeStore } from '@/stores/themeStore'
import type { ExportBundle } from './exportBundleSchema'
import {
  applyPortableDayToggles,
  collectPortableDayToggles,
} from './portableDayToggles'

/** #594 — Settings-page prefs snapshot (optional on the bundle). */
export type ExportSettingsPreferences = NonNullable<ExportBundle['settings']>

/** Collect every Settings-screen preference for a fresh JSON backup (#594). */
export function collectSettingsPreferences(): ExportSettingsPreferences {
  const profile = useProfileStore.getState()
  return {
    unit: useUnitStore.getState().unit,
    weekStart: useWeekStartStore.getState().weekStart,
    mealSlotDefaultTimes: {
      ...useMealSlotDefaultTimesStore.getState().times,
    },
    mealSlotIntervals: {
      ...useMealSlotDefaultTimesStore.getState().intervals,
    },
    ...collectPortableDayToggles(),
    micronutrients: {
      ...useMicronutrientTrackingStore.getState().tracked,
    },
    trackedFields: {
      ...useTrackedFieldsStore.getState().tracked,
    },
    trackingStopDates: {
      ...useTrackingStopDateStore.getState().stopDates,
    },
    dailyReminder: useDailyReminderStore.getState().enabled,
    dailyReminderTime: useDailyReminderStore.getState().reminderTime,
    trendChartVisible: {
      weight: { ...useTrendChartSeriesStore.getState().visible.weight },
      calories: { ...useTrendChartSeriesStore.getState().visible.calories },
    },
    profile: {
      heightCm: profile.heightCm,
      age: profile.age,
      sex: profile.sex,
      activityLevel: profile.activityLevel,
    },
    mealLabelPresets: [...useMealLabelPresetStore.getState().presets],
    whyDoingThisCards: useWhyDoingThisStore.getState().cards.map((card) => ({
      id: card.id,
      text: card.text,
    })),
    exemplaryDayPin: useExemplaryDayStore.getState().pinnedDate,
    exemplaryDayDismissedDates: [
      ...useExemplaryDayStore.getState().dismissedDates,
    ],
    customEatingReasons: [
      ...useEatingReasonTrackingStore.getState().customReasons,
    ],
    builtinEatingReasonLabels: {
      ...useEatingReasonTrackingStore.getState().builtinLabelOverrides,
    },
  }
}

/**
 * Apply Settings prefs from a backup when present (#594). Omitted keys /
 * omitted `settings` leave the device's current prefs alone.
 */
export function applySettingsPreferences(
  settings: ExportSettingsPreferences | undefined,
): void {
  if (!settings) return

  if (settings.unit !== undefined) {
    useUnitStore.setState({ unit: settings.unit })
  }
  if (settings.weekStart !== undefined) {
    useWeekStartStore.setState({ weekStart: settings.weekStart })
  }
  if (settings.mealSlotDefaultTimes) {
    useMealSlotDefaultTimesStore
      .getState()
      .setTimes(settings.mealSlotDefaultTimes)
  }
  if (settings.mealSlotIntervals) {
    useMealSlotDefaultTimesStore
      .getState()
      .setIntervals(settings.mealSlotIntervals)
  }
  applyPortableDayToggles(settings)
  if (settings.micronutrients) {
    useMicronutrientTrackingStore.setState((state) => ({
      tracked: { ...state.tracked, ...settings.micronutrients },
    }))
  }
  if (settings.trackedFields) {
    useTrackedFieldsStore.setState((state) => ({
      tracked: { ...state.tracked, ...settings.trackedFields },
    }))
  }
  if (settings.trackingStopDates) {
    useTrackingStopDateStore.setState({
      stopDates: { ...settings.trackingStopDates },
    })
  }
  if (settings.dailyReminder !== undefined) {
    useDailyReminderStore.setState({ enabled: settings.dailyReminder })
  }
  if (settings.dailyReminderTime !== undefined) {
    useDailyReminderStore.setState({
      reminderTime: settings.dailyReminderTime,
    })
  }
  if (settings.trendChartVisible) {
    useTrendChartSeriesStore.setState((state) => ({
      visible: {
        weight: {
          ...state.visible.weight,
          ...settings.trendChartVisible?.weight,
        },
        calories: {
          ...state.visible.calories,
          ...settings.trendChartVisible?.calories,
        },
      },
    }))
  }
  if (settings.profile) {
    useProfileStore.setState({
      heightCm: settings.profile.heightCm,
      age: settings.profile.age,
      sex: settings.profile.sex,
      activityLevel: settings.profile.activityLevel,
    })
  }
  if (settings.mealLabelPresets) {
    useMealLabelPresetStore.setState({
      presets: [...settings.mealLabelPresets],
    })
  }
  if (settings.whyDoingThisCards) {
    useWhyDoingThisStore.setState({
      cards: settings.whyDoingThisCards
        .map((card) => ({ id: card.id, text: card.text.trim() }))
        .filter((card) => card.text !== ''),
    })
  }
  if (settings.exemplaryDayPin !== undefined) {
    useExemplaryDayStore.setState({ pinnedDate: settings.exemplaryDayPin })
  }
  if (settings.exemplaryDayDismissedDates) {
    useExemplaryDayStore.setState({
      dismissedDates: [...settings.exemplaryDayDismissedDates],
    })
  }
  if (settings.customEatingReasons || settings.builtinEatingReasonLabels) {
    useEatingReasonTrackingStore.setState({
      ...(settings.customEatingReasons
        ? { customReasons: [...settings.customEatingReasons] }
        : {}),
      ...(settings.builtinEatingReasonLabels
        ? { builtinLabelOverrides: { ...settings.builtinEatingReasonLabels } }
        : {}),
    })
  }
}

/** #578 appearance + locale — kept separate from `settings` on the wire. */
export function applyAppearanceAndLocale(
  appearance: ExportBundle['appearance'],
  locale: ExportBundle['locale'],
): void {
  if (appearance) {
    const { mood, colorScheme } = appearance
    useThemeStore.setState({ mood, colorScheme })
    applyTheme(mood, colorScheme)
  }
  if (locale) {
    useLocaleStore.getState().setLocale(locale)
  }
}
