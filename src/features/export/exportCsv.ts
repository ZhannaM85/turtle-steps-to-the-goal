import type { DailyEntry } from '@/domain/dailyEntry'
import type { Sex } from '@/domain/stats'
import type { Dictionary } from '@/i18n'
import { addDays, format, parseISO } from 'date-fns'
import {
  dailyLogHeaderValues,
  dailyLogRowValues,
  includeWaterLogTable,
  mealLogHeaderValues,
  mealLogRows,
  mealLogRowValues,
  resolveAnalysisExportExtras,
  waterLogHeaderValues,
  waterLogRows,
  waterLogRowValues,
  type DailyLogExportExtras,
} from './dailyLogExport'

/** UTF-8 byte-order mark — prepend to the CSV Blob so Excel correctly
 * detects the encoding and doesn't mangle Cyrillic notes/mood labels if
 * the file is opened there instead of pasted into an LLM. Named/exported
 * rather than an inline literal since U+FEFF is otherwise invisible in a
 * diff. */
export const CSV_BOM = '﻿'

function csvField(value: string | number | boolean | undefined): string {
  if (value === undefined) return ''
  const text = String(value)
  // RFC 4180: quote (and double up embedded quotes) any field containing a
  // comma, quote, or newline — plain fields are left bare.
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

function csvRow(values: (string | number | boolean | undefined)[]): string {
  return values.map(csvField).join(',')
}

function csvTable(
  header: (string | number | boolean | undefined)[],
  rows: (string | number | boolean | undefined)[][],
): string {
  return [csvRow(header), ...rows.map(csvRow)].join('\r\n')
}

/**
 * #829 / #1152 — next calendar day's weight for each row date, looked up in
 * `allEntries` (not only the exported rows, so the last day of a range still
 * gets the morning after it).
 */
export function buildNextMorningWeightByDate(
  rowEntries: readonly DailyEntry[],
  allEntries: readonly DailyEntry[],
): Record<string, number> {
  const weightByDate = new Map<string, number>()
  for (const entry of allEntries) {
    if (entry.weightKg !== undefined) weightByDate.set(entry.date, entry.weightKg)
  }
  const result: Record<string, number> = {}
  for (const entry of rowEntries) {
    const next = weightByDate.get(
      format(addDays(parseISO(entry.date), 1), 'yyyy-MM-dd'),
    )
    if (next !== undefined) result[entry.date] = next
  }
  return result
}

/**
 * #829 / #832 / #899 / #1152 — Next Morning Weight and its change from the
 * day's own weight, on CSV only when the caller passes
 * `extras.nextMorningWeightByDate` (Send day and Settings CSV). A one-day
 * export dates the header with the next calendar date. Excel/Markdown stay
 * unchanged.
 */
function withNextMorningWeightColumn(
  headers: (string | number | boolean | undefined)[],
  rows: (string | number | boolean | undefined)[][],
  sortedEntries: DailyEntry[],
  t: Dictionary,
  extras?: DailyLogExportExtras,
): [
  (string | number | boolean | undefined)[],
  (string | number | boolean | undefined)[][],
] {
  if (extras?.nextMorningWeightByDate === undefined) {
    return [headers, rows]
  }
  const dayDate = extras.labelDate
  const weighInDate = dayDate
    ? format(addDays(parseISO(dayDate), 1), 'yyyy-MM-dd')
    : undefined
  return [
    [
      headers[0],
      headers[1],
      t.exportXlsx.nextMorningWeightColumn(weighInDate),
      t.exportXlsx.nextMorningWeightChangeColumn,
      ...headers.slice(2),
    ],
    rows.map((row, index) => {
      const entry = sortedEntries[index]!
      const next = extras.nextMorningWeightByDate?.[entry.date]
      const change =
        next !== undefined && entry.weightKg !== undefined
          ? Math.round((next - entry.weightKg) * 100) / 100
          : undefined
      return [row[0], row[1], next, change, ...row.slice(2)]
    }),
  ]
}

/**
 * Same "Daily Log" shape as exportXlsx.ts's first sheet (#123), as flat
 * CSV text — no `exceljs` dependency needed for this, CSV is simple enough
 * to hand-write. Meant for pasting into an LLM conversation for analysis
 * (#125): CSV is far more token-efficient than JSON (no repeated key names
 * per row) and parses more reliably than a binary .xlsx.
 *
 * #225: waist/hip/body fat columns added alongside sleep/steps.
 * #743: Daily Log also includes body composition, fiber, electrolytes, and
 * custom-metric columns; #853 adds a note column after each custom-metric
 * value. A second Meals table follows after a blank line
 * (Excel already had that sheet — CSV/Markdown had been one table only).
 * #849: a third Water table (date, amount, time) follows Meals.
 */
export function buildDailyLogCsv(
  dailyEntries: DailyEntry[],
  t: Dictionary,
  sex?: Sex,
  extras?: DailyLogExportExtras,
): string {
  const sortedEntries = [...dailyEntries].sort((a, b) =>
    a.date.localeCompare(b.date),
  )
  const resolvedExtras = resolveAnalysisExportExtras(sortedEntries, extras)
  const daily = csvTable(
    ...withNextMorningWeightColumn(
      dailyLogHeaderValues(t, sex, resolvedExtras),
      sortedEntries.map((entry) => dailyLogRowValues(entry, t, resolvedExtras)),
      sortedEntries,
      t,
      resolvedExtras,
    ),
  )
  const meals = csvTable(
    mealLogHeaderValues(t, resolvedExtras),
    mealLogRows(sortedEntries, t, resolvedExtras).map((row) =>
      mealLogRowValues(row, t, resolvedExtras),
    ),
  )
  if (!includeWaterLogTable(resolvedExtras)) {
    return `${daily}\r\n\r\n${meals}`
  }
  const water = csvTable(
    waterLogHeaderValues(t),
    waterLogRows(sortedEntries).map((row) => waterLogRowValues(row, t)),
  )
  return `${daily}\r\n\r\n${meals}\r\n\r\n${water}`
}
