import type { TodayDict } from '../types/today'

export const today: TodayDict = {
  title: 'Day',
  description: "Entry for the day's data, current goal reminder",
  thisWeeksTarget: "Goal for the selected period",
  // #527 — positive magnitude + "to lose" (signed −X from #56 read as a
  // gain, especially in RU with "похудения"). GoalForm targetLabel matches.
  toLose: (unit) => `${unit}/week to lose`,
  weeklyTargetFromWeight: (weight) => `from ${weight}`,
  whyDoingThisTitle: "Why I'm doing this",
  whyDoingThisEditLabel: "Edit why I'm doing this",
  whyDoingThisSaveLabel: "Save why I'm doing this",
  whyDoingThisCancelLabel: "Cancel editing why I'm doing this",
  whyDoingThisExpandLabel: "Show why I'm doing this",
  whyDoingThisCollapseLabel: "Hide why I'm doing this",
  whyDoingThisAddLabel: 'Add a reason',
  whyDoingThisCardLabel: (n) => `Reason ${n}`,
  whyDoingThisDeleteLabel: (n) => `Delete reason ${n}`,
  whyDoingThisConfirmDeleteLabel: 'Remove this reason?',
  whyDoingThisReorderLabel: (n) => `Reorder reason ${n}`,
  emptyGoalTitle: 'No goal set yet',
  emptyGoalDescription: 'Set a goal to see it here.',
  setGoalButton: 'Set a goal',
  dateLabel: 'Date',
  previousDayLabel: 'Previous day',
  nextDayLabel: 'Next day',
  jumpToTodayButton: 'Today',
  dayHasEntriesLabel: 'This day has logged entries',
  goalRenewalReminder:
    "Your goal period has ended — worth reviewing your goal.",
  reviewGoalLink: 'Review goal',
  targetMetBanner: () =>
    "You reached your goal! You can start a new goal whenever you’re ready.",
  dailyReminderText: 'No entry yet today — whenever you’re ready.',
  dailyReminderNotificationTitle: 'Turtle Steps',
  dailyReminderNotificationBody:
    'A quiet reminder to log today, whenever you’re ready.',
  targetMetSectionTitle: 'Target met',
  goalRenewalReminderSectionTitle: 'Goal renewal reminder',
  dailyReminderSectionTitle: 'Daily reminder',
  importDayTitle: 'Add this day’s log?',
  importDayDescription: (date) =>
    `This will fill empty fields on ${date}. Existing values stay unless you choose to replace them.`,
  importDayDisabled:
    'Turn on “Another copy” in Settings before receiving a day’s log.',
  importDayFillCount: (n) =>
    n === 1
      ? '1 empty field will be filled.'
      : `${n} empty fields will be filled.`,
  importDayConflictCount: (n) =>
    n === 1
      ? '1 field already has a different value:'
      : `${n} fields already have a different value:`,
  importDayMealCount: (add, skip) =>
    `${add} meal${add === 1 ? '' : 's'} to add${skip ? `, ${skip} already here skipped` : ''}.`,
  importDayWaterCount: (add, skip) =>
    `${add} water log${add === 1 ? '' : 's'} to add${skip ? `, ${skip} already here skipped` : ''}.`,
  importDayNothingToApply:
    'This copy already has everything from that snippet.',
  importDayAddMissing: 'Add missing',
  importDayAddAndReplace: 'Add missing and replace listed',
  importDayCancel: 'Cancel',
  sendDayLogLabel: 'Send or receive this day’s log',
  downloadDayLabel: 'Download this day',
  sendDayDialogTitle: 'This day’s log',
  sendDayDialogDescription:
    'Send the whole day to another Turtle Steps copy, or paste one you received.',
  sendDayWholeDayLabel: 'Whole day',
  sendDayCopyButton: 'Copy link',
  sendDayShareButton: 'Share',
  sendDayCopied: 'Copied',
  sendDayShareFailed: 'Couldn’t share. Copy the link instead.',
  sendDayNothingLogged: 'Nothing is logged on this day yet.',
  sendDayShareTitle: (date) => `Turtle Steps — ${date}`,
  sendDayShareText: (date) => `Day log for ${date}`,
  sendDaySaveCsvButton: 'Save as CSV',
  sendDaySaveCsvFailed: 'Couldn’t save the CSV.',
  sendDaySavePdfButton: 'Save as PDF',
  sendDaySavePdfFailed: 'Couldn’t save the PDF.',
  sendDayQrAlt: 'QR code for this day’s log',
  sendDayQrHint: 'Scan with another phone to preview this day.',
  sendDayQrTooLarge:
    'This day’s log is too large for a reliable QR code. Copy or share the link instead.',
  receiveDayPasteLabel: 'Paste a link',
  receiveDayPastePlaceholder: 'Paste a Turtle Steps day link',
  receiveDayPasteSubmit: 'Preview',
  receiveDayPasteInvalid:
    'That doesn’t look like a day’s log from Turtle Steps.',
  receiveDayScanQrButton: 'Scan QR code',
  receiveDayScanQrTitle: 'Scan a day’s log',
  receiveDayScanQrInstructions:
    'Point the camera at the QR on the other phone, or pick a photo of it.',
  receiveDayScanIsFood:
    'That QR is a shared food, not a day’s log. Import it from Settings → Meal items.',
  receiveDayScanUnreadable:
    'Couldn’t read that as a day’s log. Try again, or paste the link.',
  nutritionFactsSectionTitle: 'Nutrition highlights',
  vsYesterdayLabel: 'vs. yesterday',
  vsMaxWeightLabel: 'vs. highest weight',
  remainingCaloriesLabel: 'Remaining calories',
  kcalRemainingUnit: 'kcal remaining',
  kcalOverUnit: 'kcal over',
  remainingProteinLabel: 'Remaining protein',
  gRemainingUnit: 'g remaining',
  remainingFatLabel: 'Remaining fat',
  remainingCarbLabel: 'Remaining carbs',
  remainingFiberLabel: 'Remaining fiber',
  remainingSodiumLabel: 'Remaining sodium',
  remainingPotassiumLabel: 'Remaining potassium',
  remainingMagnesiumLabel: 'Remaining magnesium',
  mgRemainingUnit: 'mg remaining',
  mgOverUnit: 'mg over',
  reorderCardLabel: (n) => `Reorder card ${n}`,
  reorderCardsButton: 'Reorder',
  resetCardOrderButton: 'Reset order',
  statsSectionLabel: 'Stats',
  expandStatsLabel: 'Show stats',
  collapseStatsLabel: 'Hide stats',
  collapseAllSectionsLabel: 'Collapse all',
  expandAllSectionsLabel: 'Expand all',
  pinSectionLabel: 'Pin to top',
  unpinSectionLabel: 'Unpin',
  kcalStripLabel: 'Show calories and macros',
  targetMinusConsumedText: (target, consumed) => `${target} − ${consumed}`,
  proteinOverTargetLabel: (target, consumed) =>
    `${target} − ${consumed} — great job!`,
  gOverUnit: 'g over',
  remainingWaterLabel: 'Remaining water',
  mlRemainingUnit: 'ml remaining',
  mlOverUnit: 'ml over',
  bmiLabel: 'BMI',
  bmrLabel: 'Estimated daily calories (BMR)',
  bmrUnit: 'kcal/day',
  bmrTooltipLabel: 'About estimated daily calories',
  celebrationTitle: "You reached your goal!",
  celebrationDescription: () =>
    "You reached your goal! You can start a new goal whenever you’re ready.",
  celebrationCta: 'Start a new goal',
  celebrationCloseLabel: 'Close',
  celebrationCompleteTitle: 'You completed your goal!',
  celebrationCompleteDescription:
    'Congratulations! Ready to set the next tiny step?',
  celebrationCompleteCta: "Start a new goal",
  deepSleepDescription: (hours) => `${hours} deep sleep`,
  completeDayButton: 'Complete the day',
  completeDayTitle: 'If days like today became your usual pattern…',
  completeDayTodayLabel: 'Today',
  completeDayEstimatedLabel: 'Estimated',
  completeDayWeekNow: 'Today',
  completeDayWeekEnd: '5 weeks',
  completeDayHorizonLabel: 'Projection period',
  completeDayIntakeLabel: "Today's intake",
  completeDayMaintenanceLabel: 'Estimated maintenance',
  completeDayDeficitLabel: 'Estimated daily deficit',
  completeDayChangeLower: (amount, horizon) =>
    `About ${amount} lower over ${{ week: '1 week', month: '1 month', year: '1 year' }[horizon]}`,
  completeDayChangeHigher: (amount, horizon) =>
    `About ${amount} higher over ${{ week: '1 week', month: '1 month', year: '1 year' }[horizon]}`,
  completeDayChangeSame: (horizon) =>
    `About the same over ${{ week: '1 week', month: '1 month', year: '1 year' }[horizon]}`,
  completeDayMissingWeight: "Log today's weight first.",
  completeDayMissingCalories: 'Log a meal (or day totals) first.',
  completeDayMissingProfile:
    'Add height, age, sex, and activity in Settings so maintenance calories can be estimated.',
  completeDayProfileLink: 'Open Settings',
  completeDayUnusualLow:
    "Today isn't a good day to project from. Your intake was unusually low, so repeating it wouldn't make a useful estimate.",
  completeDayUnusualHigh:
    "Today isn't a good day to project from. Your intake was unusually high, so repeating it wouldn't make a useful estimate.",
  completeDayDisclaimer:
    'This is an estimate based on today’s calories and your estimated energy needs. Daily scale weight will fluctuate.',
}
