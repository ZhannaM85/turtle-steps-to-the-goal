# Issues Priority — Archive tiers 123+

Closed rows from Tier 123 onward. Open / pending items stay in [`../issues-priority.md`](../issues-priority.md).

---

## Tier 123 — Product-owner audit batch (2026-08-04)

_Filed from the product-owner audit in `C:\Users\User\Projects\docs\turtle-steps-ideas\2026-08-04-product-audit\`. All other open / pending items from this tier live in the active file._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#607](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/607) | ✅ Done | Optional alcohol day signal and next-day weight correlation | `DailyEntry.hadAlcohol` + `useAlcoholTrackingStore`, mirrors `hadConstipation`/`nightEatingCorrelation` exactly. New `AlcoholCorrelationView` (only Settings-gated correlation view). Export/import covered. Confirmed working on-device 2026-08-06 |
| [#609](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/609) | ✅ Done | Local PDF summary export for sharing outside the app | New `exportPdf.ts` (jsPDF + jspdf-autotable, both new deps, dynamically imported): weight trend (hand-drawn line), weekly-averages table, optional latest body measurements, non-medical disclaimer on every page. Own 30/90-day picker. Confirmed working on-device 2026-08-06 — follow-up filed as #629 (section picker modal) |
| [#603](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/603) | ✅ Done | Named serving descriptors for personal meal items | New `MealItem.servings?` + `setServings` store action; editable in Settings' meal-item editor, selectable in `FoodPickerDialog.tsx` (same scaling as curated foods, #254). Export/import covered, no version bump. Confirmed working on-device 2026-08-06 |
| [#612](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/612) | ✅ Done | Settings help: using two devices with local-only backups | New "Using two devices" card directly above Export in `SettingsScreen.tsx` — intro + 3-step numbered list (this device = live data, Export = portable backup, Import = merge). No sync backend mentioned. en/ru. Confirmed working on-device 2026-08-06 |
| [#600](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/600) | ✅ Done | Undo toast after deleting a meal | `MealList.tsx`'s new `deleteMealById`/`undoDeleteMeal`; 9s toast, both delete entry points covered; clear-all stays hard-confirm, untouched. Confirmed working on-device 2026-08-06 |
| [#604](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/604) | ✅ Done | Simple vs Full tracking presets for Day layout | New `stores/trackingPreset.ts` (`applyTrackingPreset`); "Layout preset" card in Settings above "What to track". Cycle/digestion untouched by design. Confirmed working on-device 2026-08-06 |
| [#608](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/608) | ✅ Done | Optional password-encrypted JSON backup | New `encryptedBackup.ts` (Web Crypto: PBKDF2 → AES-GCM), `EncryptedBackupExportDialog`/`EncryptedBackupImportDialog`; plain backup unchanged, `handleImportFile` auto-detects an encrypted envelope. Forgotten password = unrecoverable, warned up front. Confirmed working on-device 2026-08-06 |
| [#613](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/613) | ✅ Done | Consistent trust/sample-size footers on correlation insight views | Audited all 9 views — the one real gap: the weekly calories-vs-weight view (#522) silently dropped an in-progress current week with no user-facing note. New `weeklyCorrelationExcludesCurrentWeek()` + footer note there only; 8 day-pair views + custom already consistent. Confirmed working on-device 2026-08-06 |
| [#611](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/611) | ✅ Done | Copy recipe ingredients as a shopping list | New Clipboard-icon button per recipe row in `RecipesSettingsScreen.tsx`; `buildRecipeShoppingListText()` (new `shared/lib/`) formats name + ingredients with grams. "Copied" confirmation, en/ru. Confirmed working on-device 2026-08-06 — follow-up filed as #636 (icon-only confirmation too easy to miss, wants a visible tooltip/toast) |
| [#601](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/601) | ✅ Done | Apply day-start time consistently across analytics | Resolved via `AskUserQuestion`: shift analytics forward, forward-only. Consolidated `adjustForDayStart` into `domain/stats/dayStart.ts` (new `todayIsoForDayStart` too); fixed a real bug in `lateMealCorrelation.ts` (never applied day-start at all) and `fastingWindowPoints`/chart series (hardcoded midnight); "is this week still in progress" now day-start-aware in Dashboard's weekly recap, calorie/weight correlation, and Goal's weekly review. Dashboard's rolling-window displays (recent averages, logging consistency, trend-chart pager) deliberately left for a follow-up (#625). Confirmed working on-device 2026-08-06 |
| [#602](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/602) | ✅ Done | Weekly review: calm end-of-week progress and insight summary | New `/goal/weekly-review` screen + `goalWindowAverages()`; reuses `goalWindowProgress`/`recentAverages`/`correlationInsight` verbatim, no new scoring. Entry button ("Обзор недели") at the top of the Goal page — initially not spotted on-device, distinct from Dashboard's pre-existing, similarly-named "Недельная сводка" (`WeeklySummaryCards`) cards; confirmed working once scrolled to. Confirmed working on-device 2026-08-06 |
| [#615](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/615) | ✅ Done | Clearer period context when cycle tracking is on | New `cyclePeriodDay.ts`'s `isLoggedPeriodDay()` — a one-line factual note in `WeightTrendChart.tsx`'s tooltip, shown only when the exact tapped date is itself logged as a period day. Reopened twice live: a whole-viewed-range check, then a 5-day proximity window, both still surfaced the note on unrelated days (period ended 15 Jul, note still showed on 20 Jul under the windowed version) — final version drops windowing entirely for a plain date-membership check. History's calendar legend already correctly gated per-type, no change needed there. Confirmed working on-device 2026-08-06 |
| [#610](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/610) | ✅ Done | Calm pace-check card when recent weekly goals miss consistently | New `domain/goal/paceCheck.ts` (`paceCheckInsight`, 3-consecutive-miss threshold); "Pace check" nudge card on GoalScreen, same hideable shape as `goalReachedNudge`. No projection (#228 still stands). Closed 2026-08-07 **without on-device confirmation** at the user's request — the 3-consecutive-miss condition takes real time to occur naturally; user will reopen if the card doesn't appear once actually triggered |
| [#614](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/614) | ✅ Done | Lightweight planned meals / tomorrow draft staging | Resolved via `AskUserQuestion`: separate drafts store (`usePlannedMealStore`, new `plannedMeals` IndexedDB table), not planned `DailyEntry` rows. New `PlannedMealsSection.tsx` on the Day screen — stage a name + optional kcal estimate for tomorrow; opening that date shows it with "Add to log"/discard. Confirmed working on-device 2026-08-07 |
| [#599](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/599) | ✅ Done | Remind when a JSON backup has not been exported recently | New `useLastBackupStore` + `lastBackupReminder.ts` (14-day threshold, 7-day snooze); dismissible banner atop Settings linking to `#export-section`, plus an always-visible "Last backup: N days ago" line by the Export button. `firstSeenAt` gap fixed: new `DailyEntryRepository.getEarliestEntryDate()` + `useLastBackupStore.backdateFirstSeenAt()` (only ever moves earlier, self-heals an already-affected device) wired in via `shared/hooks/useSeedBackupFirstSeenAt.ts`, called from `SettingsScreen` on mount. Confirmed working on-device 2026-08-07 |

---

## Tier 124 — Native-unlocked follow-ups from audit (2026-08-04)

_Same audit pass. Blocked on Tier 36 Capacitor / store shell — revisit of #261 (notifications) and #231 (widgets), which were correctly closed for PWA-only._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#606](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/606) | ✅ Done | Android home-screen glance widget | Confirmed on-device 2026-08-10: widget shows today's weight; tap opens Day. Follow-ups for richer fields + visual polish filed under Tier 131. |
| [#605](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/605) | ✅ Done | Native local notification for the daily logging reminder | New `@capacitor/local-notifications` dependency; `useDailyReminderStore` gains `reminderTime` ('HH:MM', default 20:00, `AskUserQuestion`-confirmed as a real Settings time picker rather than a fixed default). `shared/native/dailyReminderNotification.ts` schedules/cancels via a store subscription (native only — web/PWA keeps the existing in-app banner unchanged). Deliberately unconditional (fires regardless of whether today's entry exists) — a background OS notification can't check IndexedDB state at delivery time. Confirmed working on-device 2026-08-08 — verified end-to-end via `adb` (`dumpsys alarm`/`dumpsys notification` showed the scheduled alarm and posted notification with correct title/body) and a real lock-screen screenshot |

---

## Tier 127 — Live feedback (2026-08-07)

_Live discussion of a screenshot showing "Цель достигнута" badges on most recent weeks despite the actual weight barely moving. All currently open / pending items from this tier live in the active file._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#639](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/639) | ✅ Done | Goal tracking: mid-week 'achieved' shouldn't lock in a permanent badge; gate restart to week's natural end | New `finalTargetMet`/`goalWindowHasEnded` in `goalWindowProgress.ts` decouple the permanent record from the sticky mid-week `targetMet`; `currentWeightKg` no longer freezes at the met-date weight. `PastTargetsList`/`WeeklyReviewScreen`/`paceCheck.ts` switched to `finalTargetMet`. `GoalCelebrationModal` gained a phase-aware 'inProgress'/'complete' split (reframed mid-week copy + a new end-of-window completion modal), each with its own dismissal tracking. `GoalScreen` gained a third "missed" nudge (confirmed via `AskUserQuestion` — the issue's own open question) alongside reframed reached/completed ones. `GoalForm`'s restart button is now `disabled` until the window has actually ended, with a hint naming the unlock date — the actual fix for the overlapping-windows bug. Closed 2026-08-07 **without on-device confirmation** at the user's request — the mid-week vs. end-of-week split and the restart gate both need real elapsed days to observe; user will reopen if a badge still locks in mid-week or the restart button is still available before a window's natural end |
| [#640](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/640) | ✅ Done | Scanned/searched food: dish name not editable, no brand field on review screen | `AddMealDialog.tsx`'s confirm step: dish name is now an editable `Input` (was read-only `<p>`), plus a new brand `Input`, same meal-line-override shape #517 already set for kcal/macros. Prefilled from an OFF hit's brand when scanning/searching finds one (previously silently dropped by `foodItemFromOff`); falls back to the source item's own name if cleared blank. Confirmed working on-device 2026-08-07 |
| [#641](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/641) | ✅ Done | Scanned food name shows literal `&quot;` instead of a decoded quote | Root cause confirmed: `parseOffProductIdentity()` in `openFoodFactsParse.ts` (shared by `lookupBarcode.ts` #256 and `searchOpenFoodFacts.ts` #531) read OFF's `product_name`/`brands` raw, with no entity decoding. New `shared/lib/decodeHtmlEntities.ts` (DOMParser against a detached document, never attached to the page) applied to both name and brand. Confirmed working on-device 2026-08-07 |
| [#642](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/642) | ✅ Done | Write release-notes.ts entries during implementation, not at issue-closing time (#637 follow-up) | Docs-only: split CLAUDE.md's "Closing a GitHub issue" section so `releaseNotes.ts` is written in the implementation commit (new "Writing the release note" section) instead of bundled into the closing commit; closing pass is now just `issues-priority.md` row-move + `ARCHITECTURE.md`, so it stays `docs/**`-only and skips the Pages deploy. `docs/AGENT_WORKFLOW.md`'s per-issue checklist updated to match. Reopened once at the user's request after being closed without on-device validation — every issue gets the validation step regardless of whether the change reads as "code." Confirmed via the Actions tab (docs-only pushes no longer trigger a Pages deploy) 2026-08-07 |
| [#643](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/643) | ✅ Done | Add meal: barcode not shown when the matched food already exists in DB | Root cause: picking a food from search/library results goes through `AddMealDialog`'s confirm-quantity step (`activeItem`), a separate JSX block from the manual-entry `MealItemEditorSheet` that #519 already fixed — the confirm-quantity screen never displayed a barcode at all. New `activeItemBarcode` (only possible for a `source: 'mealItem'` pick — the curated `FoodItem` catalog has no barcode field) rendered the same way #519 does. Confirmed working on-device 2026-08-07 |
| [#644](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/644) | ✅ Done | Barcode field text can't be selected for copying — cursor doesn't move, selection won't expand | iOS Safari's native selection on the barcode row shows handles but they can't be dragged, so there was no working way to copy it. Fix: dedicated copy button (raw undelimited digits) next to the label in `MealItemEditorSheet.tsx`, same clipboard + auto-clearing "Copied" shape `RecipesSettingsScreen.tsx` established for #611/#636. Confirmed working on-device 2026-08-07 |
| [#645](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/645) | ✅ Done | Add-meal screens inconsistent: scan/existing-food confirm screen lacks the portion option that new-food creation has | `AskUserQuestion` at implementation time: merge into `MealItemEditorSheet` (not bolt a toggle onto the old confirm screen). `AddMealDialog.tsx`'s inline `activeItem` confirm block (own `ConfirmRates`/absolute-only fields, no per100g/portion toggle) removed entirely; search/recent/barcode picks now open the same `MealItemEditorSheet` "create a dish" already used, via `openPickedItemSheet()` — a curated/OFF food seeds per100g mode (its own rate, no conversion), a personal item seeds perPortion mode (its own last-logged total). Also ported the picker's named-serving-size toggle (#254, e.g. "1 medium" egg) into `MealItemEditorSheet` itself, since that UI had no equivalent before. Confirmed working on-device 2026-08-07 |

---

## Tier 126 — Live feedback (2026-08-06)

_Same-day live feedback while working through Tier 123/125's validation queue. All currently open / pending items from this tier live in the active file._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#629](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/629) | ✅ Done | PDF summary export: let user pick which sections to include | New `PdfSectionsDialog.tsx` (same multi-select `ToggleGroup` shape as Settings' "what to track" groups) shown when "Export PDF summary" is clicked; `buildSummaryPdf` gained a `PdfSections` param gating the weight-trend/weekly-averages/body-measurements blocks. Disclaimer stays unconditional per #609. Confirmed working on-device 2026-08-06 — follow-up filed for expanding to all tracked metrics |
| [#630](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/630) | ✅ Done | PDF summary export: offer every tracked metric as a section, not just three | `PdfSummaryData`/`PdfSections` expanded to sleep, steps, water, cycle, digestion, alcohol, night eating, body composition, plus a dynamic list of the user's own custom metrics. New `pdfSectionAvailability()`/`customMetricPdfOptions()` disable a toggle with no data in the picked range rather than hiding it. Confirmed working on-device 2026-08-06 — follow-up filed as #632 (some toggles enabled without real entries) |
| [#633](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/633) | ✅ Done | PDF section picker: enabled state doesn't match Settings' What to track | `pdfSectionAvailability()` was a pure "has any data" check with zero awareness of any Settings tracking toggle. New `gatePdfSectionAvailability()` ANDs it against `useTrackedFieldsStore` (sleep/steps/bodyMeasurements/bodyComposition/nightEating) plus the older per-field opt-in stores (cycle/digestion/alcohol/water) at the `ExportSection.tsx` call site; `weightTrend`/`weeklyAverages` have no toggle so pass through unchanged. Confirmed working on-device 2026-08-06 |
| [#636](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/636) | ✅ Done | Recipe ingredient copy: show a visible 'Copied' tooltip/toast (#611 follow-up) | `RecipesSettingsScreen.tsx` now shows a `role="status"` "Ingredients copied to clipboard" line under the row (same auto-clearing shape as `GoalForm.tsx`'s `justSaved`), alongside the existing icon swap. New `t.recipes.ingredientsCopiedToastMessage`, en/ru. Confirmed working on-device 2026-08-07 |
| [#632](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/632) | ✅ Done | PDF section picker: some toggles enabled without any real entries | Implemented together with #633 — the Settings-tracking gate explains Body measurements/Alcohol/Night eating showing enabled from stale data logged before their Settings toggle was turned off (or, for Night eating, from meal-slot-default times with no night-eating-specific intent). Confirmed working on-device 2026-08-07 |
| [#634](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/634) | ✅ Done | PDF section picker: Body measurements enabled from body-fat-% data alone (follow-up to #632/#633) | `exportPdf.ts` moved `bodyFatPercent`/`latestBodyFatPercent` out of the "Body measurements" grouping into "Body composition" (matches the Day form's own `saveBodyComposition` grouping) in both `pdfSectionAvailability()` and `buildSummaryPdf()`. Added `pdfSectionDisabledReason()` plus an `InfoTooltip` on each disabled toggle in `PdfSectionsDialog.tsx` naming which of the two reasons applies (not tracked in Settings vs. no data in range). Confirmed working on-device 2026-08-07 |
| [#635](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/635) | ✅ Done | Day screen: no way to navigate forward to reach staged planned meals (#614 follow-up) | `TodayScreen.tsx`'s next-day arrow/date-picker `max` was hard-capped at today (#138) — now capped at `max(today+1, furthest staged planned-meal date)`, so tomorrow is always reachable and a draft staged further out (staging always targets "the day after whatever date is open," so reaching it requires having already stepped through every day in between) extends the cap to match. Confirmed working on-device 2026-08-07 |
| [#631](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/631) | ✅ Done | Unusual-data-point links can land on a day with no logged data | `CorrelationView.tsx`'s `OutlierPointsList` `getDate` resolves to the earliest date within the flagged week that actually has a logged weight instead of always the week's Monday. Reopened once live — `formatLabel`/`formatNotePreview` were left reading `point.weekStart` directly, so the chip's label/note preview and its link could disagree (label showed 26 Sep, link landed on 29 Sep); fixed by routing all three through the same resolved-date helper `getDate` uses. Confirmed working on-device 2026-08-06 |
| [#637](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/637) | ✅ Done | Deploy workflow: stuck GitHub Pages deployments + wasted docs-only deploy runs | Build always succeeded; `actions/deploy-pages@v4` was intermittently sitting at `deployment_queued` for its full 10-minute internal timeout. Fixed in `9c637f9`: `paths-ignore` on docs-only pushes + `timeout-minutes` on both jobs. Confirmed 2026-08-07 that Pages deployment is no longer getting stuck — the original failures were a global GitHub outage, unrelated to this repo's workflow; the hardening stands as defense-in-depth regardless |
| [#638](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/638) | ✅ Done | Settings 'What to track' night-eating toggle ignores Profile gender | `SettingsScreen.tsx:691` now reads `useProfileStore`'s `sex` and passes it into `nightEatingLabel(sex)`, matching every other caller. `exportPdf.ts`/`PdfSectionsDialog.tsx` left unchanged — the issue itself flagged those as section/column labels, possibly intentionally neutral, not a hard requirement. Confirmed working on-device 2026-08-07 |

---

## Tier 125 — Live feedback (2026-08-05)

_Same-day live feedback (Zepp multi-user export, export status placement, Apple Health recognition). All currently open / pending items from this tier live in the active file._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#616](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/616) | ✅ Done | Zepp Life import: export may contain two users' data — detect/filter on our side | BODY `height` splits shared-scale exports; `ZeppLifeProfileDialog` + filter by chosen height. ACTIVITY unchanged (not height-keyed). Confirmed working on-device 2026-08-06 (previously closed prematurely on indirect evidence, reopened, now confirmed for real) |
| [#617](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/617) | ✅ Done | Settings Export: show import success/error under the matching source section | `ExportSection` now renders each success/error message inside its own block (JSON backup/import, ranged backup, Excel, CSV, Markdown, Zepp, Apple Health, MyFitnessPal) instead of one shared card footer. Confirmed working on-device 2026-08-06 |
| [#618](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/618) | ✅ Done | Apple Health import: valid user export not recognized as Apple Health file | Locale-agnostic detection: importer now picks the primary Apple Health XML by role (largest non-`export_cda.xml` XML entry) instead of requiring the English filename `export.xml`, so localized exports like `экспорт.xml` are accepted. Confirmed working on-device 2026-08-06 |
| [#619](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/619) | ✅ Done | Custom metric note input: add a Cancel button to close without saving | `CustomMetricLogSection.tsx`'s Cancel button was already there for editing a saved note (#437) but hidden for a brand-new one — removed that gating; canceling a fresh note now falls back to the empty read-mode view instead of having no way out. Confirmed working on-device 2026-08-06 |
| [#620](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/620) | ✅ Done | Custom metric note Cancel button leaves an empty saved-looking entry instead of clearing it | `MetricValueRow`'s non-editing render now has a real "nothing logged yet" idle state (new "+ Add note" trigger) instead of falling through to the read-mode box meant for an actual saved note. Confirmed working on-device 2026-08-06 |
| [#621](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/621) | ✅ Done | Meal list sort order: a very-late-night meal sorts first instead of last | `sortCalorieEntriesByLoggedTime` (`mealLabel.ts`) gained a day-start-adjusted comparison (new optional `dayStartTime` param, default `'00:00'` = unchanged prior behavior); `MealList.tsx` now feeds its real day-start setting in. Confirmed working on-device 2026-08-06 |
| [#622](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/622) | ✅ Done | Custom metric note input reappears after being closed | New `stores/customMetricNoteDismissalStore.ts` records a canceled/blank-saved note's `metricId:date`, since `note` alone can't tell "never touched" apart from "explicitly dismissed" across a remount (date nav, accordion collapse). `MetricValueRow`'s initial edit-mode check now also reads it. Confirmed working on-device 2026-08-06 |
| [#623](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/623) | ✅ Done | PDF summary export: Cyrillic text renders as mojibake | New `ptSansRegularFont.ts` (base64 TTF, dynamically imported) embeds PT Sans (Latin+Cyrillic) into every `exportPdf.ts` text/table call, replacing jsPDF's default Cyrillic-less standard fonts. Confirmed working on-device 2026-08-06 |
| [#624](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/624) | ✅ Done | PDF summary export: let user pick a custom date range | Replaced the fixed 30/90-day toggle with a free-form start/end date picker (own `pdfPeriodStart`/`pdfPeriodEnd` state, defaulted to last 90 days) plus two "Last 30/90 days" quick-fill buttons. Also fixed a real CI bug found along the way — `ExportSection.test.tsx`'s `URL` stub broke Vite's dynamic import of #623's local font module. Confirmed working on-device 2026-08-06 |
| [#626](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/626) | ✅ Done | Add Settings toggle to hide Planned Meals section | New `usePlannedMealsTrackingStore` (off by default), same shape as cycle/digestion/water/alcohol tracking; new "Planned meals" toggle in Settings' "What to track" Other group; `DailyEntryFormTop.tsx` only mounts `PlannedMealsSection` when enabled. Confirmed working on-device 2026-08-06 |
| [#627](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/627) | ✅ Done | Planned meals trigger button shows two plus icons | Dictionary string had a literal `+` baked in on top of the already-rendered `Plus` icon; dropped from en/ru. Confirmed working on-device 2026-08-06 |
| [#628](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/628) | ✅ Done | JSON backup restore silently drops fields the existing entry has but the import doesn't | Root cause confirmed + reproduced (not MFP/Apple Health/Zepp, which already merge safely): `importAllData`'s dailyEntries merge only spread the imported entry's own fields, discarding the existing record. Fixed by spreading `existing` first. Confirmed working on-device 2026-08-06 |
| [#625](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/625) | ✅ Done | Apply day-start time to Dashboard rolling-window displays (follow-up to #601) | `loggingConsistencyWeeks` gained a `today` param (was hardcoded `endOfWeek(new Date(), ...)`). `RecentAveragesCards.tsx`/`LoggingConsistencyHeatmap.tsx` now pass `effectiveDateFor(new Date(), dayStartTime)` through to `recentAverages`/`recentAverageWindowRange`/`loggingConsistencyWeeks`/`loggingConsistencySummary`. `useChartPeriodPager.ts` (shared by all 6 Dashboard trend charts) now reads `useDayStartStore` itself and defaults to the day-start-adjusted date when its own `today` param is omitted. `CalendarView.tsx`'s cosmetic today-cell marker also switched from `isToday(day)` to a day-start-aware comparison. Closed 2026-08-07 **without on-device confirmation** at the user's request — validation steps (needs a non-midnight day-start time, checking the midnight-to-day-start window) judged too complex to walk through right now; user will reopen if a day-start-related Dashboard issue comes up |

---

## Tier 128 — Lint/tooling gap found while implementing #307 (2026-08-08)

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#646](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/646) | ✅ Done | `eslint` scans generated `android/`/`ios/` build output, breaking `npm run lint` after a native build | `eslint.config.js` only ignored `dist`; a real local `./gradlew.bat assembleDebug` build produces `android/app/build/.../native-bridge.js` on disk, which `eslint .` then walked and choked on (a vendored eslint-disable comment referencing a rule not loaded for plain `.js` files). Fixed by adding `android`/`ios` to the `ignores` array. No user-facing change |
| [#650](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/650) | ✅ Done | History: "Edit this day" button doesn't navigate to that day | Root cause: by design since #48, the button only switched History's own List view to a filtered single day rather than leaving the page. Now navigates to the Day screen for that date via `?date=` — the same deep-link `TodayScreen` already reads (#200), not a new mechanism. `HistoryScreen.tsx`'s `editDayFromCalendar`. Confirmed working on-device 2026-08-08 |
| [#649](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/649) | ✅ Done | PWA: "update available" banner keeps reappearing even after reloading | Real root cause found after reopening (the #211-explanation was insufficient — confirmed live the user's client stayed on v604 through 3 newer deploys and several explicit reloads over 45+ minutes; confirmed via `WebFetch` that the live `version.json` correctly reports the latest commit, so the server side was never the problem). `reloadForUpdate()` previously trusted the existing service worker to gracefully self-update (`registration.update()` + bounded wait for `controllerchange`), which depends on the CDN serving fresh `sw.js` bytes on that specific request — rewritten to unconditionally unregister every SW registration and clear every cache before reloading instead. Confirmed working on-device 2026-08-08 |
| [#648](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/648) | ✅ Done | Custom `ThemeBridgePlugin` (#308) duplicates Capacitor 8's built-in `SystemBars` plugin | Removed `ThemeBridgePlugin.java` and `@capacitor/status-bar` entirely — `src/shared/native/nativeChrome.ts` now calls `@capacitor/core`'s built-in `SystemBars.setStyle()` (no separate install, cross-platform, one call themes both bars). Left `insetsHandling` at its default rather than `'disable'`: that would also remove the plugin's real inset-passthrough/keyboard-padding logic, not just the CSS-fallback injection that raced the console error — not worth the regression risk to #308's confirmed-working safe area behavior. Confirmed working on-device 2026-08-08 |
| [#652](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/652) | ✅ Done | PWA offline support broken — Safari can't open the page without a connection | **Critical, reported live**: iOS Safari offline showed "can't open the page," no cached app shell at all. Root cause: #649's `reloadForUpdate()` rewrite made it unconditionally destructive (unregister every SW + clear every cache), but `usePullToRefresh.ts` calls it on *every* pull gesture regardless of whether an update exists — a routine pull-to-refresh was wiping the entire offline precache every time. Fixed by splitting into `reloadForUpdate({ force: true })` (only `AppUpdateBanner`'s Reload button, where an update is confirmed — keeps #649's fix) vs. the default (pull-to-refresh, reverted to the original gentle `registration.update()` + bounded wait, never destroys existing SW/caches). Confirmed working on-device 2026-08-08 — screenshot showed the app fully functional offline with the offline banner visible, and the "update available" banner no longer loops (#649 stays fixed) |
| [#647](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/647) | ✅ Done | Today date-navigator row: Date input renders smaller than arrows/Today button on Android | Root cause: Chromium honors this input's inherited `h-8` base height, unlike WebKit which ignores a plain `height` class regardless of value (only ever clips when paired with `overflow-hidden`, per #420's history). First fix (`h-[2.625rem]` gated to `Capacitor.getPlatform() === 'android'`) was too narrow — desktop Chrome still broken. Second fix (applied unconditionally, reasoning WebKit would no-op it) closed as validated, then **reopened**: broke real iOS Safari/PWA — an explicit height isn't a no-op on WebKit even matching its own natural size, unlike Chromium (reported live with screenshots, input rendered taller than the buttons). Third fix engine-gates via `isWebKitEngine` (`CSS.supports('-webkit-touch-callout', 'none')` feature-detect, not UA-sniff): Chromium/Blink gets the override, WebKit stays fully unconstrained. Confirmed working on-device (Android + real iOS Safari) 2026-08-08 |
| [#651](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/651) | ✅ Done | Android: hardware/gesture back button always closes the app, regardless of page | Root cause: `AppShell.tsx`'s 5 top-level tabs all use `replace` (#309), so `canGoBack` stays false on every tab, not just Today — reported live as "exits from every tab," expected behavior per standard bottom-nav convention (YouTube/Instagram etc.): back returns to the home tab (Today) first, only exits from there. Two false starts first: an `enableOnBackInvokedCallback` manifest flag (reverted, didn't fix it and wasn't the actual regression source — the bug reproduced even on the original #309 commit in isolation) and misreading a MIUI `LauncherFsGestureCompat` log line as a gesture-nav bypass. Real fix: `backButtonHandler.ts` now calls `router.navigate('/')` when `canGoBack` is false and not already on `/`, only calling `App.exitApp()` from Today itself. Confirmed working on-device 2026-08-08 |
| [#653](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/653) | ✅ Done | Android splash screen: turtle icon looks elongated/stretched | Reported live with a screenshot after #311's own "confirmed correct" splash. Root cause: `styles.xml`'s `AppTheme.NoActionBarLaunch` set `android:background` directly to the raw `@capacitor/assets`-generated `@drawable/splash` bitmap, which defaults to `Gravity.FILL` (non-uniform stretch to exact window bounds) — since each density bucket's bitmap targets a fixed reference aspect ratio that rarely matches a real device's screen exactly, the circular badge stretched into an oval. Fixed with a new `drawable/splash_screen_bg.xml` wrapper (`android:gravity="center"`) so the bitmap draws at native size instead of stretching; survives future `capacitor-assets generate` reruns since it only touches `@drawable/splash`, not the wrapper. Confirmed working on-device 2026-08-08 |
| [#654](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/654) | ✅ Done | About screen: move Release notes section directly under the version number | Reported live with an annotated screenshot — "Version N" and the collapsible "Release notes" section sat far apart (description/privacy text between them). Release notes card moved into the leading cards group, directly under the Version card (`AboutScreen.tsx`). Confirmed working on-device 2026-08-08 |
| [#655](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/655) | ✅ Done | About screen: merge Version and Release notes into one card | Follow-up to #654. Implemented, scope grew live during the session: single `Card` combines the title as `{releaseNotes} · {currentVersion}` (`AboutScreen.tsx`), and the separate "Show release notes" text button was replaced by an icon-only `ChevronDown`/`ChevronUp` toggle in the card header (`CardAction`) next to that title — `ReleaseNotesSection.tsx` is now a dumb list, expand/collapse state lifted to `AboutScreen`. Confirmed working on-device 2026-08-09 |
| [#657](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/657) | ✅ Done | Android Health Connect: steps sync | Reopened then validated on-device 2026-08-11 — see Tier 132 archive. |
| [#656](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/656) | ✅ Done | Android Health Connect: weight sync (foundation) | Reopened then validated on-device 2026-08-11 — see Tier 132 archive. |
| [#658](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/658) | ✅ Done | Android Health Connect: sleep sync | Reopened then validated on-device 2026-08-11 — see Tier 132 archive. |

---

## Tier 129 — Editable goal window end date (2026-08-09)

_User reported live: their goal window always runs Tuesday→Monday (an artifact of #135's save-time-anchored `weekStart`), but they want Monday→Sunday. Design forked between wiring into the existing (separate) "Week starts on" setting vs. a plain editable end-date field on the goal form; resolved via `AskUserQuestion` — the user chose the editable field specifically because it touches no existing behavior (`weekStart` computation, `weekStartStore`) at all._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#659](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/659) | ✅ Done | Goal: let the user edit the weekly window's end date | Implemented — new optional `Goal.weekEnd`; every window-end read site (`goalWindowProgress`, `goalCoveringDate`, `goalWindowAverages`, GoalForm/GoalScreen/TodayScreen/PastTargetsList window labels, the restart-availability check) now prefers it over the `weekStart+6` default (`goalWeekEnd`) when set. `GoalForm.tsx` gained an "Ends on" date field (native `<input type="date">`, `min` bound to the window's own start, same pattern as `DeleteRangeSection`'s date-range pair — no separate Zod cross-field validation), prefilled via `defaultWeekEndDate` in `goalFormMapping.ts` so an untouched save round-trips to the exact same default. Confirmed working on-device 2026-08-09 |
| [#660](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/660) | ✅ Done | Body Composition inputs: unclear which label belongs to which input | Implemented — `DailyEntryFormMorning.tsx`'s Body Composition edit grid (Мышечная масса/Висцеральный жир/Вода в организме/Костная масса/Процент жира). Root cause: each label span reserves a fixed `min-h-8` (2 lines' worth) so same-row inputs stay aligned regardless of wrap (#446), but a single-line label's text sat at the *top* of that box, leaving leftover space between the label text and its own input that read as roughly the same size as the gap to the next field. Fixed with `flex items-end` on the label spans (bottom-aligns the text against its own input, no leftover only when the label doesn't wrap) plus `gap-y-3` → `gap-y-4` on the grid for a clearer next-field gap. Scope confirmed via `grep min-h-8` — this pattern is unique to Body Composition's vertically-stacked 2-col/3-row grid; Sleep and Body Measurements are single-row/side-by-side and don't have the ambiguity. Confirmed working on-device 2026-08-09 |

---

## Tier 130 — Food sharing, live bug report, and nutrient encouragement (2026-08-09)

_User request: when a food isn't in the barcode database and gets manually added, let another user who eats the same food receive it instead of re-entering it manually. User initially asked about Bluetooth; confirmed via `AskUserQuestion` that raw Web Bluetooth isn't viable (browsers can only act as BLE central, not peripheral — two instances of this PWA can't pair directly), so scoped to OS share sheet (`navigator.share`, whose Android sheet includes Nearby Share over Bluetooth/Wi-Fi Direct) plus QR code scan-to-import (reusing #307's camera/barcode-scanning code) as the two realistic mechanisms, both to be built. User's "can we support PWA?" was about the sharing feature working within the PWA itself (not native-only), not about PWA support in general (already long-standing) — clarified via a follow-up comment on #661, since both mechanisms are standard web APIs with no dependency on #304's native track. #662 filed same day from a live on-device screenshot, unrelated to food sharing._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#662](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/662) | ✅ Done | Goal-achieved and goal-renewal-reminder cards contradict each other; renew button disabled | Root cause: `showGoalRenewalReminder` (TodayScreen.tsx) used `today >= weekEnd`, one day earlier than `goalWindowHasEnded`'s `today > weekEnd`, which gates both the target-met banner and the renew button (GoalForm.tsx's `activeWindowEnded`). On the window's exact last day this made the reminder card appear while the banner was still correctly showing and the button still correctly disabled. Fixed by having the reminder card reuse `goalWindowHasEnded` directly, so all three agree the window isn't over until the day after `weekEnd`. Confirmed working on-device 2026-08-09 |
| [#663](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/663) | ✅ Done | Encouraging micro-notifications for nutrient-rich meals (protein, fiber, vitamins) | `useNutritionFactsStore` + `evaluateMealNutritionFacts` / `evaluateDayNutritionFacts` (cited thresholds; vitamins/variety/streaks deferred — no vitamin data). Day-screen card (`todayNutritionFacts` eye toggle) + inline praise on Add meal; once-per-day-per-fact via Set. Initially shipped off by default; flipped **on by default** after on-device validation (persist key bumped to `turtle-steps-nutrition-facts-v2` so earlier-persisted off also resets). Confirmed working on-device 2026-08-09 |
| [#665](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/665) | ✅ Done | RU (and possibly EN) target-met copy reads as if the deadline already passed on the window's last day | Follow-up to #662. Fixed copy only (boundary logic already correct): RU `targetMetBanner` / `celebrationDescription` / `activeGoalReachedNudge` now say "держитесь до конца {weekEndDate}"; EN parallel strings use "through" instead of "until" so the window's last day still reads as included. Confirmed working on-device 2026-08-09 |
| [#664](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/664) | ✅ Done | Compare-to-yesterday/30-day arrow indicators for daily input fields (weight, steps, sleep, body composition) | Implemented — live arrow+text under the field while editing (≈300ms debounce), color-coded per-field (steps/sleep/muscle/bone/water: green=up; weight/visceral fat/fat%: green=down); disappears on save, replaced by ⓘ next to the label with tooltip (vs prior day + vs exactly 30 days ago). When yesterday lacks that field, falls back to the most recent prior entry and names that date. Scope: listed daily metrics only (no calories/macros). Settings toggle `useEntryComparisonStore` (on by default, local-only). Confirmed working on-device 2026-08-09 |
| [#661](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/661) | ✅ Done | Share manually-added foods between users (share sheet + QR code) | Implemented — share payload (`sharedFoodPayload.ts`) encodes name + optional brand/barcode/serving + absolute macros + per-100g rates + named servings into a `?shareFood=` deep link (base64url, no server). Settings → Meal items: Share on each row opens OS `navigator.share` + QR (`QRCodeWriter`); "Import shared food" scans QR (reuses #307 scanner in `qr` mode) or pastes a link. Receiver always reviews/edits first; barcode-then-normalized-name match offers Update existing / Skip (no silent duplicate). Brand is review-only (MealItem has no brand field). Confirmed working on-device 2026-08-09 |

---

## Tier 131 — Live feedback (2026-08-10)

_Live bug reports from the app, filed as reported._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#669](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/669) | ✅ Done | Day page: saving an empty weight value displays "не число" (NaN) instead of being blocked | Root cause: `weightSchema` is `.optional()` (a day can legitimately go untracked), so `saveWeight()`'s `safeParse` treated an empty field as a *valid* clear — it persisted `weightKg: undefined` and flipped to read-only display mode, which then rendered `formatExactNumber(undefined)`; `Intl.NumberFormat` formats that as literal "NaN" (ru: "не число"). Fixed by rejecting `result.data === undefined` in `saveWeight()` specifically (`useDailyEntryFormState.ts`) — shows the existing "Invalid value" error and stays in edit mode instead of saving. Confirmed working on-device 2026-08-10 |
| [#666](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/666) | ✅ Done | Goal page: past-goal weight values rounded to 1 decimal, losing precision | Root cause: `PastTargetsList.tsx`'s baseline/current weigh-in line used `formatNumber` (defaults to 1 decimal) instead of `formatExactNumber` (entered precision, up to 2 decimals) — the target-per-week figure on the same row already used `formatExactNumber` correctly. Fixed to match. Confirmed working on-device 2026-08-10 |
| [#668](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/668) | ✅ Done | Goal setup: no way to delete the current goal, only edit it | Root cause: `GoalRepository.deleteGoal(id)` already existed but only for past-goal history (#174, via `PastTargetsList`/`usePastGoals`) — its own doc comment noted "deleting the currently active goal is not a supported use case (there's no UI path to it)". Added a `deleteGoal()` action to `goalStore.ts` (calls the same repository method with the active goal's id, then clears `goal` to `null`), a `Trash2` button in `GoalForm.tsx`'s read-only current-goal view (next to Edit), and an `onDelete` prop threaded from `GoalScreen.tsx`. Confirmation uses the same two-step inline-card pattern as `showDiscardConfirm` already in this file (and `PastTargetsList`/`MealList`/`EntryRow` elsewhere) — reuses `t.history.confirmDeleteYes/No`, new `t.goal.deleteGoalLabel`/`confirmDeleteGoalLabel` strings. Confirmed working on-device 2026-08-10 — but the resulting post-delete screen (empty create-goal form) was disliked; follow-up filed as #674. |
| [#674](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/674) | ✅ Done | Follow-up from #668: deleting the current goal drops into an empty create-goal form instead of a view-mode state | `justDeletedGoal` snapshot keeps view-mode summary when store goal is null; Delete hidden after delete; discard resets `isEditing` when no existing goal. Stack pop refined in #677. Confirmed working on-device 2026-08-10. |
| [#677](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/677) | ✅ Done | Regression from #674: delete active goal should pop stack to previous goal | Stack UX: delete pops top; previous goal shows immediately + after refresh. `deleteGoal` removes active then `getActiveGoal()` → previous; GoalForm prefers `existingGoal` over deleted snapshot (snapshot only when stack empty, #674). Confirmed working on-device 2026-08-10. |
| [#670](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/670) | ✅ Done | Day page: allow deleting a weight entry (today or any date), with confirmation modal | Implemented in `DailyEntryFormMorning.tsx`/`useDailyEntryFormState.ts` — a Trash2 button (display mode, next to Pencil; and edit mode, next to Cancel/Save) opens a two-step inline confirm, matching the existing inline confirmDelete pattern already used by `MealList.tsx`/`EntryRow.tsx`/`PastTargetsList.tsx` (muted label + destructive "Delete"/ghost "Cancel", reusing the generic `t.history.confirmDelete*` strings) rather than introducing a `Dialog`-component modal this codebase doesn't otherwise use for delete confirmations. Shared by both Today (`DailyEntryFormMorning` directly) and History (`EntryRow`'s `alwaysEditable` inline edit), satisfying "today or any date" from one component. Confirming clears `weightKg` and reopens an empty editable field — found and fixed a real react-hook-form gotcha along the way: a plain `setValue(field, undefined)` on a `register()`-bound input that's currently unmounted (display/confirm mode render no `<Input>` at all) does **not** survive the field remounting back into edit mode — the uncontrolled input silently falls back to its original `useForm({ defaultValues })` value instead of showing empty, which would have reintroduced #669's NaN bug on delete. Confirmed with an isolated repro test; fixed by using `reset({ ...getValues(), weightKg: undefined })` instead, which re-baselines `defaultValues` itself (what the remounted input's ref sync actually reads from). Confirmed working on-device 2026-08-10 |
| [#672](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/672) | ✅ Done | Follow-up from #670: delete-weight Trash icon doesn't appear until page refresh after saving a new weight | Root cause: `useDailyEntryFormState.ts`'s `canDeleteWeight`/`canCancelWeightEdit` derived straight from `initialValues.weightKg`, and `initialValues` is `useMemo`'d with an empty dep array — frozen at mount, never re-synced after a save made later in the same session. Fixed by tracking a new `hasSavedWeight` state instead, updated live by `saveWeight()` (→ true) and `confirmDeleteWeight()` (→ false) rather than re-derived from the stale prop snapshot. Same root cause as #673 — both fixed by this one change. Confirmed working on-device 2026-08-10 |
| [#673](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/673) | ✅ Done | Follow-up from #670: confirming weight deletion doesn't actually delete the entry | Same root cause as #672 (frozen `canDeleteWeight`/`canCancelWeightEdit`) — after a delete, both stayed stuck `true`, so the reopened edit-mode input kept showing a live Trash button and a Cancel that would revert straight back to the just-deleted value, reading as "delete didn't work" even though `persist()` had already written the deletion. Already fixed by #672's `hasSavedWeight` commit; this row only adds its own regression test confirming Delete/Cancel both correctly disappear post-delete, no separate production code change. Confirmed working on-device 2026-08-10 |
| [#680](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/680) | ✅ Done | CI: GoalScreen #147 test still asserts pre-#678 Past Targets behavior | Deploy failed after #678: GoalScreen #147 test still expected no Past Targets for a concluded sole goal. Updated the assertion to match #678 (`pastGoals` includes the concluded active goal). Test-only. Closed 2026-08-10 — user confirmed build is green; going forward, do not file a separate GitHub issue for deploy/CI fallout from a product change (fix as a follow-up commit under the parent issue instead). |
| [#679](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/679) | ✅ Done | Day page: weekly goal card missing starting weight ("от X кг"), shown correctly on Goal page | Day weekly-target card lacked GoalScreen's `useLatestWeight` fallback when baseline snapshot/weekStart weigh-in missing. Confirmed working on-device 2026-08-10. |
| [#667](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/667) | ✅ Done | Weekly goal reached on window's last day: celebration + new-goal unlock wrongly deferred to next day | Closed 2026-08-10 without end-of-week on-device check (user can't validate until weekEnd). Will reopen if it still reproduces then. |
| [#671](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/671) | ✅ Done | Follow-up from #667: starting a new goal on a last-day reach overlaps the old goal's window by one day | Closed 2026-08-10 without end-of-week on-device check (user can't validate until weekEnd). Will reopen if it still reproduces then. |
| [#675](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/675) | ✅ Done | Goal card: no baseline weight shown when a new goal's start day has no weigh-in yet | GoalScreen weekly-target card falls back to `useLatestWeight` when baseline is undefined. Confirmed working on-device 2026-08-10. |
| [#682](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/682) | ❌ Duplicate | Past Targets: Aug 4–9 goal marked not reached despite Aug 8 weigh-in meeting 0.2 kg target | Duplicate of #681 — closed 2026-08-10 in favor of #681. |
| [#681](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/681) | ✅ Done | Past Targets shows Aug 4–9 goal as not reached though weight on Aug 8 met the 0.2 kg target | Bad baseline («от 58,75» vs Day 4 Aug 58,85), not sticky reach. `resolveBaselineWeightKg` prefers weekStart weigh-in over frozen prior-day snapshot; keep `finalTargetMet` for Past Targets. Confirmed working on-device 2026-08-10. |
| [#678](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/678) | ✅ Done | Past Targets should include the active goal once its window has concluded, even before a new goal is set | `pastGoals()` includes the most-recent goal once `goalWindowConcluded`. Confirmed working on-device 2026-08-10. |
| [#683](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/683) | ✅ Done | Do not restrict goal start date; warn on overlap with previous goal | Starts on always editable; soft overlap warning added but not appearing on-device when start is before previous goal end — follow-up #685. Confirmed start-date freedom on-device 2026-08-10. |
| [#684](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/684) | ✅ Done | Food library: sort by title (A–Z / Z–A) and by date added | Settings → Dishes sort select (title A→Z/Z→A, date added newest↔oldest); preference in `useMealLibrarySortStore`. Confirmed working on-device 2026-08-10. |
| [#685](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/685) | ✅ Done | Follow-up from #683: goal start overlap warning missing; show in orange | Soft warning checks active+past goals; orange styling. Confirmed working on-device 2026-08-10. |
| [#686](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/686) | ✅ Done | Regression: Start a new goal stays enabled while current goal window is still in progress | Restored mid-window disable (#639/#667); regression from #683. Confirmed working on-device 2026-08-10. |
| [#676](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/676) | ✅ Done | Goal card: baseline weight shifts when the start-day weight is logged after the goal is set | Snapshot-first `resolveBaselineWeightKg` restored after #681 regression; HARD LOCK + CLAUDE.md. Confirmed working on-device 2026-08-10. |
| [#687](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/687) | ✅ Done | Android glance widget: richer today fields (kcal, steps, food) | Confirmed on-device 2026-08-10: remaining kcal, steps, food, day-note indicator. |
| [#688](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/688) | ✅ Done | Android glance widget: turtle mark and design-mood polish | Confirmed on-device 2026-08-10: turtle icon + Pond-mood colors. |

---

## Tier 132 — Regression / CI hardening + live UX (2026-08-11)

_iOS waits on a Mac; Android Play path waits on #316. Meanwhile: goal-lifecycle Vitest hard-lock pack, Playwright multi-screen goal flows, survey-doc housekeeping, live Day-screen UX. Health Connect reopen + refresh issues for this day closed as validated on-device 2026-08-11._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#689](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/689) | ✅ Done | Goal lifecycle hard-lock / regression pack | `goalLifecycleHardLock.test.tsx` + save-time baseline helper; validated 2026-08-11. |
| [#690](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/690) | ✅ Done | E2E: goal baseline + Past Targets multi-screen flows | `e2e/goal-flows.spec.ts`; validated 2026-08-11. |
| [#691](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/691) | ✅ Done | Day screen: «Add another meal» when day has no meals | Conditional empty-day vs with-meals copy; validated on-device 2026-08-11. |
| [#692](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/692) | ✅ Done | Day screen: Copy yesterday meals is oversized / rarely used | Settings opt-in default off; validated on-device 2026-08-11. |
| [#656](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/656) | ✅ Done | Android Health Connect: weight sync (foundation) | Confirmed on-device 2026-08-11 with HC-native sources (weight sync). |
| [#657](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/657) | ✅ Done | Android Health Connect: steps sync | Confirmed on-device 2026-08-11 (`syncRecentSteps`). |
| [#658](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/658) | ✅ Done | Android Health Connect: sleep sync | Confirmed on-device 2026-08-11 (`syncRecentSleep`). |
| [#693](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/693) | ✅ Done | Health Connect weight sync: allow refreshing when today's weight is already set | Confirmed on-device 2026-08-11 — Sync overwrites today's weight. |
| [#694](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/694) | ✅ Done | Health Connect weight sync: sync / refresh past days, not only today | Confirmed on-device 2026-08-11 — Sync pulls last 7 days. |
| [#695](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/695) | ✅ Done | Barcode scanner: manual input clipped at bottom when still-scanning message shows | Confirmed on Android 2026-08-11 — manual entry stays usable when still-scanning tip shows. |

---

## Tier 133 — Live feedback (2026-08-12)

_Live report: body-composition Overview chart is hard to read when all series are shown together; iOS splash turtle missing/too small on cold launch._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#696](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/696) | ✅ Done | Allow graph customization for body composition | Per-series line/bar/dots on body composition chart; confirmed on-device 2026-08-12. |
| [#697](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/697) | ✅ Done | iOS splash: turtle logo too small / looks missing; unassigned Splash assets | SplashLogo + Cap splash hold; confirmed on-device 2026-08-12 — centered turtle on white cold launch. |

---

## Tier 134 — Security + live feedback (2026-08-13)

_Logged while blocked on Apple Developer enrollment. Library CVEs via `npm audit` / Dependabot (#698–#701), then own-code hardening (#702–#704). Full tree had 27 findings; production-only had 5. Do **not** `npm audit fix --force`. Explicitly **not** filed: virus scanning of imports, DOMPurify on every text field, blocking images in meal-name inputs (plain text; no HTML-render sink today). Also live UI feedback from the same day (#707)._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#698](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/698) | ✅ Done | Upgrade react-router-dom past the RSC CSRF advisory | Confirmed on-device 2026-08-13 — navigation still works after 7.18.2. |
| [#699](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/699) | ✅ Done | Patch brace-expansion in the production lockfile | Confirmed on-device 2026-08-13 — Excel export still works after audit fix. |
| [#700](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/700) | ✅ Done | Resolve exceljs uuid advisory without downgrading exceljs | Confirmed on-device 2026-08-13 — Excel export still works with uuid override. |
| [#701](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/701) | ✅ Done | Triage Capacitor CLI and other devDependency advisories | Confirmed on-device 2026-08-13 — prod audit clean; remaining dev advisories accepted as documented. |
| [#702](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/702) | ✅ Done | Enable GitHub CodeQL for our TypeScript | Confirmed on-device 2026-08-13 — CodeQL scans appear under Security → Code scanning. |
| [#703](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/703) | ✅ Done | Cap import file size before parsing JSON, zip, and Excel | Confirmed on-device 2026-08-13 — normal imports work; oversized files rejected. |
| [#704](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/704) | ✅ Done | Add a Content-Security-Policy without breaking the theme script | Confirmed on-device 2026-08-13 — cold load, theme, import/export, PWA update OK with CSP. |
| [#706](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/706) | ✅ Done | Fix CodeQL alerts in exportMarkdown and vite.cspPlugin | Confirmed on-device 2026-08-13 — CodeQL alerts cleared. |
| [#707](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/707) | ✅ Done | Show sleep vs-yesterday delta as hours and minutes, not decimal hours | Confirmed on-device 2026-08-13 — sleep deltas use h/m, not decimals. |
| [#708](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/708) | ✅ Done | Dashboard graphs must not silently disappear when empty | Confirmed on-device 2026-08-13 — empty cards stay visible. Follow-up: [#710](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/710) (day-pair calories↔weight). |
| [#709](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/709) | ✅ Done | Settings: list all Dashboard graphs with show/hide toggles | Confirmed on-device 2026-08-13 — Settings catalog toggles match Dashboard eye hide/show. |
| [#710](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/710) | ✅ Done | Calories vs weight: use previous-day calories (day-pair), not weekly averages | Confirmed on-device 2026-08-13 — day-pair card works. Follow-ups: [#711](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/711) (tooltip width/wrap), [#712](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/712) (tap misses tooltip). |
| [#711](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/711) | ✅ Done | Correlation tooltip: max-width and wrap long day notes | Confirmed on-device 2026-08-13 — wrap/max-width OK. |
| [#712](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/712) | ✅ Done | Correlation scatter: tap sometimes fails to open tooltip | Confirmed on-device 2026-08-13 — tap opens tooltip. Follow-up: [#713](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/713) (dismiss/close). |
| [#713](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/713) | ✅ Done | Correlation tooltip: dismiss after click (close control or tap-away) | Confirmed on-device 2026-08-13 — ✕ / tap-away dismiss works. |
| [#714](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/714) | ✅ Done | Late-meal correlation: post-midnight meal loses to earlier evening time | Confirmed on-device 2026-08-13 — 01:22 wins over 19:41 with day-start. |
| [#715](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/715) | ✅ Done | Add food: portion weight change must rescale kcal/macros; keep per-100g as source of truth | Confirmed on-device 2026-08-14 — portion weight rescales from per-100g; tabs stay clear. |

---

## Tier 135 — Sync a day's log to another copy (2026-08-14)

_Closed rows only._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#738](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/738) | ✅ Done | Hide day-sync behind a Settings toggle (off by default) | Store shipped. Copy rewritten to **day log**, not a meal. Confirmed on-device 2026-08-15 |
| [#722](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/722) | ✅ Done | Show day-snippet QR on the send sheet | Same URL as copy/share. Over QR budget → copy/share + explanation. Confirmed on-device 2026-08-17 |
| [#724](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/724) | ✅ Done | iOS: open day snippet from share sheet / URL | `turtlesteps://` + `appUrlOpen` → same confirm as #721. Confirmed on-device 2026-08-17 |
| [#721](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/721) | ✅ Done | Receive day snippet (paste, deep link, not full backup) | Confirm shell; `?shareDay=` does not run Epic 8 backup import. Confirmed on-device 2026-08-17 |
| [#717](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/717) | ✅ Done | Epic: Sync a day's log to another copy (Day refresh + clipboard / share / QR) | Tracking. Children #738 + #718–#724 shipped. Confirmed on-device 2026-08-17 |
| [#718](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/718) | ✅ Done | Day-entry snippet envelope (encode/decode) | `kind: 'day'` + compact `DailyEntry` on `shareDay`. Confirmed on-device 2026-08-17 |
| [#719](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/719) | ✅ Done | Apply day snippet: confirm, fill blanks, ask before overwrite | Fill empty; confirm overwrite; append meals; never wipe the day. Confirmed on-device 2026-08-17 |
| [#720](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/720) | ✅ Done | Day screen: refresh control + what-to-send sheet | Toggle off → no icon. Whole day. Copy/share. Confirmed on-device 2026-08-17 |
| [#723](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/723) | ✅ Done | Scan day-snippet QR (reuse #661, photo fallback) | Send sheet Scan QR + photo. Food QR is not applied as a day. Confirmed on-device 2026-08-17 |

---

## Tier 136 — UI consistency (2026-08-14)

_Closed rows only._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#739](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/739) | ✅ Done | Add dish name: caret sometimes shifted from typed text (iOS) | Fullscreen dialog `transform-none`; dish field id/name not “name”; autocomplete off. Confirmed on-device 2026-08-15 |
| [#732](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/732) | ✅ Done | One size for 100g/Portion tabs | Recipe + inline add now h-10 like the dish sheet. Settings chips untouched. Confirmed on-device 2026-08-15 |
| [#737](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/737) | ✅ Done | Chart overlay readability (bar opacity, series colors, legend alignment) | Bars 40% fill. Overlay protein uses --stat-protein. Body-comp uses --stat-* / --chart-bodyfat. Confirmed on-device 2026-08-15 |
| [#725](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/725) | ✅ Done | Unify date inputs to 48px (h-12) | Dashboard/Export/delete-range/Goal week dates now h-12. Day WebKit exception (#647) kept. Confirmed on-device 2026-08-15 |
| [#726](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/726) | ✅ Done | Grow Goal and Day-totals number fields to 48px | NumberInput default is now h-12; Input default stays h-8. Confirmed on-device 2026-08-15 |
| [#727](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/727) | ✅ Done | Food picker Add must use the xl footer CTA | size xl + w-full (#474). Recipe Save+Cancel lg left alone. Confirmed on-device 2026-08-15 |
| [#728](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/728) | ✅ Done | Align Goal and Add-metric primary actions with the footer-CTA rule | Used documented lg Save + ghost Cancel (RecipeEditor). Confirmed on-device 2026-08-15 |
| [#729](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/729) | ✅ Done | Grow leftover 28px macro grids (food list, recipes, inline add) | Food-list / recipe / dishes inline macros now h-12 2-col like the dish sheet. Confirmed on-device 2026-08-15 |
| [#730](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/730) | ✅ Done | Unify Add meal name/time/note heights with the dish sheet | Name/time/note now h-12. Close stays size-9 (#513). Confirmed on-device 2026-08-15 |
| [#731](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/731) | ✅ Done | One field-label recipe (shared Label) | Visible field labels use Label (text-sm font-medium). Hints/units stay muted. Confirmed on-device 2026-08-15 |
| [#733](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/733) | ✅ Done | Match Settings food-list dividers to meal cards | divide-foreground/15 like meal dishes (#464). Confirmed on-device 2026-08-15 |
| [#734](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/734) | ✅ Done | Goal mismatch banner: named warning token, not raw amber | Same muted notice as aggressive-pace (`border-border bg-muted`). Confirmed on-device 2026-08-15 |
| [#735](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/735) | ✅ Done | Pick one section-shell chrome (Card vs border-lg) | Two named chromes: number card (Card/StatCard) vs section-shell utility. Confirmed on-device 2026-08-15 |
| [#736](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/736) | ✅ Done | Use shared Textarea, TextField, and Select instead of one-offs | Dish note → Textarea. Unused TextField removed. Native Select for meal-library sort + correlation pickers. Confirmed on-device 2026-08-15 |
| [#716](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/716) | ✅ Done | Audit UI consistency (button sizes, inputs, forms) | Investigation delivered. Tracking parent for #725–#737. Confirmed on-device 2026-08-17 |

---

## Tier 137 — Live feedback (2026-08-15)

_On-device: the Day header circular-arrows control (#720) reads as page refresh, not day-log share/send._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#740](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/740) | ✅ Done | Day screen: replace refresh icon (looks like page reload) | Share2 (same as food-share / send sheet), not RefreshCw. Confirmed on-device 2026-08-15 |

---

## Tier 138 — Live feedback (2026-08-16)

_On-device and Chrome localhost: opening the day-log send sheet blinks, then the app freezes._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#741](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/741) | ✅ Done | QR modal blinks when opened, then the app freezes | Send sheet snapshot + stable snippet `createdAt`. Confirmed on-device 2026-08-17 |

---

## Tier 139 — Live feedback (2026-08-17)

_Zepp screenshot OCR (#742), CSV/export completeness, Day delete/icon consistency, AutoSleep screenshot fill, Settings opt-out for reading from images, Body composition display layout, Sleep icon placement, and sleep export format._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#749](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/749) | ✅ Done | Separate Settings toggles for Zepp and AutoSleep screenshot fill | Confirmed on-device 2026-08-17 — per-source What-to-track toggles (default on). |
| [#747](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/747) | ✅ Done | #742 follow-up: Russian Zepp screenshot leaves muscle and bone empty | Confirmed on-device 2026-08-17 — RU goals screenshot fills muscle/bone; August not April. |
| [#742](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/742) | ✅ Done | Fill body composition from a Zepp Life screenshot | Confirmed on-device 2026-08-17 — pick screenshot → confirm five fields → save. Zip import unchanged. |
| [#745](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/745) | ✅ Done | Add trash to delete sleep and body composition, with the same confirm as weight | Confirmed on-device 2026-08-17 — Trash + inline Yes/No on Sleep, Body composition, and Body measurements. |
| [#752](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/752) | ✅ Done | Sleep display: move action icons to the title row (match Body composition) | Confirmed on-device 2026-08-19 — ImageUp / Pencil / Trash on the `Сон` header row; duration card is text only. |
| [#751](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/751) | ✅ Done | Export sleep as hours and minutes, not decimal hours | Confirmed on-device 2026-08-19 — CSV/Excel/Markdown and AutoSleep confirm use h+m; JSON backup stays numeric. |
| [#750](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/750) | ✅ Done | Body composition display: move icons to the title row so the five readings fit | Confirmed on-device 2026-08-19 — screenshot / pencil / trash on the title row; #515 grid full width below. |
| [#748](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/748) | ✅ Done | Fill sleep and deep sleep from an AutoSleep screenshot | Confirmed on-device 2026-08-19 — ImageUp on Sleep; Today 10h 33m + deep 3h 26m; wake date Monday of SUNDAY 16 → MONDAY 17. |
| [#746](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/746) | ✅ Done | Day edit/delete icons: same order, gap, and sizing on weight and meals | Confirmed on-device 2026-08-19 — Pencil then Trash, `gap-3` on both pairs; morning `icon-xl`, meals `icon-sm`. |
| [#744](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/744) | ✅ Done | CSV, Excel, and Markdown exports should include only currently tracked fields | Confirmed on-device 2026-08-19 — unused What-to-track columns omitted; JSON backup stays complete. Follow-up [#754](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/754): meal time still missing in export. |
| [#743](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/743) | ✅ Done | CSV export is missing meals, foods, times, and other logged fields | Confirmed on-device 2026-08-19 — Daily Log + Meals table in CSV/Markdown. Meal time leftover is [#754](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/754). |

---

## Tier 140 — Live feedback (2026-08-18)

_On-device: Morning entries. Empty or 0 sleep/body composition Save should show Invalid value like Weight._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#753](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/753) | ✅ Done | Reject zero sleep and body composition (Invalid value like Weight) | Confirmed on-device 2026-08-19 — empty Save and typed 0 show «Неверное значение» like Weight; partial fill still allowed. |

---

## Tier 141 — Live feedback (2026-08-19)

_On-device after #744: foods are in the export; meal time is not._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#754](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/754) | ✅ Done | Export includes foods but not meal time | Confirmed on-device 2026-08-19 — CSV/Excel/Markdown Time matches Day (`effectiveTimeEaten`). JSON backup unchanged. |

---

## Tier 142 — Live feedback (2026-08-20)

_On-device: Day screen meal list order, and fasting window with an early day-start._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#755](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/755) | ✅ Done | Day screen lists 11:00 meal above 08:27 on the same day | Confirmed on-device 2026-08-21 — 08:27 lists before 11:00. Same 06:00 wrap cap as #756. |
| [#756](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/756) | ✅ Done | Early day-start: fasting window shows 33h instead of ~10h | Confirmed on-device 2026-08-21 — 22:54 → 08:27 is ~9.6h. `adjustForDayStart` wrap capped at 06:00. |

---

## Tier 143 — Live feedback (2026-08-24)

_On-device: English Zepp Life goals screenshot could not be read; AutoSleep History screenshots are not parsed yet._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#757](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/757) | ✅ Done | #742 follow-up: English Zepp goals screenshot with Bone mass first is not read | Confirmed on-device 2026-08-24 — Bone mass first / attention header fills the five body-composition fields. |
| [#758](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/758) | ✅ Done | Fill sleep from an AutoSleep History screenshot (not only Today) | Confirmed on-device 2026-08-24 — Asleep 5:10 / Deep 1:48. Scan took ~3 min (follow-up). |
| [#760](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/760) | ✅ Done | App is blank when there is no internet | Confirmed on-device 2026-08-24 — app opens offline after a prior online visit. |
| [#761](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/761) | ✅ Done | AutoSleep History screenshot fill takes about 3 minutes | Confirmed on-device 2026-08-25 — one OCR pass; scan is much quicker. |

---

## Tier 144 — Live feedback (2026-08-27)

_AutoSleep Today screenshot fill: total sleep OK, deep sleep wrong._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#762](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/762) | ✅ Done | Incorrectly reads deep sleep from AutoSleep Today screenshot | Confirmed on-device 2026-08-27 — deep sleep fills correctly (e.g. 3h 10m). |

---

## Tier 145 — Morning notes & eating reason (2026-08-28)

_Evening already has a day's note; add a matching morning note, opt-in and off by default. Same-day ask: optional per-meal "why am I eating" behind a toggle, then user-defined extra reasons._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#763](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/763) | ✅ Done | Add morning notes (opt-in, off by default) | Confirmed on-device 2026-08-28 — Settings → What to track → Morning; Day after Body composition. |
| [#764](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/764) | ✅ Done | Mark why you are eating (opt-in, off by default) | Confirmed on-device 2026-08-28 — Settings toggle, Add meal dropdown, Day card. |
| [#765](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/765) | ✅ Done | Custom eating reasons (Settings list → dropdown) | Confirmed on-device 2026-08-28 — custom labels in Settings appear in the Add-meal dropdown. |
| [#766](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/766) | ✅ Done | Settings: show built-in eating reasons and allow editing them | Confirmed on-device 2026-08-28 — built-ins in Your reasons (pencil only); display-label override, meals still store ids. |
| [#767](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/767) | ✅ Done | Settings: no way to edit a custom eating reason | Confirmed on-device 2026-08-28 — rename in place; matching logged meals update to the new label. |
| [#768](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/768) | ✅ Done | Settings: show a save icon while editing an eating reason | Confirmed on-device 2026-08-28 — Check while editing; tap commits and returns the row to view mode. |
| [#769](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/769) | ✅ Done | Add HALT eating reasons (Hungry, Angry, Lonely, Tired) | Confirmed on-device 2026-08-28 — Hungry is existing Hunger; added Angry, Lonely, Tired. |
| [#770](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/770) | ✅ Done | Settings: put Why am I eating and Your reasons in one block | Confirmed on-device 2026-08-29 — toggle + reasons in one block; list scrolls. |

---

## Tier 146 — Live feedback (2026-08-29)

_AutoSleep Today deep sleep (z-icon vs star), Zepp goals screenshot body composition, Why-am-I-eating multi-select, and meal-edit Done button clipping._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#771](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/771) | ✅ Done | AutoSleep Today screenshot fill: deep sleep 7h 10m instead of 45 minutes (z icon) | Confirmed on-device 2026-08-29 — Today screenshot fills the short z-icon deep-sleep time, not the star/quality hours. |
| [#772](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/772) | ✅ Done | AutoSleep Sleep Rating: use z-icon duration as deep sleep, not star/quality | Confirmed on-device 2026-08-29 — Sleep Rating uses the z-icon duration as deep sleep, not the star/quality hours. |
| [#773](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/773) | ✅ Done | Zepp goals screenshot: muscle mass filled with BMI, not Мышцы (order changes by goal status) | Confirmed on-device 2026-08-29 — muscle from Мышцы (not BMI), visceral fat 14. |
| [#774](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/774) | ✅ Done | Allow multi-select for Why am I eating? | Confirmed on-device 2026-08-29 — several reasons can stay selected on one meal. |
| [#775](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/775) | ✅ Done | Meal editing Done button is clipped until you scroll | Confirmed on-device 2026-08-29 — Done stays fully visible without scrolling. |

---

## Tier 147 — Live feedback (2026-08-30)

_Day page weekly-goal completed modal; barcode scanner focus; complete-week celebration re-offer; manual barcode on saved foods._

| [#1110](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1110) | ✅ Done | Apple Health sleep on Day does not match the 20–21 Oct night | Confirmed on-device 2026-10-22 — overlapping asleep intervals count once; a 7h 4m stage block inside an 8h 54m interval stays 8h 54m, with deep sleep at 45m. TestFlight build 14. |

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#776](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/776) | ✅ Done | Day: weekly-goal completed modal shows on Sunday before weight is logged | Closed 2026-08-30 without end-of-week on-device check (this week's complete modal was already dismissed before Sunday's weigh-in). Will reopen if it still appears before last-day weight next Sunday. |
| [#777](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/777) | ✅ Done | Barcode scanner stays unfocused too long — improve or switch library | Confirmed on-device 2026-08-30 — sharper rear-camera scan and periodic refocus (library not swapped). |
| [#778](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/778) | ✅ Done | Complete-week celebration: keep offering until the next goal is set | Confirmed on-device 2026-08-30 after #783 — can show again until the next goal; not on every app open. |
| [#779](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/779) | ✅ Done | Settings: manually add a barcode to a food that was saved earlier | Confirmed on-device 2026-08-30 — barcode field on existing foods. Persist-after-save is #784. |
| [#780](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/780) | ✅ Done | Settings food list: pencil should become save while editing | Confirmed on-device 2026-08-30 — pencil becomes a check in edit; tap saves. |
| [#781](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/781) | ✅ Done | Settings food list: add a brand field on an existing food | Confirmed on-device 2026-08-30 — brand field on existing foods; shown on the list when set. |
| [#782](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/782) | ✅ Done | Settings food list: expand the food name field while editing | Confirmed on-device 2026-08-30 — name uses the full row while editing. |
| [#783](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/783) | ✅ Done | Complete-week celebration: show only after saving weight, not on every app open | Confirmed on-device 2026-08-30 — modal after weight save, not on every app open. |
| [#784](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/784) | ✅ Done | Settings: barcode typed on an existing food does not stay after save | Confirmed on-device 2026-08-30 — unique barcode persists; if another food already has the code, the editor names that food instead of dropping it. |
| [#785](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/785) | ✅ Done | Settings: move a taken barcode onto this food, then open the other food | Confirmed on-device 2026-08-30 — move barcode here, then open the leftover food to delete it. |
| [#786](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/786) | ✅ Done | Settings: barcode-moved banner still offers to open a food after it is deleted | Closed 2026-08-30 without on-device check — no leftover-food-after-move scenario left to reproduce. Will reopen if the banner still appears after that food is deleted. |
| [#787](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/787) | ✅ Done | Settings: confirm before deleting a saved food | Confirmed on-device 2026-08-30 — trash asks to confirm; Cancel keeps the food. Past meals with that name stay. |
| [#788](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/788) | ✅ Done | Scan then edit creates a new food without the barcode instead of updating the existing one | Confirmed on-device 2026-08-30 — scan then edit updates that food in place instead of creating a barcode-less copy. |
| [#789](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/789) | ✅ Done | Settings: search saved foods by barcode | Confirmed on-device 2026-08-30 — typing barcode digits finds the food; placeholder says name or barcode. |
| [#790](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/790) | ✅ Done | Settings: clear icon on saved-foods search | Confirmed on-device 2026-08-30 — X in the search field clears the query. |
| [#791](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/791) | ✅ Done | Day: live timer since last meal (intermittent fasting) | Confirmed on-device 2026-08-30 — timer between last meal and Add meal; Settings toggle. |
| [#792](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/792) | ✅ Done | Day: show hours since previous meal on each meal card | Confirmed on-device 2026-08-30 — hours+minutes under each meal title; same Settings toggle as #791. |
| [#793](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/793) | ✅ Done | Day: since-last-meal on meal cards should look like a badge | Confirmed on-device 2026-08-31 — per-meal since-last-meal chip. Follow-up: drop the badge look and left-align under the meal name. |
| [#794](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/794) | ✅ Done | Day: fasting window as 13h 36m badge, not 13.6h | Confirmed on-device 2026-08-30 — hours+minutes on the Meals fasting-window note; bordered muted badge. |
| [#795](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/795) | ✅ Done | Day: save as CSV from the share sheet | Confirmed on-device 2026-08-31 — Save as CSV on the Day share sheet; one-day Daily Log CSV. |

---

## Tier 148 — Live feedback (2026-08-31)

_Day meal-card since-last-meal; nutrition notes on meals vs general card._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#796](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/796) | ✅ Done | Day: since-last-meal on meal cards should be plain text, not a badge | Confirmed on-device 2026-08-31 — plain text under the meal name, no chip border. |
| [#797](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/797) | ✅ Done | Day: put meal nutrition notes on that meal; drop the general notes card | Confirmed on-device 2026-08-31 — meal notes on that meal; day-level notes stay in the general card. |

---

## Tier 149 — Live feedback (2026-09-01)

_Morning-card action icons on Weight vs Sleep._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#798](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/798) | ✅ Done | Day: align edit/delete icons on Weight and Sleep morning cards | Confirmed on-device 2026-09-01 — Weight pencil/trash on the title row, stacked with Sleep. |

---

## Tier 150 — Live feedback (2026-09-02)

_Barcode scan filling Add dish with unrounded floating-point macros; typed nutrition decimals._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#799](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/799) | ✅ Done | Add dish: scanned food macros show too many decimal places | Confirmed on-device 2026-09-02 — scanned kcal/macros round instead of a long decimal tail. |
| [#800](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/800) | ✅ Done | Add dish: restrict kcal and macros to two decimal places | Confirmed on-device 2026-09-02 — kcal/macros cap at two decimal places. |
| [#801](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/801) | ✅ Done | Meal entry: share a dish with QR code and link, like Settings | Confirmed on-device 2026-09-03 — Share2 on each named dish opens the Settings share dialog. |
| [#802](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/802) | ✅ Done | Add meal: scan a food-share QR code or paste a share link | Confirmed on-device 2026-09-03 — scan/paste import appends the dish to the open meal and the food library. |

---

## Tier 151 — Live feedback (2026-09-03)

_Zepp screenshot confirm diffs; screenshot-fill icons need a discoverable explanation._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#805](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/805) | ✅ Done | Zepp screenshot confirm: show vs-yesterday diffs like manual body composition | Confirmed on-device 2026-09-03 — vs-yesterday arrows under each parsed field in the Zepp confirm dialog. |
| [#806](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/806) | ✅ Done | Screenshot-fill icons: explain what to upload (info or Capabilities) | Confirmed on-device 2026-09-03 — ⓘ next to each ImageUp plus a Daily logging item on Features. |
| [#807](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/807) | ✅ Done | Day: unify header icon spacing (edit/trash vs info) | Confirmed on-device 2026-09-03 — title-row screenshot / ⓘ / edit / trash share one tight gap. |

---

## Tier 152 — Live feedback (2026-09-04)

_Add dish caret misaligned (quantity, then after barcode scanner)._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#808](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/808) | ✅ Done | Add dish: caret sometimes misaligned in quantity field | Closed 2026-09-04 without on-device confirmation — intermittent; user asked to close for now. Reopen if the caret still sits off the letters. |

---

## Tier 153 — Live feedback (2026-09-05)

_Day date-navigator height regression._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#809](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/809) | ✅ Done | Day: date input shorter than arrows/Today button (regression of #647) | Confirmed on-device 2026-09-05 — date field matches the arrows/Today button again after restoring `py-1` on that field. |

---

## Tier 154 — Live feedback (2026-09-06)

_Meal name templates in Settings; Dashboard descriptive leaderboards._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#810](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/810) | ✅ Done | Settings: disable meal-name template Add until the field has text | Confirmed on-device 2026-09-07 — Add stays disabled until the template field has text. |
| [#811](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/811) | ✅ Done | Settings: meal-name templates should be editable | Confirmed on-device 2026-09-07 — pencil + check inline rename. |
| [#812](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/812) | ✅ Done | Dashboard: most-eaten-recently leaderboard (not a correlation) | Confirmed on-device 2026-09-08 — most-eaten-recently leaderboard on Overview. |
| [#813](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/813) | ✅ Done | Dashboard: Count \| kcal toggle on most-eaten-recently card | Confirmed on-device 2026-09-07 — Count \| kcal toggle on most-eaten-recently. |
| [#814](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/814) | ✅ Done | Dashboard: eating-reasons tally (last 7 / 30 days) | Confirmed on-device 2026-09-07 — eating-reasons tally for last 7 / 30 days. |
| [#815](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/815) | ✅ Done | Dashboard: when meals happened (time-of-day buckets) | Confirmed on-device 2026-09-07 — meal time-of-day buckets. |
| [#816](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/816) | ✅ Done | Dashboard: meal-name frequency recently (last 7 / 30 days) | Confirmed on-device 2026-09-07 — meal-name frequency for last 7 / 30 days. |
| [#817](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/817) | ✅ Done | Settings: leftover English meal-name templates should follow the UI language | Confirmed on-device 2026-09-07 — leftover English Breakfast/Lunch/Dinner/Snack follow the UI language. |

---

## Tier 155 — Live feedback (2026-09-07)

_Night food as its own Day card; Settings export/pin; Dashboard patterns; Dependabot._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#818](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/818) | ✅ Done | Day: night food as its own card, with reason, include in export | Confirmed on-device 2026-09-07 — own Night food card with remember + reason; follow-up to hide extras when No. |
| [#819](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/819) | ✅ Done | Settings: export range presets like my-money (week / month / year / all / custom) | Confirmed on-device 2026-09-07 — pills work; follow-up so week/month/year end today (past periods). |
| [#820](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/820) | ✅ Done | Settings: pin cards to top; About the app always stays first | Confirmed on-device 2026-09-07 — pin works; About stays first. Follow-up for collapsible cards. |
| [#821](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/821) | ✅ Done | Settings: rename export file before save (input, default name) | Confirmed on-device 2026-09-07 — export file name field with default stem. |
| [#822](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/822) | ✅ Done | Settings: put export date range in the filename | Confirmed on-device 2026-09-07 — export period is in the download filename. |
| [#823](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/823) | ✅ Done | Dashboard: Personal eating patterns (what tends to happen after a meal) | Confirmed on-device 2026-09-07 — Personal eating patterns card. |
| [#824](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/824) | ✅ Done | Chore: clear open Dependabot npm alerts (sharp, minimatch, uuid, elliptic) | Confirmed 2026-09-07 — no open Dependabot PRs after the lockfile overrides. |
| [#825](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/825) | ✅ Done | Day: hide night-food remember and reason when No | Confirmed on-device 2026-09-08 — extras hidden unless Yes. |
| [#826](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/826) | ✅ Done | Settings: make all cards collapsible with expand all / collapse all | Confirmed on-device 2026-09-08 — Settings cards collapse; Expand all / Collapse all. |
| [#827](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/827) | ✅ Done | Settings: export week/month/year should be past periods ending today | Confirmed on-device 2026-09-08 — week/month/year are trailing periods ending today. Follow-up #830: All date inputs empty and filename is today only. |

---

## Tier 156 — Live feedback (2026-09-08)

_Weekly goal last-day completion; Day Next Morning Weight; All export dates/filename._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#828](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/828) | ✅ Done | Goal: last-day weight gain still marks the week completed | Confirmed on-device 2026-09-09 — last-day weight gain marks the week missed (not completed); no complete-week celebration. |
| [#829](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/829) | ✅ Done | Day: Next Morning Weight card from the following day's weigh-in | Confirmed on-device 2026-09-08 — card shows D+1 weight and signed delta. Follow-up #831: Night food and Next Morning Weight are not collapsible. Follow-up #832: one-day export header is the key `next_morning_weight` instead of the translated label. Follow-up #833: +50 g delta displays as 0,0 kg. |
| [#830](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/830) | ✅ Done | Settings: All export leaves date inputs empty and filename is today only | Confirmed on-device 2026-09-08 — All fills first logged day through today and uses that range in the filename. |
| [#831](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/831) | ✅ Done | Day: Night food and Next Morning Weight cards are not collapsible | Confirmed on-device 2026-09-08 — Night food and Next Morning Weight collapse with the same chevron and Collapse all as Morning/Evening. |

---

## Tier 157 — Live feedback (2026-09-09)

_Next Morning Weight export label and delta precision._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#832](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/832) | ✅ Done | Export: show translated Next Morning Weight header, not `next_morning_weight` | Confirmed on-device 2026-09-09 — one-day export uses the translated Next Morning Weight header instead of the raw key `next_morning_weight`. |
| [#833](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/833) | ✅ Done | Day: Next Morning Weight delta shows 0,0 kg for a +50 g change | Confirmed on-device 2026-09-09 — +50 g Next Morning Weight delta shows as +0,05 kg instead of 0,0 kg. |

---

## Tier 158 — Live feedback (2026-09-10)

_Night-food No-path follow-ups._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#835](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/835) | ✅ Done | Day: Night food No path — allow follow-up inputs + export | Confirmed on-device 2026-09-10 — Night food No shows Was it easy? + Any thoughts?; Yes remember/reason unchanged; exports include new fields. |
| [#842](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/842) | ✅ Done | Day: Night food No — replace thoughts with What helped? | Confirmed on-device 2026-09-10 — Night food No uses «Что помогло?» / «What helped?» instead of thoughts. |
| [#836](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/836) | ✅ Done | Day: meal vs-yesterday kcal arrows (same label) + Settings toggle | Confirmed on-device 2026-09-10 — meal vs-yesterday kcal arrows by label under macros; Settings toggle. |
| [#837](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/837) | ✅ Done | Settings: What to track — one row per toggle + short definitions | Confirmed on-device 2026-09-10 — What to track is one row per switch with EN/RU definitions; Zhanna liked the redesign. |
| [#840](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/840) | ✅ Done | Day: note input + save checkmark height and vertical align | Confirmed on-device 2026-09-10 — note input and save checkmark height/align fixed. |
| [#841](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/841) | ✅ Done | Day: note field placeholder should be vertically centered | Confirmed on-device 2026-09-10 — empty note placeholder vertically centered. |
| [#843](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/843) | ✅ Done | New meal pre-fills custom title from prior day | Confirmed on-device 2026-09-10 — new meals no longer prefill free-text custom titles from yesterday; templates only. |
| [#844](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/844) | ✅ Done | New meal still defaults to «Обед» when lunch already logged today | Confirmed on-device 2026-09-10 — new meal skips already-used titles (no longer defaults to «Обед» when lunch is logged). |
| [#845](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/845) | ✅ Done | Meal name field should be read-only; set only via template chips | Confirmed on-device 2026-09-10 — meal name is read-only; names only via template chips. |
| [#846](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/846) | ✅ Done | Upgrade Vitest 4.x → 5.x (deliberate major migration) | Confirmed 2026-09-10 — deployments green; Dependabot #838 superseded and #847 (js-yaml) merged. |
| [#849](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/849) | ✅ Done | Water entries: log drink time on chips + include in export | Confirmed on-device 2026-09-10 — water chips auto-stamp and show drink time (`500мл · HH:MM`); tap chip to edit time; export includes per-entry time+volume; historical entries without time stay blank. |
| [#848](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/848) | ✅ Done | Bump sharp override 0.35.3 → 0.35.4 (Dependabot #61) | Confirmed 2026-09-11 — Dependabot alerts clear after the sharp 0.35.4 override. |

---

## Tier 159 — Live feedback (2026-09-11)

_Day note/input + check controls: fixed-size checkmark and clear × everywhere._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#851](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/851) | ✅ Done | NoteEditRow: vertically center check + × (fixed size, no stretch) | Confirmed on-device 2026-09-11 — NoteEditRow check + × vertically centered, fixed size. |
| [#850](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/850) | ✅ Done | Note+check inputs: fixed-size checkmark + clear × everywhere (like day note) | Confirmed on-device 2026-09-11 — shared NoteEditRow check is fixed-size and × always shows on Day note, morning note, Night food reason, and What helped. |
| [#855](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/855) | ✅ Done | Day entries: delete option + confirmation modal | Confirmed on-device 2026-09-11 — confirm-before-delete for saved Day entries. |
| [#854](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/854) | ✅ Done | Block saving empty values on Day input fields (audit all) | Confirmed on-device 2026-09-11 — empty Day field saves are blocked. |
| [#853](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/853) | ✅ Done | Export missing custom notes on «Свои метрики» | Confirmed on-device 2026-09-11 — custom-metric notes in export (CSV/Excel/Markdown Daily Log). |
| [#852](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/852) | ✅ Done | Morning note placeholder not vertically balanced in the field | Confirmed on-device 2026-09-11 — note placeholder vertical balance. |
| [#856](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/856) | ✅ Done | Edit water time width matched to amount; Safari type=time fix | Confirmed on-device 2026-09-11 — Edit water time width matched to amount; Safari type=time fix. |
| [#857](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/857) | ✅ Done | Edit water time value vertically centered | Confirmed on-device 2026-09-11 — Edit water time value vertically centered. |

---

## Tier 160 — Live feedback (2026-09-12)

_Day field actions: move edit/trash and save/cancel to the title row so content is full width._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#858](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/858) | ✅ Done | Move note edit/trash and save/cancel icons to top for full-width text | Confirmed on-device 2026-09-12 — Day field actions moved to title-row header; full-width content. |
| [#863](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/863) | ✅ Done | Split DailyEntryForm.test.tsx + add DayFieldHeader tests | Closed 2026-09-13 — test-file split only; no on-device surface. |
| [#864](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/864) | ✅ Done | Enforce max 500 lines per source file + split offenders | Closed 2026-09-13 — ESLint 500-line ceiling and extracts; no on-device surface. |
| [#859](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/859) | ✅ Done | Shared Safari-safe TimeInput for all clocks | Confirmed on-device 2026-09-13 — clocks share the Safari-safe layout; native picker unchanged. |
| [#860](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/860) | ✅ Done | Finish Day field chrome: notes, totals, water delete confirm | Confirmed on-device 2026-09-13 — shared header icons; trash and water-chip × still confirm. |
| [#862](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/862) | ✅ Done | Custom meal-name templates need a default time | Confirmed on-device 2026-09-14 — custom template pick stamps unused slot time; edit keeps existing clock. |
| [#861](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/861) | ✅ Done | Settings backup: include remaining portable toggles | Confirmed 2026-09-14 — alcohol / eating-reason / planned meals / nutrition / since-last-meal / comparison restore from backup. |

---

## Tier 161 — Live feedback (2026-09-13)

_Pace-check copy plus the 2026-09-12 analysis/design-audit backlog._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#867](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/867) | ✅ Done | CI test: portable Settings toggles must be in backup blob | Already shipped with #861 — `settingsPreferences.test.ts` asserts every `PORTABLE_DAY_TOGGLE_KEYS` entry is collected. |
| [#868](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/868) | ✅ Done | Split remaining Day/export/settings god files (≤500) | Closed 2026-09-13 — file splits only; no on-device surface. |
| [#871](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/871) | ✅ Done | Split Dictionary / EN / RU by feature (P2) | Closed 2026-09-13 — dictionary split only; no on-device surface. |
| [#883](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/883) | ✅ Done | Body composition: visceral fat is shifted vs the other four metrics | Confirmed on-device 2026-09-13 — 3-across compact grid, values aligned. |
| [#885](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/885) | ✅ Done | Day: date input vs arrows height mismatch (regression of #809 / #647) | Confirmed on-device 2026-09-13 — date field matches arrow height. |
| [#884](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/884) | ✅ Done | Day date Russian label is jammed without spaces | Confirmed on-device 2026-09-14 — spaced Russian `PP` label, not jammed. |
| [#882](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/882) | ✅ Done | Day date field shows English month in Russian UI | Confirmed on-device 2026-09-14 — closed-state date uses Russian month, not English Sep. |
| [#879](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/879) | ✅ Done | Empty and error states: meals, libraries, RouteErrorFallback | Confirmed on-device 2026-09-14 — empty meals/libraries use shared EmptyState layout. |
| [#878](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/878) | ✅ Done | Tokenize semantic status colors (reason dots, good/bad, Goal warning) | Confirmed on-device 2026-09-14 — reason dots, good/warn, Goal overlap use status tokens. |
| [#877](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/877) | ✅ Done | Settings: group ~29 peer cards instead of one flat scroll | Confirmed on-device 2026-09-14 — five groups, pin, per-group collapse, Collapse all tap target. |
| [#876](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/876) | ✅ Done | Day accordion recipe: headers, stats nesting, redundant page blurb | Confirmed on-device 2026-09-14 — shared SectionAccordion, no double-boxed stats, Day blurb gone. |
| [#881](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/881) | ✅ Done | Pace check copy reads as a loss when weight went up | Confirmed on-device 2026-09-14 — gained/lost/stayed the same with unsigned kg/week. |
| [#875](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/875) | ✅ Done | Unify confirm, undo, and discard bars | Confirmed on-device 2026-09-14 — shared NoticeBar chrome; water-chip hide follow-up filed. |
| [#874](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/874) | ✅ Done | One Chip primitive for water, meal names, and History legend | Confirmed on-device 2026-09-14 — shared Chip on water, meal templates, History legend. |
| [#873](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/873) | ✅ Done | Settings cards still use number-card chrome; titles collide with pin | Confirmed on-device 2026-09-14 — section-shell panels; titles clear of pin/collapse. |
| [#872](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/872) | ✅ Done | Title-row icon actions stay under 44pt after #858 | Confirmed on-device 2026-09-14 — icon-touch on Day headers, Settings pin, water ×, ⓘ. |
| [#870](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/870) | ✅ Done | Field-specific delete confirm copy (P2) | Confirmed on-device 2026-09-14 — note/steps/water/etc. confirms name the field. |
| [#869](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/869) | ✅ Done | Add meal: optional “Save name as template” (no free-text) | Confirmed on-device 2026-09-14 — Save as template for non-preset name; stays read-only. |
| [#866](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/866) | ✅ Done | Export format matrix + optional Excel Goals / weight parity | Confirmed on-device 2026-09-14 — Excel Goals has week dates + starting weight. |
| [#865](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/865) | ✅ Done | PDF export: clarify summary-only vs optional daily-log pages | Confirmed on-device 2026-09-14 — summary by default; optional daily-log pages. Footer/layout follow-ups filed. |
| [#886](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/886) | ✅ Done | Info tooltip sits too far from the info icon | Confirmed on-device 2026-09-13 — tip sits next to the ⓘ. |

---

## Tier 163 — Live feedback (2026-09-15)

_Day КБЖУ / export labels & gating; Day date-nav checkmark; PDF HTML+CSS stack migration._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#908](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/908) | ✅ Done | PDF export: CSS styling missing on pages after the first two | Confirmed on-device 2026-09-15 — diary pages retain styled date and section cards on later pages. |
| [#909](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/909) | ✅ Done | PDF diary: start each new date on its own page | Confirmed on-device 2026-09-15 — each diary date starts on its own PDF page. |
| [#910](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/910) | ✅ Done | Day (and other tabs): sticky page top — title + date nav stay reachable while scrolling | Confirmed on-device 2026-09-15 — Day intro stays together; Dashboard, History, Goal, and Settings headers stay reachable. |
| [#905](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/905) | ✅ Done | PDF export: migrate off jsPDF to HTML+CSS pipeline for real styling | Confirmed on-device 2026-09-15 — HTML→PDF works; diary page-break + later-page CSS follow-ups filed. |
| [#907](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/907) | ✅ Done | Day share icon not vertically aligned with title and checkmark | Confirmed on-device 2026-09-15 — share lines up with «День» and checkmark. |
| [#906](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/906) | ✅ Done | Revert #897: restore Remaining-framed Day КБЖУ card (and summaries) | Confirmed on-device 2026-09-15 — Remaining-framed Day card restored. |
| [#896](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/896) | ✅ Done | Daily and Settings exports: show calorie and macro goal vs actual intake | Confirmed on-device 2026-09-15 — day-share and Settings exports show goal vs actual intake. |
| [#897](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/897) | ✅ Done | Day КБЖУ card and monthly summaries: show calorie/macro goal vs actual intake | Shipped then reverted 2026-09-15 (#906) — user found «Цель и факт» confusing. |
| [#903](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/903) | ✅ Done | Export: label night food as spanning the overnight dates (e.g. 14→15) | Confirmed on-device 2026-09-15 — one-day night food labeled with overnight date span. |
| [#898](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/898) | ✅ Done | Exports still include fields the user is not tracking | Confirmed on-device 2026-09-15 — day-share and Settings exports omit untracked fields. |
| [#900](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/900) | ✅ Done | Export: include the date on the Morning note column | Confirmed on-device 2026-09-15 — one-day exports date Morning note / Утренняя заметка. |
| [#901](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/901) | ✅ Done | Export: rename Note to Evening note and include the date | Confirmed on-device 2026-09-15 — Evening note / Вечерняя заметка; one-day exports dated. |
| [#895](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/895) | ✅ Done | Daily Log export: include calorie and macro targets next to actual intake | Confirmed on-device 2026-09-15 — target columns beside intake on Daily Log exports. |
| [#899](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/899) | ✅ Done | Export: label next-morning weight with the actual date, not «next morning» | Confirmed on-device 2026-09-15 — one-day CSV uses dated Weight / Вес for next morning. |
| [#904](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/904) | ✅ Done | Day date nav: checkmark cramped between next arrow and Today | Confirmed on-device 2026-09-15 — check beside «День»/Day title, not in date nav. |
| [#902](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/902) | ✅ Done | Export: constipation column should be true/false from user selection | Confirmed on-device 2026-09-15 — unset/No → false, Yes → true. |

---

## Tier 162 — Live feedback (2026-09-14)

_Found while validating Settings groups / Day accordion / DateInput follow-ups on device._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#892](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/892) | ✅ Done | PDF footer date/disclaimer overlaps page content | Confirmed on-device 2026-09-15 — footer clears summary and daily-log content. |
| [#893](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/893) | ✅ Done | Day date nav: drop Date label; put entry checkmark on the date row | Confirmed on-device 2026-09-15 — no «Дата» label; check on date row. Spacing follow-up #904. |
| [#894](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/894) | ✅ Done | Day share sheet: save this day as PDF | Confirmed on-device 2026-09-15 — Save as PDF next to CSV on the day share sheet. |
| [#891](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/891) | ✅ Done | PDF daily-log pages: human-readable day sections (not Excel table) | Confirmed on-device 2026-09-15 — day blocks instead of Excel table. Styling follow-up filed. |
| [#890](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/890) | ✅ Done | Confirm before deleting meal-name templates (and other trash actions) | Confirmed on-device 2026-09-15 — delete confirm on meal-name templates and other Settings trash actions. |
| [#889](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/889) | ✅ Done | Water delete confirm hides all entry chips | Confirmed on-device 2026-09-14 — confirm above chips; other water chips stay visible. |
| [#888](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/888) | ✅ Done | Empty space under Day and Settings page titles | Confirmed on-device 2026-09-14 — Day title tight on date nav; Settings collapse beside the description. Date-label follow-up filed. |
| [#887](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/887) | ✅ Done | Delete-range date inputs render as empty thin pills | Confirmed on-device 2026-09-14 — compact side-by-side pills, matching Export. |

---

## Tier 164 — PDF diary export feedback (2026-09-16)

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#918](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/918) | ✅ Done | PDF diary export: blank page appears between Food and Water | Confirmed on-device 2026-09-16 — no empty pages; diary content fits cleanly on the day page. |
| [#920](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/920) | ✅ Done | PDF diary export: day starts partway down a page | Confirmed on-device 2026-09-16 — each date starts on its own PDF page; diary content fits cleanly on the day page. |
| [#922](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/922) | ✅ Done | PDF diary export: improve local generation speed for weekly diaries | Confirmed locally in Chrome on 2026-09-16 — weekly PDF downloads within one second. |
| [#921](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/921) | ✅ Done | PDF summary export: arrange compact metric cards two per row | Confirmed on-device 2026-09-16. Follow-up 2026-09-17: explicit left/right columns keep vertical spacing even. |
| [#919](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/919) | ✅ Done | PDF diary export: reduce or remove repeated page disclaimer | Confirmed on-device 2026-09-16. |
| [#923](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/923) | ✅ Done | PDF diary export: include Night food notes | Confirmed on-device 2026-09-16. |
| [#924](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/924) | ✅ Done | Chrome web: calendar date inputs do not open | Confirmed on-device 2026-09-16 — date calendars open and dates can be changed. |
| [#925](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/925) | ✅ Done | PDF diary export: optimize spacing after Night food notes | Confirmed on-device 2026-09-16. Follow-up 2026-09-17: larger meal text, roomier card padding, and explicit columns keep spacing consistent. |
| [#926](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/926) | ✅ Done | Meal logging: choosing a label overrides the actual time | Confirmed on-device 2026-09-16 — choosing a meal label no longer overwrites the actual time. |
| [#927](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/927) | ✅ Done | PDF diary: align meal card dividers within each card | Confirmed on-device 2026-09-17 — meal-item dividers align cleanly within each card. |
| [#928](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/928) | ✅ Done | PDF export: vertically center page, section, and table headers | Confirmed on-device 2026-09-17 — page, section, and table headers are vertically centered. |
| [#929](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/929) | ✅ Done | PDF diary: reduce Metrics and Notes body text size | Confirmed on-device 2026-09-17 — Metrics and Notes body text size looks good. |
| [#930](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/930) | ✅ Done | PDF diary: show total water beside the Water title | Confirmed on-device 2026-09-17 — the total water amount sits correctly beside the Water title. |
| [#932](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/932) | ✅ Done | PDF diary: footer still cut off, generated date not visible | Confirmed on-device 2026-09-17 — PDF footer and generated date are visible. |
| [#931](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/931) | ✅ Done | PDF diary: replace unclear steps icon with a text label | Confirmed on-device 2026-09-16 — Metrics header shows Шаги/Steps beside the count. |
| [#933](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/933) | ✅ Done | PDF layout preview route for browser inspection | Confirmed on-device 2026-09-17 — the PDF layout preview route opens and displays the generated pages. |
| [#934](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/934) | ✅ Done | Day: Complete the day 5-week weight projection | Confirmed on-device 2026-09-16 — estimate sheet and 5-week line look right. Chart grid follow-up: #936. |
| [#935](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/935) | ✅ Done | PDF layout preview cannot predict the iOS PDF | Confirmed on-device 2026-09-17 — preview uses the same captured rendering path as the exported PDF. |
| [#936](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/936) | ✅ Done | Complete the day chart: dashed week and 500 g grid | Confirmed on-device 2026-09-16 — week and 500 g mesh visible. Follow-ups: #938 labels, #937 lighter dashes. |
| [#937](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/937) | ✅ Done | Complete the day chart: lighten the dashed grid | Confirmed on-device 2026-09-17 — the dashed chart grid has the intended lighter appearance. |
| [#938](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/938) | ✅ Done | Complete the day chart: x-axis labels are cut off | Confirmed on-device 2026-09-17 — the chart’s start and end labels stay inside the plot. |

---

## Tier 165 — PDF footer whitespace and Day chrome (2026-09-17)

_Reported from an iPhone PDF export and the Day screen._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#942](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/942) | ✅ Done | PDF summary: widen Неделя column so week ranges stay on one line | Confirmed on-device 2026-09-17 — weekly date ranges stay on one line. |
| [#943](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/943) | ✅ Done | Export: keep info icons tight beside buttons (CSV and other rows) | Confirmed on-device 2026-09-17 — Export info icons stay close to their controls. |
| [#944](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/944) | ✅ Done | Day: lighten Завершить день to match Начать сегодняшний день сейчас | Confirmed on-device 2026-09-17 — the Complete day action uses the intended lighter styling. |
| [#945](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/945) | ✅ Done | Projection chart: show actual end date, not only “N недель” | Confirmed on-device 2026-09-17 — the projection axis shows its actual end date. |
| [#946](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/946) | ✅ Done | Complete-day projection: two-line chart like About instruction | Confirmed on-device 2026-09-17 — the projection shows distinct solid weight and dashed average lines. |
| [#947](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/947) | ✅ Done | Complete-day projection: oscillating daily weight + dashed 7-day average | Confirmed on-device 2026-09-17 — daily projected weight oscillates around the dashed 7-day average. |
| [#948](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/948) | ✅ Done | Complete-day projection: Week/Month/Year tab bar (not fixed 5 weeks) | Confirmed on-device 2026-09-17 — Week, Month, and Year tabs switch the projection horizon correctly. |
| [#949](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/949) | ✅ Done | Complete-day projection: X/Y axis ticks (days and weight) | Confirmed on-device 2026-09-17 — projection axes show readable date and weight ticks. |
| [#950](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/950) | ✅ Done | Projection chart: balance вес oscillation equally above/below average | Confirmed on-device 2026-09-17 — projected weight oscillates evenly around the average line. |
| [#951](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/951) | ✅ Done | Projection tab bar: match Settings Export segment styling | Confirmed on-device 2026-09-17 — projection tabs match the Settings Export segmented control. |
| [#952](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/952) | ✅ Done | PWA: Settings button to toggle PDF pdfDebug overlay | Confirmed on-device 2026-09-17 — the Settings PDF debug toggle controls the diagnostic overlay. |
| [#953](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/953) | ✅ Done | Projection X-axis: date labels under grid lines only (no day numbers) | Confirmed on-device 2026-09-17 — localized dates sit under the projection grid lines without extra day-number labels. |
| [#954](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/954) | ✅ Done | Projection Year view: restore full horizontal weight grid | Confirmed on-device 2026-09-17 — Year view shows the full horizontal weight grid. |
| [#955](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/955) | ✅ Done | Projection modal: move estimate up so content fits without scroll | Confirmed on-device 2026-09-17 — the projection sheet fits without scrolling. |
| [#956](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/956) | ✅ Done | PDF share to Telegram: send PDF file, not blob: URL text | Confirmed on-device 2026-09-17 — sharing sends the actual PDF file. Preview-first flow follow-up to be tracked separately. |
| [#957](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/957) | ✅ Done | Dates: one shared format everywhere; no chart label overlap | Confirmed on-device 2026-09-17 — dates use one localized format and chart labels remain readable without overlap. |
| [#959](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/959) | ✅ Done | Projection chart: add middle X-axis date (Month/Year too sparse after #957) | Confirmed on-device 2026-09-17 — Month and Year charts show a readable middle X-axis date. |
| [#941](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/941) | ✅ Done | PDF diary: match Показатели header to other section headers | Confirmed on-device 2026-09-17 — Показатели header matches Еда / Вода / Заметки. Follow-up #962 moves mood out of the header. |
| [#940](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/940) | ✅ Done | PDF diary: increase meal item and water log fonts by 2pt | Confirmed on-device 2026-09-17 — meal item and water log fonts look good. |
| [#960](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/960) | ✅ Done | PDF: stop stretching short pages to full A4; Заметки white-gap still broken | Confirmed on-device 2026-09-17 — diary layout looks good with footer pinning; natural-aspect approach (`b98579a89`) was reverted. |
| [#958](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/958) | ✅ Done | PDF diary: footer gone, water gap, notes detached (regression after #939 fill removal) | Confirmed on-device 2026-09-17 — footer, water, and notes layout look good. |
| [#939](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/939) | ✅ Done | PDF diary: excessive blank band below the footer | Confirmed on-device 2026-09-17 — blank band below the footer is resolved. |
| [#961](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/961) | ✅ Done | PDF export: restore preview before Save or Share | Confirmed on-device 2026-09-17 — export opens the PDF preview first; Share/Save come from the viewer. |
| [#964](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/964) | ✅ Done | Settings Export: break down device storage use (and check if PDFs inflate it) | Confirmed on-device 2026-09-17 — Settings shows the storage breakdown and explains that PDF exports use 0 B of site storage. |
| [#962](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/962) | ✅ Done | PDF diary: move mood out of Показатели header onto the late-evening row | Confirmed on-device 2026-09-17 — Mood appears on the Night food body row; Sleep, Deep sleep, and Steps remain in the Metrics title. |
| [#963](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/963) | ✅ Done | PDF: remove temporary pdfDebug overlay and Settings toggle | Confirmed on-device 2026-09-17 — temporary PDF debug controls and layout preview are removed. |
| [#966](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/966) | ✅ Done | Settings: remove collapse control on О проекте card | Confirmed on-device 2026-09-18 — the About card stays expanded without a collapse control. |
| [#965](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/965) | ✅ Done | Day: remove optional-fields subheader under morning and evening sections | Confirmed on-device 2026-09-18 — optional-fields subheaders are removed from the Morning and Evening sections. |

---

## Tier 165 — Live iPhone feedback (2026-09-19)

_Intermittent layout issue observed after returning to the installed app._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#970](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/970) | ✅ Done | Keep bottom navigation anchored after resuming from background | Confirmed on-device 2026-09-26 — in-flow tab bar + `#main-content` scrollport; bar stays anchored after resume from background. |

---

## Tier 166 — Settings vs Day chevron chrome (2026-09-18)

_Reported from Settings Export vs Day morning section comparison. Open / pending items from this tier remain in the active file._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#969](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/969) | ✅ Done | Add meal: suggest brands from past entries | Confirmed on-device 2026-09-18 — previously used brands are suggested while adding a meal. |
| [#968](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/968) | ✅ Done | Settings storage pie: soften too-brown chart colors | Confirmed on-device 2026-09-18 — the storage pie uses the intended softer chart colors. |
| [#967](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/967) | ✅ Done | Chevrons: transparent background everywhere (Settings vs Day) | Confirmed on-device 2026-09-18 — collapse chevrons use a transparent background across Settings and Day. |

---

## Tier 166 — Live iPhone feedback (2026-09-20)

_Exact 0.1 kg weekly loss counted as missed; past-goal reached date vs week end; bottom nav hiding while scrolling._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#971](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/971) | ✅ Done | Goal: exact 0.1 kg loss marked not reached (59.8 → 59.7) | Confirmed on-device 2026-09-26 — exact 0.1 kg loss (59.8 → 59.7) counts as reached after 1-decimal rounding. |
| [#972](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/972) | ✅ Done | Past goals: don’t show mid-week achieved date | Confirmed on-device 2026-09-26 — reached past goals show week-end date, not mid-week met date. |
| [#973](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/973) | ✅ Done | Bottom footer/nav disappears while scrolling, reappears on scroll release | Confirmed on-device 2026-09-26 — tab bar no longer hides on finger pan; superseding always-visible approach is #974. |
| [#974](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/974) | ✅ Done | Bottom nav: match my-money — always visible, no visualViewport hide | Confirmed on-device 2026-09-26 — tab bar always mounted; no visualViewport hide/unmount. |

---

## Tier 167 — Live iPhone feedback (2026-09-21)

_Overview graphs excluding today._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#975](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/975) | ✅ Done | Обзор graphs: week/month range ends yesterday, excludes today | Confirmed on-device 2026-09-26 — through-now Week/Month/Year ranges include calendar today when appropriate. |

---

## Tier 168 — Live iPhone feedback (2026-09-22)

_AutoSleep screenshot confirm: compare scanned sleep with yesterday. Meal cards: compare calories with the last day that had that meal. Add-meal search sits directly above the dish list. Status-bar tap scrolls the active screen to the top._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#976](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/976) | ✅ Done | AutoSleep scan modal: delta vs yesterday for sleep and deep sleep | Confirmed on-device 2026-09-26 — confirm modal shows ↑/↓ vs yesterday under Часов сна and Глубокий сон. |
| [#977](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/977) | ✅ Done | Meal delta: compare to last day with that meal, not only yesterday | Confirmed on-device 2026-09-26 — meal cards compare kcal to the latest earlier day with that meal name. |
| [#978](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/978) | ✅ Done | Meal screen: food search directly above the dish list | Confirmed on-device 2026-09-26 — Поиск… sits directly above the dish list; action grid is above the search field. |
| [#979](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/979) | ✅ Done | iOS: tap status bar scrolls the active screen to the top | Confirmed on-device 2026-09-26 — status-bar / header tap scrolls `#main-content` (and nested overflow) to the top, matching my-money. |

---

## Tier 169 — Live iPhone feedback (2026-09-23)

_AutoSleep screenshot scan left deep sleep empty when the circled-z row was a whole number of hours. Edit meal / QR share defaults Количество to 100 г. Share multiple foods via one QR or link. Create a recipe from selected meal foods._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#980](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/980) | ✅ Done | AutoSleep scan: failed to read deep sleep | Confirmed on-device 2026-09-23 — circled-z `3h Om` OCR fills Глубокий сон as 3 ч 0 м; total sleep still parses. |
| [#981](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/981) | ✅ Done | Edit meal / QR share: default Количество tab should be 100 г, not Порция | Confirmed on-device 2026-09-26 — edit / QR-imported lines open on 100 г; switching to Порция still converts. |
| [#982](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/982) | ✅ Done | Share multiple foods at once via one QR code or link | Confirmed on-device 2026-09-26 — section share encodes the meal composition as one `?shareFood=` link; recipient can add all. |
| [#983](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/983) | ✅ Done | Create recipe from selected meal foods (long-press multi-select) | Confirmed on-device 2026-09-26 — long-press select → «Создать рецепт» saves one recipe from selected dishes; share-selected stays for 2+. |

---

## Tier 170 — Live feedback (2026-09-24)

_Day boundary is the calendar date. Late-night logs stay on the open day page. Day water chips follow clock order._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#984](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/984) | ✅ Done | Remove day-start setting and Start today now; late-night logs stay on the open day page | Confirmed on-device 2026-09-26 — no day-start setting / Start today now; «Сегодня» is calendar date; meals stay on the open day page after midnight. |
| [#985](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/985) | ✅ Done | Day: sort water chips by time | Confirmed on-device 2026-09-26 — water chips list earliest clock time first; untimed chips stay after timed ones. |

---

## Tier 171 — Live feedback (2026-09-25)

_Create recipe from a meal: warn when a selected food, the same ingredient set, or the typed title is already a recipe, and offer to add the new recipe in place of those foods. Meal search finds saved recipes by name, collapses identical name-and-macro rows, and can delete an unused copy with a long-press. Add dish: protein, fat, and carbs on one row, and the optional brand starts collapsed. Empty food search shows manual add as a button and prefills the dish name from the query. Dishes can be marked homemade and filtered in meal search. The empty add-food sheet scrolls before any dish is added. Repeat yesterday's meal keeps a meal-type name when the meal title is cleared, and that action is now an icon in the name/time row. The meal search field no longer has its own barcode icon. The add-food title and close stay fixed while the sheet scrolls. Meal type is a dropdown instead of wrapping name chips._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#986](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/986) | ✅ Done | Create recipe: warn when selected ingredients already exist as recipes + copy name | Confirmed on-device 2026-09-26 — lists selected dishes that match a saved recipe name; «Скопировать название» fills the title. |
| [#987](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/987) | ✅ Done | Create recipe: after save, offer to add recipe and replace selected ingredients | Confirmed on-device 2026-09-26 — after save, «Добавить» replaces selected foods with one recipe serving; «Не добавлять» leaves the meal as-is. |
| [#988](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/988) | ✅ Done | Create recipe: warn when the same foods, or the typed title, already exist as a recipe | Confirmed on-device 2026-09-26 — warns for matching ingredient set or typed title; name-match list and copy-name stay. |
| [#989](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/989) | ✅ Done | Meal search: saved recipes not found (e.g. «Бутер» → empty) | Confirmed on-device 2026-09-26 — meal search finds saved recipes by name (e.g. «Бутер» → «Бутерброд с форелью»). |
| [#990](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/990) | ✅ Done | Добавить блюдо: белки / жиры / углеводы in one compact row | Confirmed on-device 2026-09-26 — protein, fat, and carbs share one compact row; fiber and electrolytes stay below. |
| [#991](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/991) | ✅ Done | Meal search empty state: «Добавить вручную» should look like an action | Confirmed on-device 2026-09-26 — «Добавить вручную» is a bordered button like «Искать онлайн»; «Не нашли?» stays plain text. |
| [#992](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/992) | ✅ Done | Добавить вручную: prefill Название блюда from meal search query | Confirmed on-device 2026-09-26 — empty-state manual add prefills «Название блюда» from the search query. |
| [#993](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/993) | ✅ Done | Добавить блюдо: collapse Бренд by default | Confirmed on-device 2026-09-26 — brand starts collapsed; expands on tap; existing brand opens expanded. |
| [#994](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/994) | ✅ Done | Домашнее checkbox on dish + meal-search filter | Confirmed on-device 2026-09-26 — «Домашнее» on the library dish; meal-search chip filters homemade dishes; name search still finds them. |
| [#995](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/995) | ✅ Done | Meal search: one row for the same name and macros, long-press delete | Confirmed on-device 2026-09-26 — identical name+macros collapse to one row; long-press delete with confirm. Per-100 г twin fix follow-up: #1006. |
| [#996](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/996) | ✅ Done | Add food: not scrollable until first food / Готово appears | Confirmed on-device 2026-09-26 — empty add-food sheet scrolls before the first dish / Готово footer. |
| [#997](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/997) | ✅ Done | Repeat yesterday's meal shows empty «» when the meal name is cleared | Confirmed on-device 2026-09-26 — cleared meal title uses positional meal type (Завтрак / …), not empty quotes. |
| [#998](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/998) | ✅ Done | Meal search: remove duplicate barcode icon; keep Сканировать штрихкод tile | Confirmed on-device 2026-09-26 — in-field barcode icon gone; «Сканировать штрихкод» tile still opens the scanner. |
| [#999](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/999) | ✅ Done | Add food: sticky header so close ✕ doesn’t overlap scroll content | Confirmed on-device 2026-09-26 — meal title/close stay fixed above the scroll frame; list content scrolls below. |
| [#1000](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1000) | ✅ Done | Meal screen: demote «Повторить вчерашний …» to icon + confirm | Confirmed on-device 2026-09-26 — full-width repeat button replaced by circular-arrow icon + dish-preview confirm; blank title uses meal type, not empty quotes. |
| [#1001](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1001) | ✅ Done | Meal screen: meal-type chips → dropdown | Confirmed on-device 2026-09-26 — meal type is one dropdown (incl. templates); choosing sets the name without changing the time. Superseded layout-wise by #1002. |

---

## Tier 172 — Live feedback (2026-09-26)

_Meal screen: the name field is the meal-type dropdown. The extra «Тип приёма пищи» row from #1001 is removed. An info icon beside the repeat-yesterday arrow explains that it copies yesterday’s meal of this type. Add dish: the live nutrition summary no longer wraps in the middle of a macro._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#1011](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1011) | ✅ Done | Remove the parallel cholesterol food list | Confirmed on-device 2026-09-29 — meal search uses the catalog only; cholesterol-foods.json is gone; stored diary LDL stamps stay. |
| [#1002](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1002) | ✅ Done | Meal screen: «Название приёма пищи» is the dropdown; no extra «Тип» row | Confirmed on-device 2026-09-26 — meal name is the type dropdown on the same row as time and repeat; no separate «Тип» row; name is not free-typed. |
| [#1003](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1003) | ✅ Done | Meal screen: info icon next to repeat-yesterday control | Confirmed on-device 2026-09-26 — info tip beside the repeat arrow explains yesterday’s meal of this type; tap-to-confirm unchanged. |
| [#1004](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1004) | ✅ Done | Добавить блюдо: nutrition summary readable (no mid-line wrap) | Confirmed on-device 2026-09-26 — live summary keeps totals; kcal and Б/Ж/У tokens stay on one line; «(было …)» is its own line. |
| [#1005](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1005) | ✅ Done | Meal name dropdown: fit content width + overlay | Confirmed on-device 2026-09-26 — open list fits longest option (e.g. «Ночная еда») and overlays the sheet without pushing layout down. |
| [#1006](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1006) | ✅ Done | Meal search dedupe: match by per-100 г macros | Confirmed on-device 2026-09-26 — same dish name with matching per-100 г macros collapses to one row even when portions differ. |
| [#1007](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1007) | ✅ Done | Zepp screenshot: visceral fat parsed as 6 instead of 14 | Confirmed on-device; closed on GitHub 2026-09-26 with `validated`. Priority row was left open by mistake — archived 2026-10-17. |
| [#1014](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1014) | ✅ Done | Catalog food «Салат Коул слоу» | Confirmed on-device 2026-09-28 — meal search finds «Салат Коул слоу» with per-100 g macros and beneficial LDL. |
| [#1013](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1013) | ✅ Done | Add/edit food: set LDL impact and an optional reason | Confirmed on-device 2026-09-28 — add/edit food can set LDL impact and an optional reason when the setting is on. |
| [#1012](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1012) | ✅ Done | Settings toggle: hide LDL cholesterol indicators (default off) | Confirmed on-device 2026-09-28 — Day LDL labels stay hidden until Settings turns Show LDL impact on. |
| [#1010](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1010) | ✅ Done | LDL staples in the searchable food catalog | Confirmed on-device 2026-09-28 — staples like овсянка and семена льна are in the catalog with macros and LDL labels. |
| [#1009](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1009) | ✅ Done | LDL reasons in Russian | Confirmed on-device 2026-09-28 — Day LDL tips use the Russian reason from the seed. |
| [#1008](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1008) | ✅ Done | LDL-friendly label on each Day food | Confirmed on-device 2026-09-28 — each logged dish shows a compact LDL label; tap shows the reason. |
| [#1015](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1015) | ✅ Done | Settings: paste JSON to import catalog foods | Confirmed on-device 2026-09-28 — Settings paste imports catalog foods with macros and LDL; same name updates in place. |
| [#1016](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1016) | ✅ Done | AutoSleep scan: deep sleep empty when circled-z is over 4h | Confirmed on-device 2026-09-28 — when star and circled-z are both present, deep sleep can be over 4h (e.g. 5h 4m). |
| [#1017](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1017) | ✅ Done | Logged foods in the meal-search catalog | Confirmed on-device 2026-09-28 — logged foods are on the catalog with per-100 g macros and LDL; meal search finds them. |

---

## Tier 173 — Live feedback (2026-09-27)

_A shared-food QR or link keeps each food's LDL impact and reason, including when several foods share one code. Settings search filters sections and rows so a long Settings page does not have to be scrolled to find LDL, sleep, or import. Reaching a weekly goal unlocks starting the next one right away; the badge still waits for the end of the week. Updating a catalog food's LDL note refreshes that note on meals already logged. Scrolling Settings keeps a section’s pin and collapse chevron behind the sticky title and search. On Day, a one-line calorie strip appears after the КБЖУ cards scroll away, and the sections used most can be pinned under the date. That strip must not shake the page while scrolling. On a new goal, Suggest stays off until the weekly kilograms to lose are greater than 0. On add and edit food, Save stays pinned at the bottom while the fields scroll. Sharing several selected foods adds every one of them, not only the last. Collapsed КБЖУ keeps that compact calorie line in the header, and the line sticks only while the section is collapsed. Add meal shows the same LDL label on search suggestions and foods already in the meal when the setting is on. A pinned Day section stays first in the list even when it is expanded; only a collapsed pin sticks. Meal and day-analysis exports include the LDL impact and reason for each food when LDL indicators are on. A pasted or saved packaged food with a barcode updates that catalog product, including its brand, instead of adding a duplicate. The collapsed КБЖУ stripe has padding so it sits clear of the heading, the pin, and the next section. That collapsed line shows eaten calories and macros over the daily goal, with a slash. A Settings catalog paste puts those foods at the top of add-meal Recent without logging them first. Scrolling down on Day while calories and macros are expanded collapses that block into the compact line, which stays collapsed until it is opened again._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#1019](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1019) | ✅ Done | Start a new goal as soon as this week’s target is reached | Confirmed on-device 2026-09-29 — «Начать новую цель» enables when the reached banner appears; celebration opens the new-goal form. |
| [#1020](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1020) | ✅ Done | Catalog import/update restamps diary LDL badges | Confirmed on-device 2026-09-29 — catalog LDL changes restamp matching diary rows, including older days. |
| [#1023](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1023) | ✅ Done | Goal form: Suggest stays off until weekly kg pace is greater than 0 | Confirmed on-device 2026-09-29 — «Предложить цель» stays off until weekly kg pace > 0; no maintenance suggest on empty/0. |
| [#1026](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1026) | ✅ Done | Exports: include ЛПНП (cholesterolImpact) on meal + day analysis exports | Confirmed on-device 2026-09-29 — meal/day exports include LDL label + reason when the Settings LDL toggle is on. |
| [#1027](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1027) | ✅ Done | Catalog/import: accept barcode (+ brand) and dedupe by barcode | Confirmed on-device 2026-09-29 — paste/save with barcode updates the matching catalog row (and brand) instead of duplicating. |
| [#1028](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1028) | ✅ Done | Share selected: receiver only gets the last food | Confirmed on-device 2026-09-29 — multi-food share import appends the full batch to the open meal in one call. |
| [#1035](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1035) | ✅ Done | Meal «Недавние»: Settings-imported foods on top | Confirmed on-device 2026-09-29 — Settings catalog paste puts those foods at the top of add-meal «Недавние» without a diary log. |
| [#1037](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1037) | ✅ Done | Shared food QR/link: preserve ЛПНП on export and import | Confirmed on-device 2026-09-29 — share QR/link keeps cholesterolImpact + reason (v3 / multi-food v2); import restores LDL on library and meal. |
| [#1036](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1036) | ✅ Done | Day КБЖУ: auto-collapse on scroll so the compact line can stick | Confirmed on-device 2026-09-28 — scrolling down collapses expanded КБЖУ to the compact sticky line; #1038 covers scroll-up reopen. |
| [#1034](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1034) | ✅ Done | Day КБЖУ collapsed stripe: consumed/target with a slash | Confirmed on-device 2026-09-28 — collapsed stripe shows eaten/goal (e.g. 640/770 ккал · Б/Ж/У) with a slash. |
| [#1033](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1033) | ✅ Done | Day КБЖУ collapsed stripe: consumed kcal only, unit right after the number | Confirmed on-device 2026-09-28 — remaining dropped from the stripe; final format is #1034 eaten/goal with a slash. |
| [#1032](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1032) | ✅ Done | Day КБЖУ collapsed stripe: padding around the compact summary | Confirmed on-device 2026-09-28 — collapsed stripe has chip-style padding and clear space under the title and before the next section. |
| [#1031](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1031) | ✅ Done | Day pins: pinned section stays first (expanded or collapsed); sticky only while collapsed | Confirmed on-device 2026-09-28 — pinned sections sort first; only collapsed pins stick under the date. |
| [#1030](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1030) | ✅ Done | Add food modal: show ЛПНП impact like Day (search + composition) | Confirmed on-device 2026-09-28 — meal search and composition show the same LDL chip as Day when the setting is on. |
| [#1029](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1029) | ✅ Done | Day КБЖУ: compact summary when collapsed; sticky only while collapsed | Confirmed on-device 2026-09-28 — collapsed КБЖУ keeps the compact line; sticky only while collapsed. |
| [#1018](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1018) | ✅ Done | Settings search field to find sections and rows | Confirmed on-device 2026-09-28 — Settings search filters sections and rows (e.g. LDL, сон, импорт). |
| [#1021](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1021) | ✅ Done | Settings sticky header hides section pin and collapse icons | Confirmed on-device 2026-09-28 — section pin and collapse stay behind the sticky Settings search band. |
| [#1022](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1022) | ✅ Done | Day: compact sticky kcal strip + pin sections you use most | Confirmed on-device 2026-09-28 — compact kcal strip under the date after КБЖУ scrolls away; Day sections can be pinned. |
| [#1024](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1024) | ✅ Done | Add/Edit food: «Сохранить» stays pinned at the bottom | Confirmed on-device 2026-09-28 — Save stays in a pinned footer while food fields scroll. |
| [#1025](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1025) | ✅ Done | Day screen shakes while scrolling (sticky kcal strip) | Confirmed on-device 2026-09-28 — sticky kcal strip no longer thrash-scrolls the Day screen. |

---

## Tier 174 — Live feedback (2026-09-28)

_On Day, calories and macros that collapsed on their own while scrolling down open again once that block is back in normal flow. A collapse from the chevron stays collapsed. The КБЖУ title has space above it inside the card. Section pins and chevrons sit on the title line. The collapsed calorie line wraps instead of being cut off, and that beige line runs the full width of the section. While that line stays pinned, an opaque bar reaches the scrollport edges and covers whatever scrolls under it. The empty bands under the date and under the КБЖУ block are about half as tall; the eaten and remaining cards keep their earlier spacing. Blank local screen on Windows when AutoSleep vs-yesterday files collided by case. Collapsed КБЖУ drops the card’s top padding so the title sits closer to the date header. The beige calorie line also loses its top margin under the title. Expanding a sticky collapsed КБЖУ stripe keeps the block under the date and paints the cards over the content below, without scrolling the page. Opening КБЖУ uses the same space under the title and the same full width as that collapsed line, so the block does not jump._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#1050](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1050) | ✅ Done | Day КБЖУ: match expanded paddings to collapsed so toggle does not jump | Confirmed on-device 2026-09-28 — expanded matches collapsed spacing under the title and full-width stripe, so toggle does not jump. |
| [#1049](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1049) | ✅ Done | Day КБЖУ: expand sticky stripe in place with higher z-index, do not scroll | Confirmed on-device 2026-09-28 — opening the stuck stripe keeps КБЖУ under the date and shows cards over content below, without scrolling. |
| [#1048](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1048) | ✅ Done | Day КБЖУ: expanding the sticky collapsed stripe makes it disappear | Confirmed on-device 2026-09-28 — expand no longer vanishes; final UX is #1049 sticky overlay (not scroll-to-top). |
| [#1047](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1047) | ✅ Done | Day КБЖУ: drop mt-3 above the collapsed calorie stripe | Confirmed on-device 2026-09-28 — no top margin above the collapsed calorie stripe; gap under the title is tighter. |
| [#1046](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1046) | ✅ Done | Day КБЖУ: drop card pt-3 when collapsed | Confirmed on-device 2026-09-28 — collapsed КБЖУ has no card top padding; title sits closer to the date header. |
| [#1045](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1045) | ✅ Done | Blank white screen on Windows: SleepDurationVsYesterday import resolves to the wrong file | Confirmed on-device 2026-09-28 — app boots on Windows after renaming the colliding SleepDurationVsYesterday component file. |
| [#1044](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1044) | ✅ Done | Day КБЖУ: collapsed stripe is full width, no empty gap beside the pin | Confirmed on-device 2026-09-28 — collapsed calorie stripe runs full width under the title, including under the pin. |
| [#1043](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1043) | ✅ Done | Day КБЖУ: halve the outer gaps under the date and under the block, not the inner kcal stack | Confirmed on-device 2026-09-28 — outer gaps under the date and under КБЖУ are about half; eaten/remaining card stack spacing is back. |
| [#1042](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1042) | ✅ Done | Day КБЖУ: halve the gap under the date and the padding around the goal − eaten line | Confirmed on-device 2026-09-28 — tighter gap under the date; outer-band follow-up settled in #1043. |
| [#1041](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1041) | ✅ Done | Day: align section pin + chevron with titles; sticky КБЖУ must cover the next section | Confirmed on-device 2026-09-28 — pin and chevron share the title midline; sticky collapsed КБЖУ covers the next section. |
| [#1040](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1040) | ✅ Done | Day: sticky КБЖУ card bleeds scrolling content on left/right — widen card | Confirmed on-device 2026-09-28 — sticky КБЖУ paints to the scrollport edges so side content no longer peeks through. |
| [#1039](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1039) | ✅ Done | Day КБЖУ card: top padding above the title | Confirmed on-device 2026-09-28 — title no longer flush to the card top; later #1046/#1050 keep padding only when expanded. |
| [#1038](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1038) | ✅ Done | Day КБЖУ: expand after auto-collapse when it leaves sticky | Confirmed on-device 2026-09-28 — after auto-collapse, scrolling up opens КБЖУ again once past the stick line; chevron close stays closed. |

---

## Tier 175 — Live feedback (2026-09-29)

_Adding a food to a meal refreshes its place in Recent, including a built-in catalog food. Pasted foods still show without a meal log and rank by import time against that meal-add time._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#1051](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1051) | ✅ Done | Недавние: meal adds always on top; imports compete by import time | Confirmed on-device 2026-09-30 — meal save refreshes Недавние for every named food, including a built-in catalog name; paste-imports still rank by import time on the same clock. |

---

## Tier 176 — Live feedback (2026-10-01)

_Closed rows only. Open / pending items stay in the active file._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#1053](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1053) | ✅ Done | About: remove redundant subheader under «О приложении» | Confirmed on-device 2026-10-01 — redundant About subheader removed. Release note v1029. |
| [#1054](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1054) | ✅ Done | Add meal: compact CTAs + catalog JSON import | Confirmed on-device 2026-10-01 — compact actions and catalog JSON import work. Release note v1030. |
| [#1055](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1055) | ✅ Done | Add food: show Недавние only when search is focused | Confirmed on-device 2026-10-01. |
| [#1056](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1056) | ✅ Done | Add food: recents dropdown covers homemade and the night-food note | Confirmed on-device 2026-10-01. |
| [#1057](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1057) | ✅ Done | Add food: typed search results as a dropdown under the field | Confirmed on-device 2026-10-01. |
| [#1058](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1058) | ✅ Done | Add food: hide the Домашнее pill under search | Confirmed on-device 2026-10-01. |
| [#1059](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1059) | ✅ Done | Add food: night note «Заметка о ночной еде» behind a pencil | Confirmed on-device 2026-10-01. |
| [#1060](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1060) | ✅ Done | Add food: five CTAs → dropdown beside why-eating | Confirmed on-device 2026-10-01. |
| [#1061](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1061) | ✅ Done | Add food: drop Показать все / Свернуть; scroll the dropdown | Confirmed on-device 2026-10-01. |
| [#1062](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1062) | ✅ Done | Add food: why-eating and Add… as overlay dropdowns | Confirmed on-device 2026-10-01. |
| [#1063](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1063) | ✅ Done | Notes: save/cancel on night note + shared note chrome | Confirmed on-device 2026-10-01. |
| [#1064](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1064) | ✅ Done | Edit meal: note activates only on the pencil | Confirmed on-device 2026-10-01. |
| [#1052](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1052) | ✅ Done | About/Capabilities: document Tier 172–175 (LDL, sticky КБЖУ, Недавние, catalog paste, multi-share) | Confirmed on-device 2026-10-01. Release note v1028. |
| [#1071](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1071) | ✅ Done | Settings: optional meal notes and reactions, off by default | Confirmed on-device 2026-10-03. Release note v1044. |
| [#1067](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1067) | ✅ Done | Add meal: align close icon with meal name, time, and refresh row | Confirmed on-device 2026-10-03. Release note v1043. |
| [#1066](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1066) | ✅ Done | Add food: focused search input borders clipped on left and right | Confirmed on-device 2026-10-03. Release note v1042. |
| [#1065](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1065) | ✅ Done | Meal note: empty input visible before tapping pencil on another user's device | Confirmed on-device 2026-10-03. Release note v1041. |

---

## Tier 177 — Live feedback (2026-10-02)

_Closed rows only. Open / pending items stay in the active file._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#1078](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1078) | ✅ Done | Add meal modal: remove repeat and info icons | Confirmed on-device 2026-10-03. Release note v1053. |

| [#1077](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1077) | ✅ Done | Add meal modal: meal name and time on one row | Confirmed on-device 2026-10-03. Release note v1052. |
| [#1076](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1076) | ✅ Done | Add meal modal: title and close on one row; repeat toolbar; name and time match why-eating width | Confirmed on-device 2026-10-03. Release note v1051. |
| [#1075](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1075) | ✅ Done | Meal name templates: same order in Settings and the meal-name list; drag to reorder | Confirmed on-device 2026-10-03. Release note v1050. |
| [#1074](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1074) | ✅ Done | Day: restore water pin-to-top (not sticky); sticky remains КБЖУ-only | Confirmed on-device 2026-10-03. Release note v1049. |
| [#1073](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1073) | ✅ Done | Day: water must not be sticky — only КБЖУ sticks | Confirmed on-device 2026-10-03. Release note v1048. |
| [#1072](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1072) | ✅ Done | Edit meal: give scrollbar room so it sits right of content | Confirmed on-device 2026-10-03. Release note v1047. |
| [#1069](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1069) | ✅ Done | Add food: keep dropdown visible when dismissing keyboard | Confirmed on-device 2026-10-03. Release note v1046. |
| [#1068](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1068) | ✅ Done | Add food: expand search and Recent dropdown height | Confirmed on-device 2026-10-03. Release note v1045. |

---

## Tier 178 — Live feedback (2026-10-03)

_Closed rows only. Open / pending items stay in the active file._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#1079](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1079) | ✅ Done | Goal reached date is the weigh-in day; next goal starts that day | Confirmed on-device 2026-10-03. Release note v1054. |
| [#1080](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1080) | ✅ Done | Morning note: cross dismisses an empty note so the day can have none | Confirmed on-device 2026-10-03. Release note v1055. |
| [#1082](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1082) | ✅ Done | Add-meal search: keyboard opens only on the second tap | Confirmed on-device 2026-10-04. Release note v1056. |

---

## Tier 179 — Live feedback (2026-10-04)

_Closed rows only. Open / pending items stay in the active file._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#1083](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1083) | ✅ Done | Add-meal search: add the missing label above the field | Confirmed on-device 2026-10-04. Release note v1057. |
| [#1084](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1084) | ✅ Done | Add-meal dropdown: rename «Добавить...» to «Ещё» | Confirmed on-device 2026-10-04. Closed control reads More / «Ещё»; menu items unchanged. |

---

## Tier 180 — Live feedback (2026-10-05)

_Closed rows only. Open / pending items stay in the active file._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#1086](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1086) | ✅ Done | Offer to add imported food to the current meal after catalog import | Confirmed on-device 2026-10-06 — imported foods can be added to the current meal without searching again. Release note v1059. |

---

## Tier 181 — Live feedback (2026-10-06)

_Closed rows only. Open / pending items stay in the active file._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#1087](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1087) | ✅ Done | AutoSleep screenshot import uses deep sleep as total sleep and leaves deep sleep blank | Confirmed on-device 2026-10-06 — AutoSleep screenshot import keeps total sleep and deep sleep in their correct fields. Release note v1060. |

---

## Tier 182 — Goal feedback (2026-10-08)

_Closed rows only. Open / pending items stay in the active file._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#1089](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1089) | ✅ Done | Use duration-neutral goal wording across Russian and English UI | Confirmed on-device 2026-10-08. Goal copy describes the chosen period and weight-loss pace remains explicitly per week in RU/EN. Release note v1061; deployment follow-up confirmed successful. |
| [#1090](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1090) | ✅ Done | Preserve an early-reached goal on its achievement date when starting the next goal | Confirmed on-device 2026-10-09. The early-reached goal remains on its achievement date when the next goal starts that day. Release note v1062. |

---

## Tier 183 — Goal and meal feedback (2026-10-09)

_Closed rows only. Open / pending items stay in the active file._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#1092](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1092) | ✅ Done | Goal form: do not warn about overlap for a same-day goal handoff | Confirmed on-device 2026-10-09. Same-day goal handoffs no longer warn; starts before the previous end still warn. Release note v1064. |
| [#1091](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1091) | ✅ Done | Goal achieved dialog: remove obsolete wait-until-week-end badge instruction | Confirmed on-device 2026-10-10. Removed obsolete badge waiting copy from the dialog, Day banner, and Goal nudge in EN/RU. Release note v1063. |
| [#1093](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1093) | ✅ Done | Add meal: suggest the meal name based on current local time | Confirmed on-device 2026-10-09. Suggestions follow the agreed breakfast, lunch, snack, dinner, and night-food periods; manual choices remain available. Release note v1065. |

---

## Tier 184 — Search feedback (2026-10-12)

_Closed rows only. Open / pending items stay in the active file._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#1094](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1094) | ✅ Done | Food search: match words in any order and ignore capitalization | Confirmed on-device 2026-10-12. All query words match independently of order and capitalization; Russian/English names and partial-word search are preserved. Release note v1066. |

---

## Tier 185 — Meal feedback (2026-10-15)

_Closed rows only. Open / pending items stay in the active file._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#1095](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1095) | ✅ Done | Refresh suggested meal name when selected meal time changes | Confirmed on-device 2026-10-15 — changing the selected meal time refreshes the suggested name. Explicitly chosen names are preserved. Release note v1067. |

---

## Tier 186 — Dependency security and Apple HealthKit live sync (2026-10-17)

_Allow Dependabot to update `sharp` to the non-vulnerable release; ship live HealthKit sync from the native iOS shell._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#1097](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1097) | ✅ Done | Unblock Dependabot security updates for sharp | Updated the sharp override and lockfile to 0.35.5 in commit 4b6afaf90; the GitHub Pages deployment succeeded in run 39049006895. |
| [#1098](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1098) | ✅ Done | iOS HealthKit: weight + sleep sync (Settings) | Confirmed on-device 2026-10-18. HealthKit weight and sleep sync works in Settings (build 3). |
| [#1099](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1099) | ✅ Done | iOS HealthKit: period / menstrual flow → onPeriod | Confirmed on-device 2026-10-18. HealthKit period sync and the Cycle control under Health access work as expected. |

---

## Tier 187 — Live feedback (2026-10-18)

_Closed rows only. Open / pending items stay in the active file._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#1100](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1100) | ✅ Done | Day: indicate weight/sleep synced from Apple Health | Confirmed on-device 2026-10-18. The Day screen identifies synced weight and sleep; indicators clear on edit or delete. |
| [#1102](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1102) | ✅ Done | Regression: native Export backup fails after #1101 | Confirmed on-device 2026-10-18 (TestFlight build 9 / v1075). |
| [#1101](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1101) | ✅ Done | Native: Export backup save/share location (like PWA) | Confirmed on-device 2026-10-18 — export opens share/save sheet. |
| [#1103](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1103) | ✅ Done | Settings: collapse chevron dead while search active | Confirmed on-device 2026-10-18 — collapse works while search is applied. |
| [#1107](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1107) | ✅ Done | iOS Day: Health steps sync does not persist | Confirmed on-device 2026-10-19 — synced steps persist after leaving and returning to the day; raised the accepted steps maximum to 100k. |
| [#1106](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1106) | ✅ Done | iOS HealthKit: synced steps total does not match Apple Health day total | Confirmed on-device 2026-10-19 — the synced steps total now matches Apple Health's day total. |
| [#1105](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1105) | ✅ Done | iOS Day: sync empty weight/sleep/steps from Health | Confirmed on-device 2026-10-19 — empty Day fields sync the selected weight, sleep, or steps value from Apple Health. |
| [#1104](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1104) | ✅ Done | iOS HealthKit: steps sync on Settings Sync | Confirmed on-device 2026-10-19 — Settings Sync imports the Apple Health steps total and records its provenance. |

---

## Tier 188 — Live feedback (2026-10-20)

_Closed rows only. Open / pending items stay in the active file._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#1109](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1109) | ✅ Done | Day: КБЖУ strip must not auto-pin/collapse on scroll | Confirmed on-device 2026-10-21. Scroll no longer auto-collapses the КБЖУ strip; pinning still collapses macros. |
| [#1108](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1108) | ✅ Done | iOS: daily reminder fires even when today is already logged | Confirmed on-device 2026-10-21. The reminder skips today when that day already has a log. |

## Tier 190 — Dishes last eaten (2026-10-22)

_Closed rows only. Open / pending items stay in the active file._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#1111](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1111) | ✅ Done | Settings dishes: sort by last eaten and show that date | Confirmed on-device 2026-10-23. Last-eaten sorting and matching diary dates work in Settings. |

---

## Tier 191 — Dependabot security alerts (2026-10-26)

_Closed rows only. Open / pending items stay in the active file._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#1113](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1113) | ✅ Done | Clear open Dependabot security alerts | Confirmed 2026-10-26. Lockfile bumps cleared the open Dependabot alerts. |

---

## Tier 192 — iPhone web header blur (2026-10-29)

_Closed rows only. Open / pending items stay in the active file._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#1114](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1114) | ✅ Done | iPhone Safari and PWA: header title looks blurred | Confirmed on-device 2026-10-29. The header title is sharp in Safari and the home-screen PWA. The native iOS app header was left unchanged. |

---

## Tier 193 — Why I’m doing this (2026-10-31)

_Closed rows only. Open / pending items stay in the active file._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#1115](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1115) | ✅ Done | Day: optional Why I am doing this cards under the weekly target | Confirmed on-device 2026-11-04. Optional reasons under the weekly target work as cards (edit, reorder, confirmed delete). |

---

## Tier 194 — Live feedback (2026-11-03)

_Closed rows only. Open / pending items stay in the active file._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#1116](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1116) | ✅ Done | Apple Health weight import shows float junk (83.45 → 83.44999694824219) | Confirmed on-device 2026-11-04. Imported weight shows two decimals (e.g. 83.45) instead of float junk. |
| [#1117](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1117) | ✅ Done | Shared-dish QR: scan from photo fails to read the code | Confirmed on-device 2026-11-04. Shared-dish QR scan from photo reads the code more reliably. |

---

## Tier 195 — Live feedback (2026-11-05)

_Closed rows only. Open / pending items stay in the active file._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#1118](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1118) | ✅ Done | Round shared-dish QR macros to 1–2 decimal places | Confirmed on-device 2026-11-07. Shared-dish QR macros round to two decimals. |

---

## Tier 196 — App Store public pages (2026-11-06)

_Closed rows only. Open / pending items stay in the active file._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#1121](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1121) | ✅ Done | App Store Connect: paste Support and Marketing URLs after public pages ship | Confirmed on-device 2026-11-07. Support `/support` and Marketing `/welcome` set on Connect version 1.0.1 (build 23). |
| [#1119](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1119) | ✅ Done | App Store: public marketing page for Developer Website | Confirmed on-device 2026-11-07. Public `/welcome` page works for App Store visitors. |
| [#1120](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1120) | ✅ Done | App Store: public `/support` page with contact email | Confirmed on-device 2026-11-07. Public `/support` page with contact email works. |
| [#1122](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1122) | ✅ Done | Author credit: use “Zhanna M.” — drop full surname everywhere in the app | Confirmed on-device 2026-11-07. Author credit uses Zhanna M. (short form). |

---

## Tier 197 — Live feedback (2026-11-08)

_Closed rows only. Open / pending items stay in the active file._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#1123](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1123) | ✅ Done | iOS App Store: daily reminder still fires when today already has a log | Confirmed on-device 2026-11-09. Hardened #1108 one-shot sync (serialize races; skip schedule when IndexedDB unknown). TestFlight 1.0.2 build 24. |

---

## Tier 198 — Exemplary day and weight averages (2026-11-14)

_Closed rows only. Open / pending items stay in the active file._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#1125](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1125) | ✅ Done | Day: optional link to an exemplary day the user can change | Confirmed on-device 2026-11-16. The link at the bottom of Day opens a past day near the weekly pace, and that day can be changed. |
| [#1126](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1126) | ✅ Done | Day: optional average weight for the past week, month, and year | Confirmed on-device 2026-11-16. Week, month, and year averages show as numbers under the weight on Day. |

---

## Tier 199 — Live feedback and Dependabot (2026-11-18)

_Closed rows only. Open / pending items stay in the active file._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#1127](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1127) | ✅ Done | Day: explain how the exemplary day is chosen | Confirmed on-device 2026-11-19. Info icon beside the Day link explains closest qualifying day (two meals, calories in range, next weigh-in at least 200 g lower), not the largest loss. |
| [#1128](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1128) | ✅ Done | Clear open Dependabot npm alerts | Confirmed on-device 2026-11-19. Overrides for systeminformation, qs, and minimatch; dismissed withdrawn deepmerge #117. Production audit still clean. |

---

## Tier 200 — Live feedback (2026-11-20)

_Closed rows only. Open / pending items stay in the active file._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#1129](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1129) | ✅ Done | Day: show weight averages (week/month/year) with two decimal places | Confirmed on-device 2026-11-21. Week/month/year averages under morning weight show two decimals. |

---

## Tier 201 — About app version (2026-11-23)

_Closed rows only. Open / pending items stay in the active file._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#1130](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1130) | ✅ Done | About: show installed mobile app version and store version history | Confirmed on-device 2026-11-23. About shows native version/build at runtime (web says web version), lists App Store 1.0 and 1.0.2, and labels the release-notes number as an internal counter. |

---

## Tier 202 — Live feedback (2026-11-26)

_Closed rows only. Open / pending items stay in the active file._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#1131](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1131) | ✅ Done | Add food: require title and at least one macro before save | Confirmed on-device 2026-12-06. Save stays disabled until trimmed title and at least one of protein/fat/carbs. |
| [#1132](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1132) | ✅ Done | Settings: stop body composition from a chosen date without hiding past data | Confirmed on-device 2026-12-01. Per-item stop date in `trackingStopDates` (backup settings). `isTrackingActiveOn` keeps Day body composition before that date, including saved values, and hides it on/after. No date + off still hides every day. Turning the switch back on clears the date. Control is wired only for body composition. |

---

## Tier 203 — Stop tracking from a date (2026-11-29)

_Closed rows only. Open / pending items stay in the active file._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#1133](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1133) | ✅ Done | Settings: stop any tracking item from a chosen date (keep past data) | Confirmed on-device 2026-12-01. Reuses `trackingStopDates`, `isTrackingActiveOn`, and `TrackingStopDateControl`. Day entry fields hide on/after that date. Custom metrics use one key each, `customMetric:<id>`. Cycle stays on History only, so it has no stop date. |

---

## Tier 204 — Per-meal calorie targets (2026-12-02)

_Closed rows only. Open / pending items stay in the active file._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#1135](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1135) | ✅ Done | Goals: per-meal calorie targets that sum to the daily goal, with Suggest | Confirmed on-device 2026-12-06. Goal fields + Suggest 30/35/15/20; must sum to daily; validate-only edit UX. |
| [#1136](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1136) | ✅ Done | Day: show remaining or over calories per meal against meal targets | Confirmed on-device 2026-12-06. Quiet remaining/over line on meal card (slot-shared totals). |
| [#1137](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1137) | ✅ Done | Add meal: live remaining or over calories against the meal target | Confirmed on-device 2026-12-06. Live line in Add meal composition; secondary to daily remaining. |

---

## Tier 205 — Meal feedback (2026-12-04)

_Closed rows only. Open / pending items stay in the active file._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#1140](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1140) | ✅ Done | Day/Add meal: soft carry-forward unused earlier-meal calories into later meal banners | Confirmed on-device 2026-12-06. Soft carry-forward into later remaining banners; Goals targets unchanged. |
| [#1141](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1141) | ✅ Done | Settings: meal time intervals; Add meal suggests from those intervals | Confirmed on-device 2026-12-06. From–to intervals + import-default clocks; Add meal suggests from those intervals. |
| [#1142](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1142) | ✅ Done | Second meal in the same slot/interval: shared calorie budget and quiet remaining/over only | Confirmed on-device 2026-12-06. Shared slot budget via sumSameSlotKcal; quiet remaining/over only. |

---

## Tier 206 — Meal times UX (2026-12-06)

_Closed rows only. Open / pending items stay in the active file._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#1143](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1143) | ✅ Done | Settings: Edit/Save (view vs edit) for default meal times section | Confirmed on-device 2026-12-08. View mode read-only; Edit + Save at bottom; Cancel discards draft. |
| [#1144](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1144) | ✅ Done | Day: meal at 11 still titled Lunch after breakfast interval includes that hour | Confirmed on-device 2026-12-08. Timed builtin labels re-resolve via displayMealLabel / resolvedMealSlotKey when Settings intervals move. |

---

## Tier 207 — Live feedback (2026-12-14)

_Closed rows only. Open / pending items stay in the active file._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#1146](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1146) | ✅ Done | Remaining calories no longer show for breakfast, lunch, dinner, and snacks | Confirmed on-device 2026-12-16. Saving clears a meal name that matches the positional default (Breakfast / Lunch / Dinner / Snack). The remaining line only read the stored name, so those four cards went blank. A blank name now counts as that slot again. |

---

## Tier 208 — Live feedback (2026-12-20)

_Closed rows only. Open / pending items stay in the active file._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#1147](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1147) | ✅ Done | Share dishes sheet: show weight, calories, macros per dish and totals | Confirmed on-device 2026-12-31. Share dishes sheet lists each dish’s weight, calories, and macros plus a meal total. |
| [#1148](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1148) | ✅ Done | Day screen: Download button to export the selected day | Confirmed on-device 2026-12-31. Day header Download menu exports the selected day as CSV or PDF. |
| [#1149](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1149) | ✅ Done | Per-meal calorie targets visible only on the Goal edit screen; show them in view mode too | Confirmed on-device 2026-12-31. Day meals show the current goal’s per-meal calorie targets in view mode. |
| [#1150](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1150) | ✅ Done | Exemplary day suggestion: allow days with a real next-morning weight drop even when calories exceeded daily target | Confirmed on-device 2026-12-31. Exemplary-day suggestions include a real next-morning weight drop even when calories went over the daily target. |
| [#1151](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1151) | ✅ Done | Add copy icon for default JSON format in catalog food import | Confirmed on-device 2026-12-31. Catalog food import copies a default JSON template from the paste area. |

---

## Tier 209 — Live feedback (2026-12-21)

_Closed rows only. Open / pending items stay in the active file._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#1152](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1152) | ✅ Done | Day CSV export: include next-morning weight so yesterday's food can be compared to today's weigh-in | Confirmed on-device 2026-12-31. Day CSV includes next-morning weight so yesterday’s food can be compared to today’s weigh-in. |

