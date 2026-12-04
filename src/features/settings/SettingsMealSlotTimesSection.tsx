import { useRef, useState } from 'react'
import {
  countUntimedSlotMeals,
  stampSlotDefaultsOnUntimedMeals,
} from '@/domain/dailyEntry'
import type { MealSlotKey } from '@/shared/lib/mealLabel'
import { IndexedDbDailyEntryRepository } from '@/infrastructure/persistence/indexeddb/dailyEntryRepository'
import { useTranslation } from '@/i18n'
import { useMealSlotDefaultTimesStore } from '@/stores'
import { Button } from '@/shared/ui/button'
import { CardContent, CardHeader, CardTitle } from '@/shared/ui/card'
import { Label } from '@/shared/ui/label'
import { TimeInput } from '@/shared/ui/time-input'
import { SettingsPinnableCard } from './SettingsPinnableCard'

const SLOT_ROWS = [
  ['breakfast', 0],
  ['lunch', 1],
  ['snack', 3],
  ['dinner', 2],
] as const

export function SettingsMealSlotTimesSection() {
  const t = useTranslation()
  const mealSlotDefaultTimes = useMealSlotDefaultTimesStore(
    (state) => state.times,
  )
  const mealSlotIntervals = useMealSlotDefaultTimesStore(
    (state) => state.intervals,
  )
  const setMealSlotTime = useMealSlotDefaultTimesStore(
    (state) => state.setSlotTime,
  )
  const setMealSlotInterval = useMealSlotDefaultTimesStore(
    (state) => state.setSlotInterval,
  )
  const [slotApplyConfirmCount, setSlotApplyConfirmCount] = useState<
    number | null
  >(null)
  const [slotApplyDone, setSlotApplyDone] = useState<string | null>(null)
  const [slotApplyBusy, setSlotApplyBusy] = useState(false)
  const slotFocusValueRef = useRef<Partial<Record<MealSlotKey, string>>>({})

  async function offerApplySlotDefaults(previous: string, next: string) {
    if (previous === next) return
    const entries = await new IndexedDbDailyEntryRepository().getAll()
    const count = countUntimedSlotMeals(entries)
    if (count === 0) return
    setSlotApplyDone(null)
    setSlotApplyConfirmCount(count)
  }

  async function applySlotDefaultsToExisting() {
    setSlotApplyBusy(true)
    try {
      const repo = new IndexedDbDailyEntryRepository()
      const entries = await repo.getAll()
      const { entries: changed, mealCount } = stampSlotDefaultsOnUntimedMeals(
        entries,
        useMealSlotDefaultTimesStore.getState().times,
      )
      for (const entry of changed) {
        await repo.upsert(entry)
      }
      setSlotApplyConfirmCount(null)
      setSlotApplyDone(t.settings.mealSlotApplyDoneLabel(mealCount))
    } finally {
      setSlotApplyBusy(false)
    }
  }

  return (
    <SettingsPinnableCard pinId="mealSlotTimes">
      <CardHeader>
        <CardTitle>{t.settings.mealSlotDefaultTimesLabel}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <span className="text-sm text-muted-foreground">
          {t.settings.mealSlotDefaultTimesDescription}
        </span>
        <div className="flex flex-col gap-4">
          {SLOT_ROWS.map(([slot, presetIndex]) => {
            const label = t.dailyEntry.defaultMealNamePresets[presetIndex]
            const interval = mealSlotIntervals[slot]
            const intervalInvalid =
              interval.from !== '' &&
              interval.to !== '' &&
              interval.to < interval.from
            return (
              <div key={slot} className="flex flex-col gap-2">
                <p className="text-sm font-medium text-foreground">{label}</p>
                <div className="flex flex-wrap items-end gap-3">
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor={`settings-meal-slot-${slot}-from`}>
                      {t.settings.mealSlotIntervalFromLabel}
                    </Label>
                    <TimeInput
                      id={`settings-meal-slot-${slot}-from`}
                      aria-label={`${label} ${t.settings.mealSlotIntervalFromLabel}`}
                      value={interval.from}
                      onChange={(e) =>
                        setMealSlotInterval(slot, { from: e.target.value })
                      }
                      className="w-32"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor={`settings-meal-slot-${slot}-to`}>
                      {t.settings.mealSlotIntervalToLabel}
                    </Label>
                    <TimeInput
                      id={`settings-meal-slot-${slot}-to`}
                      aria-label={`${label} ${t.settings.mealSlotIntervalToLabel}`}
                      value={interval.to}
                      onChange={(e) =>
                        setMealSlotInterval(slot, { to: e.target.value })
                      }
                      className="w-32"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor={`settings-meal-slot-${slot}`}>
                      {t.settings.mealSlotImportDefaultLabel}
                    </Label>
                    <TimeInput
                      id={`settings-meal-slot-${slot}`}
                      aria-label={`${label} ${t.settings.mealSlotImportDefaultLabel}`}
                      value={mealSlotDefaultTimes[slot]}
                      onFocus={() => {
                        slotFocusValueRef.current[slot] =
                          mealSlotDefaultTimes[slot]
                      }}
                      onChange={(e) => setMealSlotTime(slot, e.target.value)}
                      onBlur={(e) => {
                        const previous = slotFocusValueRef.current[slot] ?? ''
                        void offerApplySlotDefaults(previous, e.target.value)
                      }}
                      className="w-32"
                    />
                  </div>
                </div>
                {intervalInvalid && (
                  <p className="text-sm text-destructive" role="status">
                    {t.settings.mealSlotIntervalInvalidLabel}
                  </p>
                )}
              </div>
            )
          })}
        </div>
        {slotApplyConfirmCount !== null && (
          <div
            role="alertdialog"
            aria-label={t.settings.mealSlotApplyConfirmLabel(
              slotApplyConfirmCount,
            )}
            className="flex flex-col gap-2 rounded-lg border border-border bg-muted/40 p-3"
          >
            <p className="text-sm text-foreground">
              {t.settings.mealSlotApplyConfirmLabel(slotApplyConfirmCount)}
            </p>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                disabled={slotApplyBusy}
                onClick={() => void applySlotDefaultsToExisting()}
              >
                {t.settings.mealSlotApplyConfirmYes}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={slotApplyBusy}
                onClick={() => setSlotApplyConfirmCount(null)}
              >
                {t.settings.mealSlotApplyConfirmNo}
              </Button>
            </div>
          </div>
        )}
        {slotApplyDone && (
          <p className="text-sm text-muted-foreground" role="status">
            {slotApplyDone}
          </p>
        )}
      </CardContent>
    </SettingsPinnableCard>
  )
}
