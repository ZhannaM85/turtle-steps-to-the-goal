import { useRef, useState } from 'react'
import {
  countUntimedSlotMeals,
  stampSlotDefaultsOnUntimedMeals,
} from '@/domain/dailyEntry'
import type {
  MealSlotDefaultTimes,
  MealSlotInterval,
  MealSlotIntervals,
  MealSlotKey,
} from '@/shared/lib/mealLabel'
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

function cloneIntervals(intervals: MealSlotIntervals): MealSlotIntervals {
  return {
    breakfast: { ...intervals.breakfast },
    lunch: { ...intervals.lunch },
    snack: { ...intervals.snack },
    dinner: { ...intervals.dinner },
  }
}

function intervalRowInvalid(interval: MealSlotInterval): boolean {
  return (
    interval.from !== '' &&
    interval.to !== '' &&
    interval.to < interval.from
  )
}

export function SettingsMealSlotTimesSection() {
  const t = useTranslation()
  const mealSlotDefaultTimes = useMealSlotDefaultTimesStore(
    (state) => state.times,
  )
  const mealSlotIntervals = useMealSlotDefaultTimesStore(
    (state) => state.intervals,
  )
  const setTimes = useMealSlotDefaultTimesStore((state) => state.setTimes)
  const setIntervals = useMealSlotDefaultTimesStore(
    (state) => state.setIntervals,
  )
  // #1143 — view vs edit (ProfileSection shape): fields stay read-only
  // until Edit; Save commits the draft; Cancel discards it.
  const [isEditing, setIsEditing] = useState(false)
  const [draftTimes, setDraftTimes] = useState<MealSlotDefaultTimes>(
    mealSlotDefaultTimes,
  )
  const [draftIntervals, setDraftIntervals] = useState<MealSlotIntervals>(
    () => cloneIntervals(mealSlotIntervals),
  )
  const [slotApplyConfirmCount, setSlotApplyConfirmCount] = useState<
    number | null
  >(null)
  const [slotApplyDone, setSlotApplyDone] = useState<string | null>(null)
  const [slotApplyBusy, setSlotApplyBusy] = useState(false)
  const timesBeforeEditRef = useRef<MealSlotDefaultTimes | null>(null)

  const displayTimes = isEditing ? draftTimes : mealSlotDefaultTimes
  const displayIntervals = isEditing ? draftIntervals : mealSlotIntervals
  const anyIntervalInvalid = SLOT_ROWS.some(([slot]) =>
    intervalRowInvalid(displayIntervals[slot]),
  )

  function startEdit() {
    timesBeforeEditRef.current = { ...mealSlotDefaultTimes }
    setDraftTimes({ ...mealSlotDefaultTimes })
    setDraftIntervals(cloneIntervals(mealSlotIntervals))
    setSlotApplyDone(null)
    setIsEditing(true)
  }

  function cancelEdit() {
    setIsEditing(false)
    timesBeforeEditRef.current = null
  }

  function setDraftInterval(slot: MealSlotKey, patch: Partial<MealSlotInterval>) {
    setDraftIntervals((prev) => ({
      ...prev,
      [slot]: { ...prev[slot], ...patch },
    }))
  }

  async function offerApplySlotDefaultsIfImportTimesChanged(
    previous: MealSlotDefaultTimes,
    next: MealSlotDefaultTimes,
  ) {
    const changed = (Object.keys(next) as MealSlotKey[]).some(
      (slot) => previous[slot] !== next[slot],
    )
    if (!changed) return
    const entries = await new IndexedDbDailyEntryRepository().getAll()
    const count = countUntimedSlotMeals(entries)
    if (count === 0) return
    setSlotApplyDone(null)
    setSlotApplyConfirmCount(count)
  }

  function save() {
    if (anyIntervalInvalid) return
    const previousTimes = timesBeforeEditRef.current ?? mealSlotDefaultTimes
    setTimes({ ...draftTimes })
    setIntervals(cloneIntervals(draftIntervals))
    setIsEditing(false)
    timesBeforeEditRef.current = null
    void offerApplySlotDefaultsIfImportTimesChanged(previousTimes, draftTimes)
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
            const interval = displayIntervals[slot]
            const intervalInvalid = intervalRowInvalid(interval)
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
                      readOnly={!isEditing}
                      disabled={!isEditing}
                      onChange={(e) =>
                        setDraftInterval(slot, { from: e.target.value })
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
                      readOnly={!isEditing}
                      disabled={!isEditing}
                      onChange={(e) =>
                        setDraftInterval(slot, { to: e.target.value })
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
                      value={displayTimes[slot]}
                      readOnly={!isEditing}
                      disabled={!isEditing}
                      onChange={(e) =>
                        setDraftTimes((prev) => ({
                          ...prev,
                          [slot]: e.target.value,
                        }))
                      }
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
        <div className="flex flex-wrap gap-2">
          {isEditing ? (
            <>
              <Button
                type="button"
                size="sm"
                disabled={anyIntervalInvalid}
                onClick={save}
              >
                {t.settings.saveMealSlotTimesLabel}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={cancelEdit}
              >
                {t.settings.cancelMealSlotTimesLabel}
              </Button>
            </>
          ) : (
            <Button type="button" variant="outline" size="sm" onClick={startEdit}>
              {t.settings.editMealSlotTimesLabel}
            </Button>
          )}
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
