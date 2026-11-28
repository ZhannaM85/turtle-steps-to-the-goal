// Zustand slices, one per feature — UI/session state only, never persisted
// domain data directly (reads/writes go through domain repository interfaces)

export { useGoalStore } from './goalStore'
export { useDailyEntryStore } from './dailyEntryStore'
export { useThemeStore } from './themeStore'
export type { Mood, ColorScheme } from './themeStore'
export { useUnitStore } from './unitStore'
export type { Unit } from './unitStore'
export { useMealItemStore } from './mealItemStore'
export { useGoalCelebrationStore } from './goalCelebrationStore'
export { useCycleTrackingStore } from './cycleTrackingStore'
export { useDigestionTrackingStore } from './digestionTrackingStore'
export { useAlcoholTrackingStore } from './alcoholTrackingStore'
export { usePlannedMealsTrackingStore } from './plannedMealsTrackingStore'
export { useExemplaryDayStore } from './exemplaryDayStore'
export { useAverageWeightStore } from './averageWeightStore'
export { useEatingReasonTrackingStore } from './eatingReasonTrackingStore'
export { useCopyYesterdayMealsStore } from './copyYesterdayMealsStore'
export { useMealKcalVsYesterdayStore } from './mealKcalVsYesterdayStore'
export { useLdlImpactStore } from './ldlImpactStore'
export { useSinceLastMealTimerStore } from './sinceLastMealTimerStore'
export { useWaterTrackingStore } from './waterTrackingStore'
export {
  useMicronutrientTrackingStore,
  type MicronutrientField,
} from './micronutrientTrackingStore'
export { useWeekStartStore } from './weekStartStore'
export { useDashboardPeriodStore } from './dashboardPeriodStore'
export type {
  ChartPeriodSelection,
  DashboardPeriodChartKey,
} from './dashboardPeriodStore'
export {
  DASHBOARD_PERIOD_CHART_KEYS,
  isDashboardPeriodChartKey,
} from './dashboardPeriodStore'
export type { WeekStart } from './weekStartStore'
export { useFoodOverrideStore } from './foodOverrideStore'
export { useCatalogFoodImportStore } from './catalogFoodImportStore'
export { useMealLabelPresetStore } from './mealLabelPresetStore'
export {
  useWhyDoingThisStore,
  reorderWhyDoingThisDraft,
  type WhyDoingThisCard,
} from './whyDoingThisStore'
export { useDailyReminderStore } from './dailyReminderStore'
export { useCustomChartSelectionStore } from './customChartSelectionStore'
export type { ChartSeriesType } from './customChartSelectionStore'
export { useTrendChartSeriesStore } from './trendChartSeriesStore'
export type { TrendChartKey, TrendSeriesKey } from './trendChartSeriesStore'
export { useDashboardChartVisibilityStore } from './dashboardChartVisibilityStore'
export type { DashboardChartKey } from './dashboardChartVisibilityStore'
export { useTrackedFieldsStore } from './trackedFieldsStore'
export type { TrackedField } from './trackedFieldsStore'
export { useTrackingStopDateStore } from './trackingStopDateStore'
export { useSectionVisibilityStore } from './sectionVisibilityStore'
export type { SectionKey } from './sectionVisibilityStore'
export { useProfileStore } from './profileStore'
export type { ActivityLevel, Sex } from './profileStore'
export { useBodyCompositionSelectionStore } from './bodyCompositionSelectionStore'
export {
  MACRO_SERIES_KEYS,
  useMacroChartSelectionStore,
  type MacroSeriesKey,
} from './macroChartSelectionStore'
export { useOutlierExclusionStore } from './outlierExclusionStore'
export { useRecipeStore } from './recipeStore'
export {
  DEFAULT_DASHBOARD_SECTION_ORDER,
  useDashboardSectionOrderStore,
} from './dashboardSectionOrderStore'
export { useMealSlotDefaultTimesStore } from './mealSlotDefaultTimesStore'
export {
  DEFAULT_TODAY_CARD_ORDER,
  useTodayCardOrderStore,
  type TodayCardKey,
} from './todayCardOrderStore'
export {
  anyTodaySectionExpanded,
  DEFAULT_TODAY_SECTIONS,
  TODAY_SECTION_KEYS,
  useTodaySectionsCollapseStore,
  type TodaySectionKey,
} from './todaySectionsCollapseStore'
export { useCustomMetricStore } from './customMetricStore'
export { useCustomMetricNoteDismissalStore } from './customMetricNoteDismissalStore'
export {
  dayNoteDismissalKey,
  useDayNoteDismissalStore,
  type DayNoteDismissalField,
} from './dayNoteDismissalStore'
export { useCustomCorrelationStore } from './customCorrelationStore'
export { useWeeklyNoteStore } from './weeklyNoteStore'
export { useSettingsPinStore, settingsPinOrder } from './settingsPinStore'
export {
  DAY_SECTION_PIN_IDS,
  DAY_SECTION_PIN_STORAGE_KEY,
  isDaySectionPinId,
  useDaySectionPinStore,
  type DaySectionPinId,
} from './daySectionPinStore'
export {
  SETTINGS_CARD_GROUPS,
  SETTINGS_GROUP_HEADING_ORDER,
  SETTINGS_GROUP_IDS,
  settingsCardNaturalOrder,
  settingsGroupTitleKey,
  type SettingsGroupId,
} from './settingsCardGroups'
export {
  SETTINGS_CARD_KEYS,
  anySettingsCardExpanded,
  useSettingsCardsCollapseStore,
  type SettingsCardKey,
} from './settingsCardsCollapseStore'
export { usePlannedMealStore } from './plannedMealStore'
export { useCalendarMarkerVisibilityStore } from './calendarMarkerVisibilityStore'
export type { CalendarMarkerKey } from './calendarMarkerVisibilityStore'
export { useAddMealRecentVisibilityStore } from './addMealRecentVisibilityStore'
export { useLastBackupStore } from './lastBackupStore'
export { useNutritionFactsStore } from './nutritionFactsStore'
export {
  isLocalTransferEnabled,
  useLocalTransferStore,
} from './localTransferStore'
export { useEntryComparisonStore } from './entryComparisonStore'
export {
  useMealLibrarySortStore,
  type MealLibrarySort,
} from './mealLibrarySortStore'
export { applyTrackingPreset, type TrackingPreset } from './trackingPreset'
