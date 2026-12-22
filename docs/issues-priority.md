# Issues Priority List

Active work queue only (open, pending validation, not started, partial). Closed history lives in [`docs/issues_priority_archived.md`](./issues-priority-archive/README.md) (archived 2026-08-04 because the combined file was too long for Preview — only through ~Tier 51 was visible).

Work top-to-bottom within each tier; dependencies are noted where order matters. When an issue is confirmed done, move its row to the archive (or mark Done and relocate on the next archive pass — prefer updating status here then moving closed rows to the archive file).

**One calendar day → one tier** (see `.cursor/rules/one-tier-per-day.mdc` / `docs/AGENT_WORKFLOW.md`): when filing more issues on a day that already has a tier, append to that tier — do not invent Tier N+1 with the same date.

---

## Tier 36 — iOS/Android native app store release (2026-07-23)

_The next big initiative, at the user's request: ship this PWA as installable native apps on the App Store and Play Store. Structured as one epic plus 14 focused child issues rather than a single giant checklist, matching how the rest of this repo's backlog works. Recommended approach (Capacitor, wrapping the existing Vite build rather than a rewrite) is documented in the epic; not yet implemented, filed for planning/sequencing only. **Reordered Android-first** (2026-07-23, at the user's request) — no developer accounts exist yet and the user is on Windows; iOS specifically requires a Mac to build/sign/submit (no way around it, Capacitor included), while Android needs only Android Studio (free, runs on Windows) and a one-time $25 fee vs. Apple's recurring $99/year. Getting-started checklist (accounts, tools, what to expect) saved outside this repo at `C:\Users\User\Projects\docs\turtle-steps-ideas\ios-android-release-checklist.md`, not duplicated here. Row order below is the new intended sequence, not issue-number order._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#304](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/304) | 🔲 Open | Epic: Ship iOS and Android native app store releases | Tracking issue only, links all 14 children below. Recommends Capacitor as the wrapping approach — reasoned default (fully local-first app, no backend/auth to re-point, Capacitor is the standard tool for exactly this "existing web app → native store presence" scenario), not yet locked in — see #305. Notes a valuable but out-of-scope follow-up: going native unlocks real push/local notifications for #171's daily reminder, previously closed as infeasible in #261 without a backend |
| [#316](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/316) | 🔲 Open | Android: Google Play Console enrollment + app signing setup | Account/business step, not code. $25 one-time fee, upload keystore, Play App Signing |
| [#317](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/317) | 🛠 Partial | Android: Play Store listing content + internal/closed testing track | English/Russian listing copy, privacy wording and screenshot/release checklist drafted in [play-store-listing.md](./play-store-listing.md) (2026-10-11). Owner review, assets, Data Safety and signed testing-track upload/device confirmation remain. Depends on #305, #311, #312, #316 |
| [#318](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/318) | 🔲 Open | Android: promote to production + submit for Play Store review | Depends on #317 |

---

## Tier 47 — Wearable/health-app data sources (2026-07-24)

_User asked about pulling data from Apple Health and Zepp Life. Researched via WebSearch before filing (neither has a public cloud API — both are on-device-only frameworks gated behind a native/hybrid mobile app), then confirmed scope with the user via `AskUserQuestion`: file the two integrations as correctly-scoped, blocked-until-mobile-app epics, plus a third, independently-buildable issue for importing manual data exports. A speculative fourth option (directly integrating Zepp's unofficial, undocumented API) was floated but **not** filed — the user didn't select it, and it would've needed a new backend component (this app is currently 100% client-side/IndexedDB) just to proxy credentials to an endpoint that could break at any time with no notice, for data Health Connect can already surface officially instead (see #335)._

| # | Status | Issue | Notes |
|---|--------|-------|-------|

---

## Tier 186 — Apple HealthKit live sync (2026-10-17)

_Live HealthKit sync from the native iOS shell (Settings), after App Store / TestFlight path landed. Weight + sleep first; period as a follow-up. Does not wait on #315 App Review._

| # | Status | Issue | Notes |
|---|--------|-------|-------|

---

## Tier 187 — Live feedback (2026-10-18)

_Export share sheet; Settings search collapse; Apple Health steps + Day per-field sync; steps total mismatch._

| # | Status | Issue | Notes |
|---|--------|-------|-------|

---

## Tier 188 — Live feedback (2026-10-20)

_Daily reminder notification should skip days that already have a log. Day КБЖУ / remaining-calories must not auto-pin or auto-collapse on scroll._

| # | Status | Issue | Notes |
|---|--------|-------|-------|

---

## Tier 189 — Live feedback (2026-10-21)

_Apple Health sleep imported onto Day for 21 Oct 2026 does not match the night (7h 4m and 15h 58m vs AutoSleep 8h 54m)._

| # | Status | Issue | Notes |
|---|--------|-------|-------|

---

## Tier 190 — Dishes last eaten (2026-10-22)

_Settings → Dishes can be sorted by when the food was last eaten, and each row shows that diary day, so a search for something like cookies answers when it was last eaten._

| # | Status | Issue | Notes |
|---|--------|-------|-------|

---

## Tier 192 — iPhone web header blur (2026-10-29)

_Safari and the home-screen PWA show a blurred header title. The native iOS app stays sharp and must not change. Same frost as My Money #321._

| # | Status | Issue | Notes |
|---|--------|-------|-------|

---

## Tier 193 — Why I’m doing this (2026-10-31)

_On Day, an opt-in section under the weekly target holds several reasons for losing weight. It stays collapsed until opened. Saved reasons are cards you can edit, reorder, and delete after confirmation. Off until What to track is turned on. Not on the Goal page, and a new goal does not clear them._

| # | Status | Issue | Notes |
|---|--------|-------|-------|

---

## Tier 194 — Live feedback (2026-11-03)

_Apple Health weight import wrote float junk into the morning weight field (83.45 → 83.44999694824219); noticed when the weekly goal was reached. Shared-dish QR scan from photo fails to read the code._

| # | Status | Issue | Notes |
|---|--------|-------|-------|

---

## Tier 199 — Live feedback and Dependabot (2026-11-18)

_On Day, the exemplary-day line needs a short explanation of how that day is chosen. A nearby drop of about 350 g is the closest qualifying day, not the biggest loss in the history. Also clear open Dependabot npm alerts that are development/transitive only._

| # | Status | Issue | Notes |
|---|--------|-------|-------|

---

## Tier 201 — About app version (2026-11-23)

_About should show which mobile build is installed. The release-notes number is an internal counter, not the App Store version._

| # | Status | Issue | Notes |
|---|--------|-------|-------|

---

## Tier 202 — Live feedback (2026-11-26)

_Add food allows save with an empty title and empty macros; title must be required and at least one macro filled. Body composition What-to-track off should be able to stop from a chosen date so past Day entries stay visible._

| # | Status | Issue | Notes |
|---|--------|-------|-------|

---

## Tier 203 — Stop tracking from a date (2026-11-29)

_Any other optional Day tracking item can stop from a chosen date, using the same stop-date map as body composition. Earlier days stay editable. History, Overview, charts, and averages are not filtered by the date._

| # | Status | Issue | Notes |
|---|--------|-------|-------|

---

## Tier 204 — Per-meal calorie targets (2026-12-02)

_Optional Goals targets for breakfast / lunch / snack / dinner that must sum to the daily calorie goal, with a front-loaded Suggest (30/35/15/20). Quiet remaining/over banners on Day meal cards and in Add meal. #1135 first; #1136 and #1137 after._

| # | Status | Issue | Notes |
|---|--------|-------|-------|

---

## Tier 205 — Meal feedback (2026-12-04)

_Soft carry-forward of unused earlier meal-slot calories into later banners (#1140). Settings meal-time **intervals** (#1141). Second meal in the same slot/interval shares one budget; quiet remaining/over only (#1142)._

| # | Status | Issue | Notes |
|---|--------|-------|-------|

---

## Tier 206 — Meal times UX (2026-12-06)

_Settings default meal times need Edit/Save (view vs edit). After widening breakfast to 05:00–12:59, a Day meal at 11:31 still shows as Lunch._

| # | Status | Issue | Notes |
|---|--------|-------|-------|

---

## Tier 207 — Live feedback (2026-12-14)

_Remaining calories no longer show for breakfast, lunch, dinner, and snacks._

| # | Status | Issue | Notes |
|---|--------|-------|-------|

---

## Tier 208 — Live feedback (2026-12-20)

_Share dishes sheet (meal QR export) shows only dish names; needs weight, calories, macros per dish and meal totals. Day screen Download button for the selected day. Per-meal calorie targets visible in view mode, not only in goal editing. Exemplary day suggestion allows real next-morning weight drops above calorie target. Catalog food import copies a default JSON template._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#1147](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1147) | 🔍 Pending validation | Share dishes sheet: show weight, calories, macros per dish and totals | `ShareFoodBatchBody` now shows a muted `36 г · 94 ккал · Б 3 г · Ж 1 г · У 18 г` line under each dish name (logged portion via `calorieItemToShareMealItem`) and an «Итого» row summing defined values. QR, Share, Copy link unchanged. |
| [#1148](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1148) | 🔍 Pending validation | Day screen: Download button to export the selected day | User picked a CSV/PDF menu (2026-12-22). `DayDownloadMenu` (Radix popover) sits in the Day header action beside Send day, always visible, disabled with nothing logged. CSV/PDF logic moved to `local-transfer/dayFileExports.ts`, shared with the Send day sheet; CSV now goes through `downloadOrShareFile` so the iOS shell opens the native save sheet instead of a bare `<a download>`. |
| [#1149](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1149) | 🔍 Pending validation | Per-meal calorie targets visible only on the Goal edit screen; show them in view mode too | User picked the top of Day's meals section (2026-12-22). `MealList` renders «Цель по приёмам, ккал: Завтрак 431 · Обед 503 · Перекус 216 · Ужин 288» from the current goal's `mealCalorieTargetsKcal`; hidden when the goal has none. |
| [#1150](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1150) | 🔍 Pending validation | Exemplary day suggestion: allow days with a real next-morning weight drop even when calories exceeded daily target | `suggestExemplaryDays` no longer has an upper calorie ceiling — only the non-crash floor (80% of target / 75% of typical day), `≥ 2` meals, and `≥ 0,2 кг` next-weigh-in drop. Suggestion label, tooltip, and Settings hint (EN/RU) no longer claim «в пределах нормы». |
| [#1151](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1151) | 🔍 Pending validation | Add copy icon for default JSON format in catalog food import | Copy icon on the JSON paste area in Settings and the Add meal import dialog. Copies a ready-to-edit template with required macros, optional metadata, and LDL fields; checkmark for two seconds. |

---

## Tier 209 — Live feedback (2026-12-21)

_Day CSV export should include the next morning's weight so yesterday's food can be compared to today's weigh-in._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
| [#1152](https://github.com/ZhannaM85/turtle-steps-to-the-goal/issues/1152) | 🔍 Pending validation | Day CSV export: include next-morning weight so yesterday's food can be compared to today's weigh-in | Send day CSV already had a dated next-morning column, but a one-day Settings CSV (same filename) did not. `buildDailyLogCsv` now adds next-morning weight + «Изменение к утру (кг)» on both Send day and Settings CSV (`buildNextMorningWeightByDate` looks up date + 1 across all entries, so the last day of a range still gets it). Range header is undated; one-day header stays `Вес YYYY-MM-DD`. Excel/Markdown unchanged. |

---

## Tier 163 — Live feedback (2026-09-15)

_Day КБЖУ / export labels & gating; Day date-nav checkmark; PDF HTML+CSS stack (#905) + diary follow-ups; sticky page tops._

| # | Status | Issue | Notes |
|---|--------|-------|-------|

---

## Tier 164 — PDF diary export and browser feedback (2026-09-16)

_Reported from iPhone PDF previews and local Chrome._

| # | Status | Issue | Notes |
|---|--------|-------|-------|

---

## Tier 172 — Live feedback (2026-09-26)

_The meal-name list fits its longest option and opens over the sheet instead of pushing the page down. Meal search collapses the same dish when the name and per-100 g nutrition match, even if the saved portions differ. Zepp screenshot fill keeps visceral fat from the «Висцеральный жир» row. Day foods show a compact LDL-impact label, with the reason in Russian. Meal search includes the LDL staples from the food catalog. The parallel cholesterol list is removed; meal search uses the catalog only. Day LDL labels stay hidden until Settings turns them on. Adding or editing a food can set that food's LDL note when the setting is on. Meal search includes «Салат Коул слоу» with per-100 g macros and a helpful LDL label. AutoSleep screenshot fill keeps circled-z deep sleep when that duration is over 4 hours (5h 4m). Settings can paste a food JSON blob into that same catalog. Meal search includes the logged foods from the 58-food list, with per-100 g macros and an LDL note._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
---

## Tier 173 — Live feedback (2026-09-27)

_A shared-food QR or link keeps each food's LDL impact and reason, including when several foods share one code. Settings search filters sections and rows so a long Settings page does not have to be scrolled to find LDL, sleep, or import. Reaching a weekly goal unlocks starting the next one right away; the badge still waits for the end of the week. Updating a catalog food's LDL note refreshes that note on meals already logged. Scrolling Settings keeps a section’s pin and collapse chevron behind the sticky title and search. On Day, a one-line calorie strip appears after the КБЖУ cards scroll away, and the sections used most can be pinned under the date. That strip must not shake the page while scrolling. On a new goal, Suggest stays off until the weekly kilograms to lose are greater than 0. On add and edit food, Save stays pinned at the bottom while the fields scroll. Sharing several selected foods adds every one of them, not only the last. Collapsed КБЖУ keeps that compact calorie line in the header, and the line sticks only while the section is collapsed. Add meal shows the same LDL label on search suggestions and foods already in the meal when the setting is on. A pinned Day section stays first in the list even when it is expanded; only a collapsed pin sticks. Meal and day-analysis exports include the LDL impact and reason for each food when LDL indicators are on. A pasted or saved packaged food with a barcode updates that catalog product, including its brand, instead of adding a duplicate. The collapsed КБЖУ stripe has padding so it sits clear of the heading, the pin, and the next section. That collapsed line shows eaten calories and macros over the daily goal, with a slash. A Settings catalog paste puts those foods at the top of add-meal Recent without logging them first. Scrolling down on Day while calories and macros are expanded collapses that block into the compact line, which stays collapsed until it is opened again._

| # | Status | Issue | Notes |
|---|--------|-------|-------|

---

## Tier 174 — Live feedback (2026-09-28)

_On Day, calories and macros that collapsed on their own while scrolling down open again once that block is back in normal flow. A collapse from the chevron stays collapsed. The КБЖУ title has space above it inside the card. Section pins and chevrons sit on the title line. The collapsed calorie line wraps instead of being cut off, and that beige line runs the full width of the section. While that line stays pinned, an opaque bar reaches the scrollport edges and covers whatever scrolls under it. The empty bands under the date and under the КБЖУ block are about half as tall; the eaten and remaining cards keep their earlier spacing. Blank local screen on Windows when AutoSleep vs-yesterday files collided by case. Collapsed КБЖУ drops the card’s top padding so the title sits closer to the date header. The beige calorie line also loses its top margin under the title. Expanding a sticky collapsed КБЖУ stripe keeps the block under the date and paints the cards over the content below, without scrolling the page. Opening КБЖУ uses the same space under the title and the same full width as that collapsed line, so the block does not jump._

| # | Status | Issue | Notes |
|---|--------|-------|-------|

---

## Tier 175 — Live feedback (2026-09-29)

_Adding a food to a meal refreshes its place in Recent, including a built-in catalog food. Pasted foods still show without a meal log and rank by import time against that meal-add time._

| # | Status | Issue | Notes |
|---|--------|-------|-------|

---

## Tier 176 — Live feedback (2026-10-01)

_About and Features list what shipped in Tiers 172–175: optional LDL tags, the sticky calories-and-macros line and section pins on Day, Recent ranked by meal-add and catalog-import time, Settings catalog paste with barcode updates, one QR or link for several foods, Settings search, starting the next weekly goal as soon as this one is reached, and LDL in meal and day exports. Privacy notes that a food QR or link — and a day log shared the same way — leaves the device. About drops the line under «О приложении». Add meal’s five quick actions are tighter, and Import JSON uses the same catalog paste as Settings so those foods rank in Recent. Focusing the empty food search opens Recent as a solid list over the homemade chip and the meal note. Typing in that field opens matches in the same list, with Search online inside it. The homemade pill under search is hidden for now; saved homemade dishes stay. A night-food note is labeled «Заметка о ночной еде» and stays behind a pencil until it has text. Those five add-meal actions sit in one menu on the same row as why-eating, each half the width. The search dropdown no longer has Show all or Collapse; a long list scrolls inside the panel. Why am I eating? and Add… open over that sheet instead of pushing search and the foods below. A night-food note saves and cancels like the day note; cancel drops unsaved text, and an empty note returns to the pencil. Editing a meal leaves its note closed until the pencil, so the keyboard does not open on its own._

| # | Status | Issue | Notes |
|---|--------|-------|-------|

---

## Tier 177 — Live feedback (2026-10-02)

_The food search and Recent list under Add meal grows into the room above the keyboard and still scrolls inside the panel. Dismissing the keyboard leaves that list open; Escape, a picked food, or a tap outside once the keyboard is gone closes it. The meal sheet scrollbar sits to the right of the food cards instead of covering their icons. A Day water pin puts that section at the top of the page; water still scrolls away, and only the КБЖУ stripe stays sticky. Meal name templates share one stored order: Settings can drag them, and every meal-name list follows that order. Add meal puts the title and close on one row, and the meal name and time side by side on the same two-column row as Why am I eating? The repeat and info icons are gone from that sheet for now._

| # | Status | Issue | Notes |
|---|--------|-------|-------|

---

## Tier 178 — Live feedback (2026-10-03)

_On Цель, a past week that was reached early shows «Цель достигнута» on the weigh-in day. That goal’s range ends that day, and the next goal starts the same day. On Day, the cross on an empty morning note closes it so that day can have none; the heading and pencil stay. In Add meal, the first tap on «Поиск…» focuses the field and opens the keyboard._

| # | Status | Issue | Notes |
|---|--------|-------|-------|

---

## Tier 179 — Live feedback (2026-10-04)

_In Add meal, the food search field has «Поиск» above it, in the same style as the meal name and why-eating, and the field itself is empty. The actions menu beside why-eating is labeled «Ещё» / More instead of «Добавить…» / Add…._

| # | Status | Issue | Notes |
|---|--------|-------|-------|

---

## Tier 180 — Live feedback (2026-10-05)

_After catalog import from Add meal, offer to add the imported food to that current meal without searching for it again._

| # | Status | Issue | Notes |
|---|--------|-------|-------|

---

## Tier 181 — Live feedback (2026-10-06)

_AutoSleep screenshot import reads the deep-sleep duration into total sleep and leaves deep sleep blank._

| # | Status | Issue | Notes |
|---|--------|-------|-------|

---

## Tier 182 — Goal feedback (2026-10-08)

_Duration-neutral goal wording, and preserving the achievement date when an early-reached goal is followed by a new goal._

| # | Status | Issue | Notes |
|---|--------|-------|-------|

---

## Tier 183 — Goal and meal feedback (2026-10-09)

_Remove the obsolete instruction to wait until the end of the week for a goal badge, allow a same-day goal handoff without an overlap warning, and suggest meal names based on current local time._

| # | Status | Issue | Notes |
|---|--------|-------|-------|

---

## Tier 184 — Search feedback (2026-10-12)

_Food search should find names regardless of capitalization or query-word order._

| # | Status | Issue | Notes |
|---|--------|-------|-------|

---

## Tier 185 — Meal feedback (2026-10-15)

_Changing the selected meal time should refresh the automatically suggested meal name._

| # | Status | Issue | Notes |
|---|--------|-------|-------|
