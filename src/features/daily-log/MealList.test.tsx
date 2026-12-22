import 'fake-indexeddb/auto'
import { useTrackedFieldsStore } from "@/stores"
import { useState } from 'react'
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { CalorieEntry, DailyEntry } from '@/domain/dailyEntry'
import { elapsedParts, resolveLastMealInstant } from '@/domain/stats'
import { db } from '@/infrastructure/persistence/indexeddb'
import { useCopyYesterdayMealsStore, useEatingReasonTrackingStore, useGoalStore, useMealItemStore, useMealKcalVsYesterdayStore, useMealLabelPresetStore, useMealSlotDefaultTimesStore, useNutritionFactsStore, useRecipeStore, useSinceLastMealTimerStore } from '@/stores'
import {
  BUILTIN_MEAL_SLOT_DEFAULT_TIMES,
  BUILTIN_MEAL_SLOT_INTERVALS,
} from '@/shared/lib/mealLabel'
import { MealList } from './MealList'
import { openAddMealAction } from './openAddMealAction'

// #301 — a plain `onChange={vi.fn()}` never feeds a save back into
// MealList's own `calorieEntries` prop, which most tests don't need since
// they only assert against the mock's own call args. A test that both adds
// *and then* interacts with the resulting view-mode row (e.g. deleting it)
// needs the prop to actually reflect that save, so it wires a real
// controlled loop instead.
function ControlledMealList(props: {
  calorieEntries: CalorieEntry[]
  date: string
}) {
  const [entries, setEntries] = useState(props.calorieEntries)
  return (
    <MealList
      calorieEntries={entries}
      date={props.date}
      onChange={setEntries}
    />
  )
}

// #287 — Find-food toast tests interact with a heavier dialog plus an
// async IndexedDB round-trip; under full-suite CPU contention that can
// exceed vitest's 5000ms default.
vi.setConfig({ testTimeout: 15000 })

function makeDailyEntry(overrides: Partial<DailyEntry> = {}): DailyEntry {
  const now = '2026-01-01T00:00:00.000Z'
  return {
    id: 'entry-1',
    date: '2026-03-01',
    createdAt: now,
    updatedAt: now,
    ...overrides,
  }
}

beforeEach(async () => {
  useTrackedFieldsStore.setState(state => ({tracked: {...state.tracked, mealNotes: true, mealReactions: true}}))
  await db.dailyEntries.clear()
  await db.mealItems.clear()
  await db.recipes.clear()
  useMealItemStore.setState({ items: [], status: 'idle', error: null })
  useRecipeStore.setState({ recipes: [], status: 'idle', error: null })
  useEatingReasonTrackingStore.setState({
    enabled: false,
    customReasons: [],
    builtinLabelOverrides: {},
  })
  useSinceLastMealTimerStore.setState({ enabled: false })
  useMealKcalVsYesterdayStore.setState({ enabled: true })
  useMealLabelPresetStore.setState({ presets: [] })
  useMealSlotDefaultTimesStore.setState({
    times: { ...BUILTIN_MEAL_SLOT_DEFAULT_TIMES },
    intervals: {
      breakfast: { ...BUILTIN_MEAL_SLOT_INTERVALS.breakfast },
      lunch: { ...BUILTIN_MEAL_SLOT_INTERVALS.lunch },
      snack: { ...BUILTIN_MEAL_SLOT_INTERVALS.snack },
      dinner: { ...BUILTIN_MEAL_SLOT_INTERVALS.dinner },
    },
  })
  localStorage.clear()
  // #201 made the add row's default collapsed state depend on whether
  // `date` is in the past relative to the real clock — freeze "now" to
  // this file's own fixture "today" (2026-03-01) so the existing fixture
  // dates keep reading as today/future.
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 2, 1, 12, 0, 0))
})

afterEach(async () => {
  await db.dailyEntries.clear()
  await db.mealItems.clear()
  await db.recipes.clear()
  localStorage.clear()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

/**
 * MealList (#145) was extracted from DailyEntryForm.tsx so it can be
 * mounted standalone (DayDetail.tsx now does exactly that). Exhaustive
 * add / per-item-editor / barcode coverage lives in
 * AddMealDialog.test.tsx and MealItemEditorSheet's own suite. This file
 * covers MealList's own concerns: the add trigger, read-only meal cards,
 * the #461 in-place edit overlay wiring, copy-yesterday, and the fasting
 * toast.
 */
describe('MealList', () => {
  it('refreshes the automatic name before and after adding food when time changes (#1095)', async () => {
    vi.setSystemTime(new Date(2026, 2, 1, 6, 0, 0))
    const user = userEvent.setup()
    render(<ControlledMealList calorieEntries={[]} date="2026-03-01" />, { wrapper: MemoryRouter })
    await user.click(screen.getByRole('button', { name: '+ Add a meal' }))
    expect(screen.getByLabelText('Meal name')).toHaveTextContent('Breakfast')
    fireEvent.change(screen.getByLabelText('Time'), { target: { value: '14:20' } })
    expect(screen.getByLabelText('Meal name')).toHaveTextContent('Lunch')
    await user.click(await openAddMealAction(user, 'Add food'))
    await user.type(screen.getByLabelText('Dish name'), 'Soup')
    await user.type(screen.getByLabelText('kcal/100g'), '150')
    await user.type(screen.getByLabelText('Protein'), '1')
    await user.click(screen.getByRole('button', { name: 'Save' }))
    fireEvent.change(screen.getByLabelText('Time'), { target: { value: '20:00' } })
    expect(screen.getByLabelText('Meal name')).toHaveTextContent('Dinner')
    fireEvent.change(screen.getByLabelText('Time'), { target: { value: '' } })
    expect(screen.getByLabelText('Meal name')).toHaveTextContent('Dinner')
    await user.click(screen.getByRole('button', { name: 'Done' }))
    expect(screen.getByText('Dinner')).toBeInTheDocument()
  })

  it('preserves an explicitly picked name when time changes (#1095)', async () => {
    const user = userEvent.setup()
    render(<ControlledMealList calorieEntries={[]} date="2026-03-01" />, { wrapper: MemoryRouter })
    await user.click(screen.getByRole('button', { name: '+ Add a meal' }))
    await user.click(screen.getByRole('button', { name: 'Meal name' }))
    await user.click(screen.getByRole('option', { name: 'Breakfast' }))
    fireEvent.change(screen.getByLabelText('Time'), { target: { value: '14:20' } })
    expect(screen.getByLabelText('Meal name')).toHaveTextContent('Breakfast')
  })

  it.each([
    [21, 37, 'Dinner', '21:37'],
    [0, 30, 'Night food', '00:30'],
    [15, 0, 'Snack', '15:00'],
  ])('suggests the first meal by local time at %i:%i (#1093)', async (hour, minute, label, time) => {
    vi.setSystemTime(new Date(2026, 2, 1, hour, minute, 0))
    const user = userEvent.setup()
    render(
      <ControlledMealList calorieEntries={[]} date="2026-03-01" />,
      { wrapper: MemoryRouter },
    )
    await user.click(screen.getByRole('button', { name: '+ Add a meal' }))
    expect(screen.getByLabelText('Meal name')).toHaveTextContent(label)
    expect(screen.getByLabelText('Time')).toHaveValue(time)
    await user.click(screen.getByRole('button', { name: 'Meal name' }))
    await user.click(screen.getByRole('option', { name: 'Breakfast' }))
    expect(screen.getByLabelText('Meal name')).toHaveTextContent('Breakfast')
    expect(screen.getByLabelText('Time')).toHaveValue(time)
  })

  it('shows the add-meal trigger even with no meals yet', () => {
    render(
      <MealList calorieEntries={[]} date="2026-03-01" onChange={vi.fn()} />,
      { wrapper: MemoryRouter },
    )

    expect(screen.getByText('No meals yet')).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: '+ Add a meal' }),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: '+ Add another meal' }),
    ).not.toBeInTheDocument()
  })

  it('says Add another meal once the day already has a meal (#691)', () => {
    render(
      <MealList
        calorieEntries={[
          {
            id: 'm1',
            items: [{ id: 'i1', amountKcal: 200 }],
            createdAt: '2026-03-01T08:00:00.000Z',
          },
        ]}
        date="2026-03-01"
        onChange={vi.fn()}
      />,
      { wrapper: MemoryRouter },
    )

    expect(
      screen.getByRole('button', { name: '+ Add another meal' }),
    ).toBeInTheDocument()
  })

  it('asks before discarding an in-progress new meal on X (#494)', async () => {
    const user = userEvent.setup()
    render(
      <ControlledMealList calorieEntries={[]} date="2026-03-01" />,
      { wrapper: MemoryRouter },
    )

    await user.click(
      screen.getByRole('button', { name: '+ Add a meal' }),
    )
    await user.click(await openAddMealAction(user, 'Add food'))
    await user.type(screen.getByLabelText('Dish name'), 'Oatmeal')
    await user.type(screen.getByLabelText('kcal/100g'), '300')
    await user.type(screen.getByLabelText('Protein'), '1')
    await user.click(screen.getByRole('button', { name: 'Save' }))
    expect(screen.getAllByText('Oatmeal').length).toBeGreaterThan(0)

    await user.click(screen.getByRole('button', { name: 'Close' }))

    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(
      screen.getByText(
        'Leave without saving? Foods added here will be discarded.',
      ),
    ).toBeInTheDocument()
    expect(screen.getAllByText('Oatmeal').length).toBeGreaterThan(0)

    await user.click(screen.getByRole('button', { name: 'No' }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(
      screen.queryByText(
        'Leave without saving? Foods added here will be discarded.',
      ),
    ).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Close' }))
    await user.click(screen.getByRole('button', { name: 'Yes' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.queryByText('Oatmeal')).not.toBeInTheDocument()
    expect(screen.queryByText('Breakfast')).not.toBeInTheDocument()
  })

  it('keeps an in-progress new meal when Done is clicked (#491)', async () => {
    const user = userEvent.setup()
    render(
      <ControlledMealList calorieEntries={[]} date="2026-03-01" />,
      { wrapper: MemoryRouter },
    )

    await user.click(
      screen.getByRole('button', { name: '+ Add a meal' }),
    )
    await user.click(await openAddMealAction(user, 'Add food'))
    await user.type(screen.getByLabelText('Dish name'), 'Oatmeal')
    await user.type(screen.getByLabelText('kcal/100g'), '300')
    await user.type(screen.getByLabelText('Protein'), '1')
    await user.click(screen.getByRole('button', { name: 'Save' }))
    await user.click(screen.getByRole('button', { name: 'Done' }))

    expect(screen.getByText('Oatmeal')).toBeInTheDocument()
  })

  it('renames Breakfast→Lunch in the add flyout and keeps it on the card (#563)', async () => {
    vi.setSystemTime(new Date(2026, 2, 1, 9, 0, 0))
    const user = userEvent.setup()
    render(
      <ControlledMealList calorieEntries={[]} date="2026-03-01" />,
      { wrapper: MemoryRouter },
    )

    await user.click(
      screen.getByRole('button', { name: '+ Add a meal' }),
    )
    expect(screen.getByLabelText('Meal name')).toHaveTextContent('Breakfast')
    await user.click(screen.getByRole('button', { name: 'Meal name' }))
    await user.click(screen.getByRole('option', { name: 'Lunch' }))
    expect(screen.getByLabelText('Meal name')).toHaveTextContent('Lunch')

    await user.click(await openAddMealAction(user, 'Add food'))
    await user.type(screen.getByLabelText('Dish name'), 'Salad')
    await user.type(screen.getByLabelText('kcal/100g'), '150')
    await user.type(screen.getByLabelText('Protein'), '1')
    await user.click(screen.getByRole('button', { name: 'Save' }))
    await user.click(screen.getByRole('button', { name: 'Done' }))

    expect(screen.getByText('Lunch')).toBeInTheDocument()
    expect(screen.queryByText('Breakfast')).not.toBeInTheDocument()
    expect(screen.getByText('Salad')).toBeInTheDocument()
  })

  it('keeps the suggested meal name on the dropdown (#568/#845/#1002)', async () => {
    const user = userEvent.setup()
    render(
      <ControlledMealList calorieEntries={[]} date="2026-03-01" />,
      { wrapper: MemoryRouter },
    )

    await user.click(
      screen.getByRole('button', { name: '+ Add a meal' }),
    )
    const nameField = screen.getByLabelText('Meal name')
    expect(nameField).toHaveTextContent('Lunch')
    expect(nameField).toHaveAttribute('aria-haspopup', 'listbox')
    expect(screen.queryByRole('textbox', { name: 'Meal name' })).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Clear meal name' }),
    ).not.toBeInTheDocument()
  })

  it('does not prefill yesterday’s free-text title on a new meal (#843)', async () => {
    await db.dailyEntries.put(
      makeDailyEntry({
        date: '2026-02-28',
        calorieEntries: [
          {
            id: 'y1',
            label: 'Lunch',
            items: [{ id: 'yi1', name: 'Soup', amountKcal: 200 }],
            createdAt: '2026-02-28T13:00:00.000Z',
          },
          {
            id: 'y2',
            label: 'Lunch two',
            items: [{ id: 'yi2', name: 'Eggs', amountKcal: 150 }],
            createdAt: '2026-02-28T14:00:00.000Z',
          },
        ],
      }),
    )
    const user = userEvent.setup()
    render(
      <ControlledMealList
        calorieEntries={[
          {
            id: 't1',
            label: 'Lunch',
            items: [{ id: 'i1', name: 'Salad', amountKcal: 180 }],
            createdAt: '2026-03-01T13:00:00.000Z',
          },
        ]}
        date="2026-03-01"
      />,
      { wrapper: MemoryRouter },
    )

    await screen.findByText('↓ 20 kcal compared to yesterday')
    await user.click(
      screen.getByRole('button', { name: '+ Add another meal' }),
    )

    // #1093 — the current time suggests Lunch, regardless of used names.
    // Yesterday's free-text «Lunch two» stays off.
    expect(screen.getByLabelText('Meal name')).toHaveTextContent('Lunch')
    expect(
      screen.queryByRole('button', { name: "Repeat yesterday's dinner?" }),
    ).not.toBeInTheDocument()
    expect(screen.queryByDisplayValue('Lunch two')).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: /Lunch two/ }),
    ).not.toBeInTheDocument()
  })

  it('prefills the current time suggestion, not yesterday’s same-position template (#1093)', async () => {
    useMealLabelPresetStore.setState({
      presets: ['Breakfast', 'Lunch', 'Dinner', 'Snack', 'Night food'],
    })
    await db.dailyEntries.put(
      makeDailyEntry({
        date: '2026-02-28',
        calorieEntries: [
          {
            id: 'y1',
            items: [{ id: 'yi1', name: 'Soup', amountKcal: 200 }],
            createdAt: '2026-02-28T13:00:00.000Z',
          },
          {
            id: 'y2',
            label: 'Night food',
            items: [{ id: 'yi2', name: 'Yogurt', amountKcal: 120 }],
            createdAt: '2026-02-28T22:00:00.000Z',
          },
        ],
      }),
    )
    const user = userEvent.setup()
    render(
      <ControlledMealList
        calorieEntries={[
          {
            id: 't1',
            items: [{ id: 'i1', name: 'Salad', amountKcal: 180 }],
            createdAt: '2026-03-01T13:00:00.000Z',
          },
        ]}
        date="2026-03-01"
      />,
      { wrapper: MemoryRouter },
    )

    await screen.findByText('↓ 20 kcal compared to yesterday')
    await user.click(
      screen.getByRole('button', { name: '+ Add another meal' }),
    )

    // Noon suggests Lunch, even with a different yesterday template.
    expect(screen.getByLabelText('Meal name')).toHaveTextContent('Lunch')
    expect(
      screen.queryByRole('button', { name: "Repeat yesterday's lunch?" }),
    ).not.toBeInTheDocument()
    expect(screen.queryByDisplayValue('Night food')).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: "Repeat yesterday's night food?" }),
    ).not.toBeInTheDocument()
  })

  it('uses the current time suggestion even when that name was used today (#1093)', async () => {
    await db.dailyEntries.put(
      makeDailyEntry({
        date: '2026-02-28',
        calorieEntries: [
          {
            id: 'y1',
            label: 'Lunch',
            items: [{ id: 'yi1', name: 'Soup', amountKcal: 200 }],
            createdAt: '2026-02-28T13:00:00.000Z',
          },
          {
            id: 'y2',
            label: 'Lunch',
            items: [{ id: 'yi2', name: 'Eggs', amountKcal: 150 }],
            createdAt: '2026-02-28T14:00:00.000Z',
          },
        ],
      }),
    )
    const user = userEvent.setup()
    render(
      <ControlledMealList
        calorieEntries={[
          {
            id: 't1',
            label: 'Lunch',
            items: [{ id: 'i1', name: 'Salad', amountKcal: 180 }],
            createdAt: '2026-03-01T13:00:00.000Z',
          },
        ]}
        date="2026-03-01"
      />,
      { wrapper: MemoryRouter },
    )

    await screen.findByText('↓ 20 kcal compared to yesterday')
    await user.click(
      screen.getByRole('button', { name: '+ Add another meal' }),
    )

    expect(screen.getByLabelText('Meal name')).toHaveTextContent('Lunch')
    expect(screen.queryByDisplayValue('Lunch')).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: "Repeat yesterday's dinner?" }),
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: "Repeat yesterday's lunch?" }),
    ).not.toBeInTheDocument()
  })

  it('uses the current time even when all templates were used today (#1093)', async () => {
    useMealLabelPresetStore.setState({
      presets: ['Breakfast', 'Lunch', 'Dinner', 'Snack', 'Night food'],
    })
    const user = userEvent.setup()
    render(
      <ControlledMealList
        calorieEntries={[
          {
            id: 't1',
            label: 'Breakfast',
            items: [{ id: 'i1', name: 'Oats', amountKcal: 200 }],
            createdAt: '2026-03-01T08:00:00.000Z',
          },
          {
            id: 't2',
            label: 'Lunch',
            items: [{ id: 'i2', name: 'Salad', amountKcal: 180 }],
            createdAt: '2026-03-01T13:00:00.000Z',
          },
          {
            id: 't3',
            label: 'Dinner',
            items: [{ id: 'i3', name: 'Fish', amountKcal: 400 }],
            createdAt: '2026-03-01T19:00:00.000Z',
          },
          {
            id: 't4',
            label: 'Snack',
            items: [{ id: 'i4', name: 'Apple', amountKcal: 80 }],
            createdAt: '2026-03-01T16:00:00.000Z',
          },
        ]}
        date="2026-03-01"
      />,
      { wrapper: MemoryRouter },
    )

    await user.click(
      screen.getByRole('button', { name: '+ Add another meal' }),
    )

    expect(screen.getByLabelText('Meal name')).toHaveTextContent('Lunch')
    expect(screen.getByLabelText('Time')).toHaveValue('12:00')
  })

  it('keeps the actual time when a built-in meal type is picked (#926)', async () => {
    vi.setSystemTime(new Date(2026, 2, 1, 14, 0, 0))
    const user = userEvent.setup()
    render(
      <ControlledMealList calorieEntries={[]} date="2026-03-01" />,
      { wrapper: MemoryRouter },
    )

    await user.click(screen.getByRole('button', { name: '+ Add a meal' }))
    expect(screen.getByLabelText('Time')).toHaveValue('14:00')
    await user.click(screen.getByRole('button', { name: 'Meal name' }))
    await user.click(screen.getByRole('option', { name: 'Lunch' }))
    expect(screen.getByLabelText('Meal name')).toHaveTextContent('Lunch')
    expect(screen.getByLabelText('Time')).toHaveValue('14:00')
  })

  it('keeps the actual time on a custom meal-type template (#926)', async () => {
    useMealLabelPresetStore.setState({ presets: ['Second breakfast'] })
    const user = userEvent.setup()
    render(
      <ControlledMealList
        calorieEntries={[
          {
            id: 't1',
            label: 'Breakfast',
            items: [{ id: 'i1', name: 'Oats', amountKcal: 200 }],
            timeEaten: '08:00',
            createdAt: '2026-03-01T08:00:00.000Z',
          },
          {
            id: 't2',
            label: 'Lunch',
            items: [{ id: 'i2', name: 'Salad', amountKcal: 180 }],
            timeEaten: '13:00',
            createdAt: '2026-03-01T13:00:00.000Z',
          },
        ]}
        date="2026-03-01"
      />,
      { wrapper: MemoryRouter },
    )

    await user.click(
      screen.getByRole('button', { name: '+ Add another meal' }),
    )
    await user.click(screen.getByRole('button', { name: 'Meal name' }))
    await user.click(screen.getByRole('option', { name: 'Second breakfast' }))
    expect(screen.getByLabelText('Meal name')).toHaveTextContent('Second breakfast')
    expect(screen.getByLabelText('Time')).toHaveValue('12:00')
  })

  it('keeps a time chosen in the field when the meal label changes (#926)', async () => {
    const user = userEvent.setup()
    render(<ControlledMealList calorieEntries={[]} date="2026-03-01" />, { wrapper: MemoryRouter })

    await user.click(screen.getByRole('button', { name: '+ Add a meal' }))
    fireEvent.change(screen.getByLabelText('Time'), { target: { value: '14:00' } })
    await user.click(screen.getByRole('button', { name: 'Meal name' }))
    await user.click(screen.getByRole('option', { name: 'Lunch' }))

    expect(screen.getByLabelText('Time')).toHaveValue('14:00')
  })

  it('does not rewrite an already-timed meal when its meal type changes (#862)', async () => {
    useMealLabelPresetStore.setState({ presets: ['Second breakfast'] })
    const user = userEvent.setup()
    render(
      <ControlledMealList
        calorieEntries={[
          {
            id: 't1',
            label: 'Breakfast',
            items: [{ id: 'i1', name: 'Oats', amountKcal: 200 }],
            timeEaten: '07:15',
            createdAt: '2026-03-01T07:15:00.000Z',
          },
        ]}
        date="2026-03-01"
      />,
      { wrapper: MemoryRouter },
    )

    await user.click(screen.getByRole('button', { name: 'Edit meal 1' }))
    expect(screen.getByLabelText('Time')).toHaveValue('07:15')
    await user.click(screen.getByRole('button', { name: 'Meal name' }))
    await user.click(screen.getByRole('option', { name: 'Second breakfast' }))
    expect(screen.getByLabelText('Meal name')).toHaveTextContent('Second breakfast')
    expect(screen.getByLabelText('Time')).toHaveValue('07:15')
  })

  it('does not accept typed text in the meal name field (#845)', async () => {
    const user = userEvent.setup()
    render(
      <ControlledMealList calorieEntries={[]} date="2026-03-01" />,
      { wrapper: MemoryRouter },
    )

    await user.click(
      screen.getByRole('button', { name: '+ Add a meal' }),
    )
    expect(screen.queryByRole('textbox', { name: 'Meal name' })).not.toBeInTheDocument()
    expect(screen.getByLabelText('Meal name')).toHaveTextContent('Lunch')
    expect(screen.queryByText('Meal type')).not.toBeInTheDocument()
  })

  it("shows an item's own quantity in grams when recorded, omits it when not (#206)", () => {
    const calorieEntries: CalorieEntry[] = [
      {
        id: 'c1',
        items: [
          { id: 'i1', name: 'Bio-Skyr', amountKcal: 175, amountG: 100 },
          { id: 'i2', name: 'Chicken thigh', amountKcal: 314 },
        ],
        createdAt: '2026-01-01T00:00:00.000Z',
      },
    ]
    render(
      <MealList
        calorieEntries={calorieEntries}
        date="2026-03-01"
        onChange={vi.fn()}
      />,
      { wrapper: MemoryRouter },
    )

    expect(screen.getByText('Bio-Skyr')).toBeInTheDocument()
    // #473 split kcal and grams onto a bold span + muted sibling, so they
    // no longer form one exact text node.
    expect(screen.getByText('175 kcal')).toBeInTheDocument()
    expect(screen.getByText('· 100g')).toBeInTheDocument()
    expect(screen.getByText('Chicken thigh')).toBeInTheDocument()
    expect(screen.getByText('314 kcal')).toBeInTheDocument()
  })

  it('keeps only the meal name in the header, time right before the icons, kcal on the macros line (#473)', () => {
    const calorieEntries: CalorieEntry[] = [
      {
        id: 'c1',
        label: 'Late-night snack platter',
        timeEaten: '20:25',
        items: [{ id: 'i1', name: 'Skyr', amountKcal: 175, proteinG: 20 }],
        createdAt: '2026-01-01T00:00:00.000Z',
      },
    ]
    render(
      <MealList
        calorieEntries={calorieEntries}
        date="2026-03-01"
        onChange={vi.fn()}
      />,
      { wrapper: MemoryRouter },
    )

    const title = screen.getByText('Late-night snack platter')
    expect(title.textContent).not.toMatch(/kcal|20:25/)

    // Time sits between the title and the icon cluster, so it can never be
    // pushed onto the icons' line by a long meal name.
    const headerRow = title.parentElement
    expect(headerRow?.className).toMatch(/items-start/)
    const time = screen.getByText('20:25')
    expect(time.previousElementSibling).toBe(title)

    const iconCluster = time.nextElementSibling
    const editMeal = within(iconCluster as HTMLElement).getByRole('button', {
      name: 'Edit meal 1',
    })
    const deleteMeal = within(iconCluster as HTMLElement).getByRole('button', {
      name: 'Delete meal 1',
    })
    // #746 — Pencil then Trash (same order as Weight / History).
    expect(
      editMeal.compareDocumentPosition(deleteMeal) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
    // #807 — same tight gap as Day title-row ⓘ / edit-trash clusters.
    expect(iconCluster).toHaveClass('gap-1')

    expect(
      screen.getByText('175 kcal · P 20g · F — · C —'),
    ).toBeInTheDocument()
  })

  it('shows a logged eating reason under the calorie summary even when tracking is off (#764)', () => {
    render(
      <MealList
        calorieEntries={[
          {
            id: 'c1',
            label: 'Lunch',
            eatingReason: 'habit',
            items: [{ id: 'i1', name: 'Skyr', amountKcal: 175, proteinG: 20 }],
            createdAt: '2026-01-01T00:00:00.000Z',
          },
        ]}
        date="2026-03-01"
        onChange={vi.fn()}
      />,
      { wrapper: MemoryRouter },
    )

    expect(screen.getByText('Habit')).toBeInTheDocument()
    expect(
      screen.queryByLabelText('Why am I eating?'),
    ).not.toBeInTheDocument()
  })

  it('shows HALT eating reasons on the card (#769)', () => {
    render(
      <MealList
        calorieEntries={[
          {
            id: 'c1',
            label: 'Lunch',
            eatingReason: 'lonely',
            items: [{ id: 'i1', name: 'Skyr', amountKcal: 175 }],
            createdAt: '2026-01-01T00:00:00.000Z',
          },
        ]}
        date="2026-03-01"
        onChange={vi.fn()}
      />,
      { wrapper: MemoryRouter },
    )

    expect(screen.getByText('Lonely')).toBeInTheDocument()
  })

  it('shows a custom eating reason as the saved text (#765)', () => {
    render(
      <MealList
        calorieEntries={[
          {
            id: 'c1',
            label: 'Lunch',
            eatingReason: 'Tired after work',
            items: [{ id: 'i1', name: 'Skyr', amountKcal: 175 }],
            createdAt: '2026-01-01T00:00:00.000Z',
          },
        ]}
        date="2026-03-01"
        onChange={vi.fn()}
      />,
      { wrapper: MemoryRouter },
    )

    expect(screen.getByText('Tired after work')).toBeInTheDocument()
  })

  it('shows an edited built-in eating reason label on the card (#766)', () => {
    useEatingReasonTrackingStore.setState({
      builtinLabelOverrides: { hunger: 'Stomach growl' },
    })
    render(
      <MealList
        calorieEntries={[
          {
            id: 'c1',
            label: 'Lunch',
            eatingReason: 'hunger',
            items: [{ id: 'i1', name: 'Skyr', amountKcal: 175 }],
            createdAt: '2026-01-01T00:00:00.000Z',
          },
        ]}
        date="2026-03-01"
        onChange={vi.fn()}
      />,
      { wrapper: MemoryRouter },
    )

    expect(screen.getByText('Stomach growl')).toBeInTheDocument()
    expect(screen.queryByText('Hunger')).not.toBeInTheDocument()
  })

  it('shows several eating reasons on the card (#774)', () => {
    render(
      <MealList
        calorieEntries={[
          {
            id: 'c1',
            label: 'Lunch',
            eatingReason: 'hunger',
            eatingReasons: ['hunger', 'lonely'],
            items: [{ id: 'i1', name: 'Skyr', amountKcal: 175 }],
            createdAt: '2026-01-01T00:00:00.000Z',
          },
        ]}
        date="2026-03-01"
        onChange={vi.fn()}
      />,
      { wrapper: MemoryRouter },
    )

    expect(screen.getByText('Hunger, Lonely')).toBeInTheDocument()
  })

  it('lists meals earliest logged time first (#597)', () => {
    const calorieEntries: CalorieEntry[] = [
      {
        id: 'dinner',
        label: 'Dinner',
        timeEaten: '21:00',
        items: [{ id: 'i1', name: 'Prunes', amountKcal: 121 }],
        createdAt: '2026-01-01T00:00:00.000Z',
      },
      {
        id: 'lunch',
        label: 'Lunch',
        timeEaten: '15:00',
        items: [{ id: 'i2', name: 'Chicken', amountKcal: 170 }],
        createdAt: '2026-01-01T00:00:00.000Z',
      },
      {
        id: 'breakfast',
        label: 'Breakfast',
        timeEaten: '12:00',
        items: [{ id: 'i3', name: 'Oats', amountKcal: 94 }],
        createdAt: '2026-01-01T00:00:00.000Z',
      },
    ]
    render(
      <MealList
        calorieEntries={calorieEntries}
        date="2026-03-01"
        onChange={vi.fn()}
      />,
      { wrapper: MemoryRouter },
    )

    const names = screen
      .getAllByRole('listitem')
      .map((li) => li.textContent ?? '')
    const breakfastIdx = names.findIndex((text) => text.includes('Breakfast'))
    const lunchIdx = names.findIndex((text) => text.includes('Lunch'))
    const dinnerIdx = names.findIndex((text) => text.includes('Dinner'))
    expect(breakfastIdx).toBeGreaterThanOrEqual(0)
    expect(lunchIdx).toBeGreaterThan(breakfastIdx)
    expect(dinnerIdx).toBeGreaterThan(lunchIdx)
  })

  it('shows a meal without logged macros as a bare kcal figure, not a row of dashes (#473)', () => {
    const calorieEntries: CalorieEntry[] = [
      {
        id: 'c1',
        items: [{ id: 'i1', name: 'Skyr', amountKcal: 175 }],
        createdAt: '2026-01-01T00:00:00.000Z',
      },
    ]
    render(
      <MealList
        calorieEntries={calorieEntries}
        date="2026-03-01"
        onChange={vi.fn()}
      />,
      { wrapper: MemoryRouter },
    )

    expect(screen.queryByText(/P —/)).not.toBeInTheDocument()
    expect(screen.getAllByText('175 kcal').length).toBeGreaterThan(0)
  })

  describe('optional brand name (#248)', () => {
    it('shows the brand next to the dish name in the read-only view, with no stray "()" when unset', () => {
      const calorieEntries: CalorieEntry[] = [
        {
          id: 'c1',
          items: [
            {
              id: 'i1',
              name: 'Chicken breast',
              brand: 'Perdue',
              amountKcal: 165,
            },
            { id: 'i2', name: 'Apple', amountKcal: 52 },
          ],
          createdAt: '2026-01-01T00:00:00.000Z',
        },
      ]
      render(
        <MealList
          calorieEntries={calorieEntries}
          date="2026-03-01"
          onChange={vi.fn()}
        />,
        { wrapper: MemoryRouter },
      )

      expect(screen.getByText('Chicken breast (Perdue)')).toBeInTheDocument()
      expect(screen.getByText('165 kcal')).toBeInTheDocument()
      expect(screen.getByText('Apple')).toBeInTheDocument()
      expect(screen.getByText('52 kcal')).toBeInTheDocument()
    })

    it('wraps long dish names inside the card without overflowing (#545/#555/#559)', () => {
      const longName =
        'Каша овсяная с чиа и фруктовым джемом (Level Kitchen)'
      const calorieEntries: CalorieEntry[] = [
        {
          id: 'c1',
          items: [{ id: 'i1', name: longName, amountKcal: 121 }],
          createdAt: '2026-01-01T00:00:00.000Z',
        },
      ]
      const { container } = render(
        <MealList
          calorieEntries={calorieEntries}
          date="2026-03-01"
          onChange={vi.fn()}
        />,
        { wrapper: MemoryRouter },
      )

      const name = screen.getByText(longName)
      // #555/#559: break-words mid-splits Cyrillic on WebKit. Safari also
      // clipped under flex+overflow-hidden; grid minmax(0,1fr) gives a
      // definite line box so break-normal wraps at spaces only.
      expect(name).toHaveClass('min-w-0')
      expect(name).toHaveClass('max-w-full')
      expect(name).toHaveClass('break-normal')
      expect(name).toHaveClass('hyphens-none')
      expect(name).not.toHaveClass('break-words')
      expect(name).not.toHaveClass('w-0')
      // #559: dish list must not indent past the meal title/totals.
      const itemList = container.querySelector('ul.divide-y')
      expect(itemList).not.toHaveClass('pl-4')
      expect(itemList).toHaveClass('grid')
      expect(itemList).toHaveClass('grid-cols-1')
      const card = container.querySelector('li.rounded-xl')
      expect(card).toHaveClass('max-w-full')
      expect(card).toHaveClass('grid')
      expect(card).not.toHaveClass('overflow-hidden')
    })

    it('renders NBSP in a dish name as normal spaces so the line can wrap (#559)', () => {
      const calorieEntries: CalorieEntry[] = [
        {
          id: 'c1',
          items: [
            {
              id: 'i1',
              name: 'Каша\u00A0овсяная\u00A0с\u00A0джемом',
              brand: 'Level\u00A0Kitchen',
              amountKcal: 121,
            },
          ],
          createdAt: '2026-01-01T00:00:00.000Z',
        },
      ]
      render(
        <MealList
          calorieEntries={calorieEntries}
          date="2026-03-01"
          onChange={vi.fn()}
        />,
        { wrapper: MemoryRouter },
      )

      expect(
        screen.getByText('Каша овсяная с джемом (Level Kitchen)'),
      ).toBeInTheDocument()
    })

    it('shows a saved note underneath the dish in the read-only view', () => {
      const calorieEntries: CalorieEntry[] = [
        {
          id: 'c1',
          items: [
            {
              id: 'i1',
              name: 'Soup',
              amountKcal: 100,
              noteText: 'extra spicy today',
            },
          ],
          createdAt: '2026-01-01T00:00:00.000Z',
        },
      ]
      render(
        <MealList
          calorieEntries={calorieEntries}
          date="2026-03-01"
          onChange={vi.fn()}
        />,
        { wrapper: MemoryRouter },
      )

      expect(screen.getByText('extra spicy today')).toBeInTheDocument()
    })
  })

  describe('edit overlay (#461)', () => {
    it("opens AddMealDialog in place when a meal's pencil is clicked", async () => {
      const user = userEvent.setup()
      const calorieEntries: CalorieEntry[] = [
        {
          id: 'c1',
          items: [{ id: 'i1', name: 'Oatmeal', amountKcal: 300 }],
          createdAt: '2026-01-01T00:00:00.000Z',
        },
      ]
      render(
        <MealList
          calorieEntries={calorieEntries}
          date="2026-03-01"
          onChange={vi.fn()}
        />,
        { wrapper: MemoryRouter },
      )

      await user.click(screen.getByRole('button', { name: 'Edit meal 1' }))

      const dialog = screen.getByRole('dialog', { name: 'Add a meal' })
      expect(dialog).toBeInTheDocument()
      expect(within(dialog).getByText('This meal so far')).toBeInTheDocument()
      expect(within(dialog).getByText('Oatmeal')).toBeInTheDocument()
    })

    it('renames the meal label in the edit overlay and keeps it after Done (#563)', async () => {
      const user = userEvent.setup()
      render(
        <ControlledMealList
          calorieEntries={[
            {
              id: 'c1',
              items: [{ id: 'i1', name: 'Oatmeal', amountKcal: 300 }],
              createdAt: '2026-01-01T00:00:00.000Z',
            },
          ]}
          date="2026-03-01"
        />,
        { wrapper: MemoryRouter },
      )

      await user.click(screen.getByRole('button', { name: 'Edit meal 1' }))
      const dialog = screen.getByRole('dialog', { name: 'Add a meal' })
      await user.click(within(dialog).getByRole('button', { name: 'Meal name' }))
      await user.click(within(dialog).getByRole('option', { name: 'Dinner' }))
      expect(within(dialog).getByLabelText('Meal name')).toHaveTextContent('Dinner')
      await user.click(within(dialog).getByRole('button', { name: 'Done' }))

      expect(screen.getByText('Dinner')).toBeInTheDocument()
      expect(screen.queryByText('Breakfast')).not.toBeInTheDocument()
    })

    it('closes the overlay when Done is clicked', async () => {
      const user = userEvent.setup()
      render(
        <ControlledMealList
          calorieEntries={[
            {
              id: 'c1',
              items: [{ id: 'i1', name: 'Oatmeal', amountKcal: 300 }],
              createdAt: '2026-01-01T00:00:00.000Z',
            },
          ]}
          date="2026-03-01"
        />,
        { wrapper: MemoryRouter },
      )

      await user.click(screen.getByRole('button', { name: 'Edit meal 1' }))
      const dialog = screen.getByRole('dialog', { name: 'Add a meal' })
      await user.click(within(dialog).getByRole('button', { name: 'Done' }))

      expect(
        screen.queryByRole('dialog', { name: 'Add a meal' }),
      ).not.toBeInTheDocument()
    })

    it('updates an existing item via the overlay and persists on Done (#509)', async () => {
      const user = userEvent.setup()
      const onChange = vi.fn()
      const calorieEntries: CalorieEntry[] = [
        {
          id: 'c1',
          items: [
            { id: 'i1', name: 'Oatmeal', amountKcal: 300, proteinG: 10 },
          ],
          createdAt: '2026-01-01T00:00:00.000Z',
        },
      ]
      render(
        <MealList
          calorieEntries={calorieEntries}
          date="2026-03-01"
          onChange={onChange}
        />,
        { wrapper: MemoryRouter },
      )

      await user.click(screen.getByRole('button', { name: 'Edit meal 1' }))
      const dialog = screen.getByRole('dialog', { name: 'Add a meal' })
      await user.click(
        within(dialog).getByRole('button', { name: 'Edit item' }),
      )
      const itemSheet = screen.getByRole('dialog', { name: 'Edit item' })
      // #981 — edit opens on 100 g. No stored grams is one 100 g portion,
      // so the typed rate is the meal total.
      const kcalField = within(itemSheet).getByLabelText('kcal/100g')
      await user.clear(kcalField)
      await user.type(kcalField, '450')
      await user.click(
        within(itemSheet).getByRole('button', { name: 'Save' }),
      )

      expect(onChange).not.toHaveBeenCalled()

      await user.click(within(dialog).getByRole('button', { name: 'Done' }))

      expect(onChange).toHaveBeenCalled()
      const next = onChange.mock.calls.at(-1)?.[0] as CalorieEntry[]
      expect(next[0].items[0]).toMatchObject({
        name: 'Oatmeal',
        amountKcal: 450,
      })
    })

    it('asks before removing a food, and only deletes the meal from the day on Done (#509)', async () => {
      const user = userEvent.setup()
      render(
        <ControlledMealList
          calorieEntries={[
            {
              id: 'c1',
              items: [{ id: 'i1', name: 'Oatmeal', amountKcal: 300 }],
              createdAt: '2026-01-01T00:00:00.000Z',
            },
          ]}
          date="2026-03-01"
        />,
        { wrapper: MemoryRouter },
      )

      await user.click(screen.getByRole('button', { name: 'Edit meal 1' }))
      const dialog = screen.getByRole('dialog', { name: 'Add a meal' })
      await user.click(
        within(dialog).getByRole('button', { name: 'Delete item' }),
      )
      const confirm = screen.getByRole('alertdialog')
      expect(confirm).toHaveTextContent('Remove this food?')
      await user.click(within(confirm).getByRole('button', { name: 'Remove' }))

      expect(
        screen.getByRole('dialog', { name: 'Add a meal' }),
      ).toBeInTheDocument()
      expect(within(dialog).getByRole('button', { name: 'Done' })).toBeInTheDocument()

      await user.click(within(dialog).getByRole('button', { name: 'Done' }))

      expect(
        screen.queryByRole('dialog', { name: 'Add a meal' }),
      ).not.toBeInTheDocument()
      expect(
        screen.queryByRole('button', { name: 'Edit meal 1' }),
      ).not.toBeInTheDocument()
      expect(screen.queryByText('Oatmeal')).not.toBeInTheDocument()
    })

    it('discards edit-session deletes when Close is confirmed (#509)', async () => {
      const user = userEvent.setup()
      render(
        <ControlledMealList
          calorieEntries={[
            {
              id: 'c1',
              items: [
                { id: 'i1', name: 'Oatmeal', amountKcal: 300 },
                { id: 'i2', name: 'Banana', amountKcal: 90 },
              ],
              createdAt: '2026-01-01T00:00:00.000Z',
            },
          ]}
          date="2026-03-01"
        />,
        { wrapper: MemoryRouter },
      )

      await user.click(screen.getByRole('button', { name: 'Edit meal 1' }))
      const dialog = screen.getByRole('dialog', { name: 'Add a meal' })
      await user.click(
        within(dialog).getAllByRole('button', { name: 'Delete item' })[0]!,
      )
      const confirm = screen.getByRole('alertdialog')
      expect(confirm).toHaveTextContent('Remove this food?')
      await user.click(within(confirm).getByRole('button', { name: 'Remove' }))
      expect(within(dialog).queryByText('Oatmeal')).not.toBeInTheDocument()

      await user.click(within(dialog).getByRole('button', { name: 'Close' }))
      expect(
        within(dialog).getByText(
          'Leave without saving? Changes to this meal will be discarded.',
        ),
      ).toBeInTheDocument()
      await user.click(within(dialog).getByRole('button', { name: 'Yes' }))

      expect(
        screen.queryByRole('dialog', { name: 'Add a meal' }),
      ).not.toBeInTheDocument()
      expect(screen.getByText('Oatmeal')).toBeInTheDocument()
      expect(screen.getByText('Banana')).toBeInTheDocument()
    })

    it('deletes the whole meal from the overlay trash and closes', async () => {
      const user = userEvent.setup()
      render(
        <ControlledMealList
          calorieEntries={[
            {
              id: 'c1',
              items: [{ id: 'i1', name: 'Oatmeal', amountKcal: 300 }],
              createdAt: '2026-01-01T00:00:00.000Z',
            },
          ]}
          date="2026-03-01"
        />,
        { wrapper: MemoryRouter },
      )

      await user.click(screen.getByRole('button', { name: 'Edit meal 1' }))
      const dialog = screen.getByRole('dialog', { name: 'Add a meal' })
      await user.click(
        within(dialog).getByRole('button', { name: 'Delete meal 1' }),
      )
      await user.click(
        within(dialog).getByRole('button', { name: 'Delete' }),
      )

      expect(
        screen.queryByRole('dialog', { name: 'Add a meal' }),
      ).not.toBeInTheDocument()
      expect(screen.queryByText(/Breakfast/)).not.toBeInTheDocument()
    })

    it('keeps a typed meal-note space while editing and focuses only from the pencil (#1064)', async () => {
      const user = userEvent.setup()
      render(
        <ControlledMealList
          calorieEntries={[
            {
              id: 'c1',
              items: [{ id: 'i1', name: 'Oatmeal', amountKcal: 300 }],
              note: 'extra',
              createdAt: '2026-01-01T00:00:00.000Z',
            },
          ]}
          date="2026-03-01"
        />,
        { wrapper: MemoryRouter },
      )

      await user.click(screen.getByRole('button', { name: 'Edit meal 1' }))
      expect(
        screen.queryByRole('textbox', { name: 'Note about breakfast' }),
      ).not.toBeInTheDocument()
      expect(document.activeElement).not.toHaveAttribute(
        'aria-label',
        'Note about breakfast',
      )

      await user.click(screen.getByRole('button', { name: 'Edit note' }))
      const note = screen.getByRole('textbox', { name: 'Note about breakfast' })
      expect(note).toHaveFocus()
      await user.type(note, ' spicy')

      expect(note).toHaveValue('extra spicy')
    })
  })

  it('deletes a meal via the two-step confirm and calls onChange', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const calorieEntries: CalorieEntry[] = [
      {
        id: 'c1',
        items: [{ id: 'i1', amountKcal: 300 }],
        createdAt: '2026-01-01T00:00:00.000Z',
      },
    ]
    render(
      <MealList
        calorieEntries={calorieEntries}
        date="2026-03-01"
        onChange={onChange}
      />,
      { wrapper: MemoryRouter },
    )

    await user.click(screen.getByRole('button', { name: 'Delete meal 1' }))
    await user.click(screen.getByRole('button', { name: 'Delete' }))

    expect(onChange).toHaveBeenCalledWith([])
  })

  it('restores a deleted meal via the undo toast (#600)', async () => {
    const user = userEvent.setup()
    render(
      <ControlledMealList
        calorieEntries={[
          {
            id: 'c1',
            items: [{ id: 'i1', name: 'Oatmeal', amountKcal: 300 }],
            createdAt: '2026-01-01T00:00:00.000Z',
          },
          {
            id: 'c2',
            items: [{ id: 'i2', name: 'Yogurt', amountKcal: 150 }],
            createdAt: '2026-01-01T00:00:00.000Z',
          },
        ]}
        date="2026-03-01"
      />,
      { wrapper: MemoryRouter },
    )

    await user.click(screen.getByRole('button', { name: 'Delete meal 1' }))
    await user.click(screen.getByRole('button', { name: 'Delete' }))

    expect(screen.queryByText('Oatmeal')).not.toBeInTheDocument()
    expect(screen.getByText('Meal deleted.')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Undo' }))

    expect(screen.getByText('Oatmeal')).toBeInTheDocument()
    expect(screen.queryByText('Meal deleted.')).not.toBeInTheDocument()
  })

  it('auto-clears the undo toast after its window expires (#600)', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    const user = userEvent.setup()
    render(
      <ControlledMealList
        calorieEntries={[
          {
            id: 'c1',
            items: [{ id: 'i1', name: 'Oatmeal', amountKcal: 300 }],
            createdAt: '2026-01-01T00:00:00.000Z',
          },
        ]}
        date="2026-03-01"
      />,
      { wrapper: MemoryRouter },
    )

    await user.click(screen.getByRole('button', { name: 'Delete meal 1' }))
    await user.click(screen.getByRole('button', { name: 'Delete' }))
    expect(screen.getByText('Meal deleted.')).toBeInTheDocument()

    act(() => {
      vi.advanceTimersByTime(9000)
    })

    expect(screen.queryByText('Meal deleted.')).not.toBeInTheDocument()
    vi.useRealTimers()
  })

  describe("copy yesterday's meals (#253)", () => {
    beforeEach(() => {
      vi.setSystemTime(new Date('2026-03-02T12:00:00.000Z'))
      // #692 — feature is Settings opt-in (default off); enable for these tests.
      useCopyYesterdayMealsStore.setState({ enabled: true })
    })

    it('hides the control when Settings opt-in is off (#692)', async () => {
      useCopyYesterdayMealsStore.setState({ enabled: false })
      await db.dailyEntries.put(
        makeDailyEntry({
          date: '2026-03-01',
          calorieEntries: [
            {
              id: 'y1',
              items: [{ id: 'yi1', name: 'Eggs', amountKcal: 150 }],
              createdAt: '2026-03-01T08:00:00.000Z',
            },
          ],
        }),
      )
      render(
        <MealList calorieEntries={[]} date="2026-03-02" onChange={vi.fn()} />,
        { wrapper: MemoryRouter },
      )

      await screen.findByRole('button', { name: '+ Add a meal' })
      expect(
        screen.queryByRole('button', { name: "Copy yesterday's meals" }),
      ).not.toBeInTheDocument()
    })

    it('copies every meal from the source day, cloning only the food data', async () => {
      await db.dailyEntries.put(
        makeDailyEntry({
          date: '2026-03-01',
          calorieEntries: [
            {
              id: 'y1',
              items: [
                {
                  id: 'yi1',
                  name: 'Eggs',
                  amountKcal: 150,
                  proteinG: 12,
                  emotion: 'thumbsUp',
                },
              ],
              timeEaten: '08:00',
              note: 'ate fast',
              createdAt: '2026-03-01T08:00:00.000Z',
            },
            {
              id: 'y2',
              items: [{ id: 'yi2', name: 'Salad', amountKcal: 300 }],
              createdAt: '2026-03-01T13:00:00.000Z',
            },
          ],
        }),
      )
      const onChange = vi.fn()
      render(
        <MealList calorieEntries={[]} date="2026-03-02" onChange={onChange} />,
        { wrapper: MemoryRouter },
      )

      const user = userEvent.setup()
      await user.click(
        await screen.findByRole('button', {
          name: "Copy yesterday's meals",
        }),
      )

      const dialog = screen.getByRole('dialog')
      expect(within(dialog).getByText('Breakfast')).toBeInTheDocument()
      expect(within(dialog).getByText('Lunch')).toBeInTheDocument()
      await user.click(
        within(dialog).getByRole('button', { name: 'Add selected (2)' }),
      )

      expect(onChange).toHaveBeenCalledTimes(1)
      const next = onChange.mock.calls[0][0] as CalorieEntry[]
      expect(next).toHaveLength(2)
      expect(next[0].id).not.toBe('y1')
      expect(next[0].items[0]).toMatchObject({ name: 'Eggs', amountKcal: 150 })
      expect(next[0].items[0].id).not.toBe('yi1')
      // Only the food data is cloned — day-specific journal details aren't.
      expect(next[0].items[0].emotion).toBeUndefined()
      expect(next[0].timeEaten).toBeUndefined()
      expect(next[0].note).toBeUndefined()
      expect(next[1].items[0]).toMatchObject({ name: 'Salad', amountKcal: 300 })
    })

    it('drops a whole meal when every dish in it gets unchecked', async () => {
      await db.dailyEntries.put(
        makeDailyEntry({
          date: '2026-03-01',
          calorieEntries: [
            {
              id: 'y1',
              items: [{ id: 'yi1', name: 'Eggs', amountKcal: 150 }],
              createdAt: '2026-03-01T08:00:00.000Z',
            },
            {
              id: 'y2',
              items: [{ id: 'yi2', name: 'Salad', amountKcal: 300 }],
              createdAt: '2026-03-01T13:00:00.000Z',
            },
          ],
        }),
      )
      const onChange = vi.fn()
      render(
        <MealList calorieEntries={[]} date="2026-03-02" onChange={onChange} />,
        { wrapper: MemoryRouter },
      )

      const user = userEvent.setup()
      await user.click(
        await screen.findByRole('button', { name: "Copy yesterday's meals" }),
      )
      await user.click(screen.getByRole('checkbox', { name: /Eggs/ }))
      // addSelectedFoodsButton only appends a count once n > 1 — one item
      // left selected still reads as the plain "Add selected".
      await user.click(screen.getByRole('button', { name: 'Add selected' }))

      expect(onChange).toHaveBeenCalledTimes(1)
      const next = onChange.mock.calls[0][0] as CalorieEntry[]
      expect(next).toHaveLength(1)
      expect(next[0].items[0]).toMatchObject({ name: 'Salad' })
    })

    it('does not offer to copy when nothing was logged yesterday at all', async () => {
      render(
        <MealList calorieEntries={[]} date="2026-03-02" onChange={vi.fn()} />,
        { wrapper: MemoryRouter },
      )

      await screen.findByRole('button', { name: '+ Add a meal' })
      expect(
        screen.queryByRole('button', { name: "Copy yesterday's meals" }),
      ).not.toBeInTheDocument()
    })
  })

  describe('fasting-window toast (#287)', () => {
    it("shows the toast after saving the day's first timed meal, when yesterday also had one", async () => {
      await db.dailyEntries.put(
        makeDailyEntry({
          date: '2026-02-28',
          calorieEntries: [
            {
              id: 'y1',
              items: [{ id: 'yi1', amountKcal: 400 }],
              timeEaten: '20:00',
              createdAt: '2026-02-28T20:00:00.000Z',
            },
          ],
        }),
      )
      const user = userEvent.setup()
      // #456 — purely derived from the `calorieEntries` prop now, so this
      // needs the real controlled loop (ControlledMealList).
      render(<ControlledMealList calorieEntries={[]} date="2026-03-01" />, {
        wrapper: MemoryRouter,
      })

      await user.click(
        screen.getByRole('button', { name: '+ Add a meal' }),
      )
      await user.clear(screen.getByLabelText('Time'))
      await user.type(screen.getByLabelText('Time'), '08:00')
      await user.click(await openAddMealAction(user, 'Add food'))
      await user.type(screen.getByLabelText('Dish name'), 'Oatmeal')
      await user.type(screen.getByLabelText('kcal/100g'), '300')
      await user.type(screen.getByLabelText('Protein'), '1')
      await user.click(screen.getByRole('button', { name: 'Save' }))

      expect(
        await screen.findByText('Your fasting window was 12h.'),
      ).toBeInTheDocument()
    })

    it('does not inset the fasting-window note past the Meals header padding', async () => {
      await db.dailyEntries.put(
        makeDailyEntry({
          date: '2026-02-28',
          calorieEntries: [
            {
              id: 'y1',
              items: [{ id: 'yi1', amountKcal: 400 }],
              timeEaten: '20:00',
              createdAt: '2026-02-28T20:00:00.000Z',
            },
          ],
        }),
      )
      render(
        <MealList
          calorieEntries={[
            {
              id: 't1',
              items: [{ id: 'ti1', amountKcal: 300 }],
              timeEaten: '08:00',
              createdAt: '2026-03-01T08:00:00.000Z',
            },
          ]}
          date="2026-03-01"
          onChange={vi.fn()}
        />,
        { wrapper: MemoryRouter },
      )

      const note = await screen.findByText('Your fasting window was 12h.')
      expect(note.closest('div')?.className).not.toMatch(/\bpx-3\b/)
      expect(note.className).toMatch(/\bborder-border\b/)
      expect(note.className).toMatch(/\bbg-muted\b/)
    })

    it("shows the toast when the day's first timed meal is added via search", async () => {
      await db.dailyEntries.put(
        makeDailyEntry({
          date: '2026-02-28',
          calorieEntries: [
            {
              id: 'y1',
              items: [{ id: 'yi1', amountKcal: 400 }],
              timeEaten: '20:00',
              createdAt: '2026-02-28T20:00:00.000Z',
            },
          ],
        }),
      )
      const user = userEvent.setup()
      render(<ControlledMealList calorieEntries={[]} date="2026-03-01" />, {
        wrapper: MemoryRouter,
      })

      await user.click(
        screen.getByRole('button', { name: '+ Add a meal' }),
      )
      await user.clear(screen.getByLabelText('Time'))
      await user.type(screen.getByLabelText('Time'), '08:00')
      await user.type(screen.getByLabelText('Search'), 'Salmon')
      await user.click(await screen.findByText('Salmon'))
      await user.click(screen.getByRole('button', { name: 'Save' }))

      expect(
        await screen.findByText('Your fasting window was 12h.'),
      ).toBeInTheDocument()
    })

    it('does not show the toast when yesterday has no timed meal', async () => {
      const user = userEvent.setup()
      render(<ControlledMealList calorieEntries={[]} date="2026-03-01" />, {
        wrapper: MemoryRouter,
      })

      await user.click(
        screen.getByRole('button', { name: '+ Add a meal' }),
      )
      await user.clear(screen.getByLabelText('Time'))
      await user.type(screen.getByLabelText('Time'), '08:00')
      await user.click(await openAddMealAction(user, 'Add food'))
      await user.type(screen.getByLabelText('Dish name'), 'Oatmeal')
      await user.type(screen.getByLabelText('kcal/100g'), '300')
      await user.type(screen.getByLabelText('Protein'), '1')
      await user.click(screen.getByRole('button', { name: 'Save' }))

      expect(
        screen.queryByText(/Your fasting window was/),
      ).not.toBeInTheDocument()
    })

    it('has no dismiss button once the toast is showing', async () => {
      await db.dailyEntries.put(
        makeDailyEntry({
          date: '2026-02-28',
          calorieEntries: [
            {
              id: 'y1',
              items: [{ id: 'yi1', amountKcal: 400 }],
              timeEaten: '20:00',
              createdAt: '2026-02-28T20:00:00.000Z',
            },
          ],
        }),
      )
      const user = userEvent.setup()
      render(<ControlledMealList calorieEntries={[]} date="2026-03-01" />, {
        wrapper: MemoryRouter,
      })

      await user.click(
        screen.getByRole('button', { name: '+ Add a meal' }),
      )
      await user.clear(screen.getByLabelText('Time'))
      await user.type(screen.getByLabelText('Time'), '08:00')
      await user.click(await openAddMealAction(user, 'Add food'))
      await user.type(screen.getByLabelText('Dish name'), 'Oatmeal')
      await user.type(screen.getByLabelText('kcal/100g'), '300')
      await user.type(screen.getByLabelText('Protein'), '1')
      await user.click(screen.getByRole('button', { name: 'Save' }))
      await screen.findByText('Your fasting window was 12h.')
      await user.click(screen.getByRole('button', { name: 'Done' }))

      expect(
        screen.queryByRole('button', { name: 'Dismiss' }),
      ).not.toBeInTheDocument()
    })

    it('clears the toast when the meal that triggered it is deleted', async () => {
      await db.dailyEntries.put(
        makeDailyEntry({
          date: '2026-02-28',
          calorieEntries: [
            {
              id: 'y1',
              items: [{ id: 'yi1', amountKcal: 400 }],
              timeEaten: '20:00',
              createdAt: '2026-02-28T20:00:00.000Z',
            },
          ],
        }),
      )
      const user = userEvent.setup()
      render(<ControlledMealList calorieEntries={[]} date="2026-03-01" />, {
        wrapper: MemoryRouter,
      })

      await user.click(
        screen.getByRole('button', { name: '+ Add a meal' }),
      )
      await user.clear(screen.getByLabelText('Time'))
      await user.type(screen.getByLabelText('Time'), '08:00')
      await user.click(await openAddMealAction(user, 'Add food'))
      await user.type(screen.getByLabelText('Dish name'), 'Oatmeal')
      await user.type(screen.getByLabelText('kcal/100g'), '300')
      await user.type(screen.getByLabelText('Protein'), '1')
      await user.click(screen.getByRole('button', { name: 'Save' }))
      await screen.findByText('Your fasting window was 12h.')
      await user.click(screen.getByRole('button', { name: 'Done' }))

      await user.click(screen.getByRole('button', { name: 'Delete meal 1' }))
      await user.click(screen.getByRole('button', { name: 'Delete' }))

      expect(
        screen.queryByText(/Your fasting window was/),
      ).not.toBeInTheDocument()
    })

    it("reflects the previous day's actual latest meal, not a stale cached value", async () => {
      await db.dailyEntries.put(
        makeDailyEntry({
          date: '2026-02-28',
          calorieEntries: [
            {
              id: 'y1',
              items: [{ id: 'yi1', amountKcal: 400 }],
              timeEaten: '23:00',
              createdAt: '2026-02-28T23:00:00.000Z',
            },
          ],
        }),
      )
      render(
        <MealList
          calorieEntries={[
            {
              id: 't1',
              items: [{ id: 'ti1', amountKcal: 300 }],
              timeEaten: '08:00',
              createdAt: '2026-03-01T08:00:00.000Z',
            },
          ]}
          date="2026-03-01"
          onChange={vi.fn()}
        />,
        { wrapper: MemoryRouter },
      )

      expect(
        await screen.findByText('Your fasting window was 9h.'),
      ).toBeInTheDocument()
    })

    it("uses the previous day's past-midnight meal as its latest (#984)", async () => {
      await db.dailyEntries.put(
        makeDailyEntry({
          date: '2026-02-28',
          calorieEntries: [
            {
              id: 'y1',
              items: [{ id: 'yi1', amountKcal: 400 }],
              timeEaten: '19:41',
              createdAt: '2026-02-28T19:41:00.000Z',
            },
            {
              id: 'y2',
              items: [{ id: 'yi2', amountKcal: 650 }],
              timeEaten: '01:22',
              createdAt: '2026-02-28T01:22:00.000Z',
            },
          ],
        }),
      )
      const user = userEvent.setup()
      render(<ControlledMealList calorieEntries={[]} date="2026-03-01" />, {
        wrapper: MemoryRouter,
      })

      await user.click(
        screen.getByRole('button', { name: '+ Add a meal' }),
      )
      await user.clear(screen.getByLabelText('Time'))
      await user.type(screen.getByLabelText('Time'), '13:36')
      await user.click(await openAddMealAction(user, 'Add food'))
      await user.type(screen.getByLabelText('Dish name'), 'Oatmeal')
      await user.type(screen.getByLabelText('kcal/100g'), '300')
      await user.type(screen.getByLabelText('Protein'), '1')
      await user.click(screen.getByRole('button', { name: 'Save' }))

      expect(
        await screen.findByText('Your fasting window was 12h 14m.'),
      ).toBeInTheDocument()
    })

    it("sorts a past-midnight meal after the same day's evening meals (#984)", async () => {
      render(
        <MealList
          calorieEntries={[
            {
              id: 'night',
              label: 'Night snack',
              items: [{ id: 'ni', amountKcal: 242 }],
              timeEaten: '01:00',
              createdAt: '2026-08-05T01:00:00.000Z',
            },
            {
              id: 'lunch',
              label: 'Lunch',
              items: [{ id: 'li', amountKcal: 175 }],
              timeEaten: '14:09',
              createdAt: '2026-08-04T14:09:00.000Z',
            },
          ]}
          date="2026-08-04"
          onChange={vi.fn()}
        />,
        { wrapper: MemoryRouter },
      )

      const labels = (await screen.findAllByText(/Night snack|Lunch/)).map(
        (el) => el.textContent,
      )
      expect(labels).toEqual(['Lunch', 'Night snack'])
    })
  })

  describe('since-last-meal timer (#791)', () => {
    beforeEach(() => {
      vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] })
      vi.setSystemTime(new Date('2026-03-01T12:00:00.000Z'))
    })

    function expectedDuration(from: Date): string {
      const parts = elapsedParts(from, new Date())
      return `${parts.hours}h ${parts.minutes}m ${String(parts.seconds).padStart(2, '0')}s`
    }

    it('is hidden when the Settings toggle is off', () => {
      render(
        <MealList
          calorieEntries={[
            {
              id: 'c1',
              items: [{ id: 'i1', amountKcal: 175 }],
              timeEaten: '10:00',
              createdAt: '2026-03-01T10:00:00.000Z',
            },
          ]}
          date="2026-03-01"
          onChange={vi.fn()}
        />,
        { wrapper: MemoryRouter },
      )

      expect(screen.queryByText('Since last meal')).not.toBeInTheDocument()
    })

    it('shows elapsed time since today\'s last meal when enabled', () => {
      useSinceLastMealTimerStore.setState({ enabled: true })
      const entries: CalorieEntry[] = [
        {
          id: 'c1',
          items: [{ id: 'i1', amountKcal: 175 }],
          timeEaten: '10:00',
          createdAt: '2026-03-01T10:00:00.000Z',
        },
      ]
      render(
        <MealList
          calorieEntries={entries}
          date="2026-03-01"
          onChange={vi.fn()}
        />,
        { wrapper: MemoryRouter },
      )

      expect(screen.getByText('Since last meal')).toBeInTheDocument()
      const from = resolveLastMealInstant({
        todayDate: '2026-03-01',
        todayEntries: entries,
        previousDate: '2026-02-28',
        previousEntries: undefined,
      })
      expect(from).not.toBeNull()
      expect(screen.getByText(expectedDuration(from!))).toBeInTheDocument()
    })

    it('is hidden on a past day even when the toggle is on', () => {
      useSinceLastMealTimerStore.setState({ enabled: true })
      render(
        <MealList
          calorieEntries={[
            {
              id: 'c1',
              items: [{ id: 'i1', amountKcal: 175 }],
              timeEaten: '10:00',
              createdAt: '2026-02-28T10:00:00.000Z',
            },
          ]}
          date="2026-02-28"
          onChange={vi.fn()}
        />,
        { wrapper: MemoryRouter },
      )

      expect(screen.queryByText('Since last meal')).not.toBeInTheDocument()
    })

    it("uses yesterday's last meal when today has none yet", async () => {
      useSinceLastMealTimerStore.setState({ enabled: true })
      await db.dailyEntries.put(
        makeDailyEntry({
          date: '2026-02-28',
          calorieEntries: [
            {
              id: 'y1',
              items: [{ id: 'yi1', amountKcal: 400 }],
              timeEaten: '20:00',
              createdAt: '2026-02-28T20:00:00.000Z',
            },
          ],
        }),
      )
      render(
        <MealList calorieEntries={[]} date="2026-03-01" onChange={vi.fn()} />,
        { wrapper: MemoryRouter },
      )

      expect(await screen.findByText('Since last meal')).toBeInTheDocument()
      const from = resolveLastMealInstant({
        todayDate: '2026-03-01',
        todayEntries: [],
        previousDate: '2026-02-28',
        previousEntries: [
          {
            timeEaten: '20:00',
          },
        ],
      })
      expect(from).not.toBeNull()
      expect(screen.getByText(expectedDuration(from!))).toBeInTheDocument()
    })
  })

  describe('hours since previous meal on each card (#792)', () => {
    it('is hidden when the Settings toggle is off', () => {
      render(
        <MealList
          calorieEntries={[
            {
              id: 'b',
              label: 'Breakfast',
              items: [{ id: 'i1', amountKcal: 300 }],
              timeEaten: '08:00',
              createdAt: '2026-03-01T08:00:00.000Z',
            },
            {
              id: 'l',
              label: 'Lunch',
              items: [{ id: 'i2', amountKcal: 500 }],
              timeEaten: '10:30',
              createdAt: '2026-03-01T10:30:00.000Z',
            },
          ]}
          date="2026-03-01"
          onChange={vi.fn()}
        />,
        { wrapper: MemoryRouter },
      )

      expect(
        screen.queryByText('2h 30m since last meal'),
      ).not.toBeInTheDocument()
    })

    it('shows the gap from the previous meal under the title', async () => {
      useSinceLastMealTimerStore.setState({ enabled: true })
      await db.dailyEntries.put(
        makeDailyEntry({
          date: '2026-02-28',
          calorieEntries: [
            {
              id: 'y1',
              items: [{ id: 'yi1', amountKcal: 400 }],
              timeEaten: '22:00',
              createdAt: '2026-02-28T22:00:00.000Z',
            },
          ],
        }),
      )
      render(
        <MealList
          calorieEntries={[
            {
              id: 'b',
              label: 'Breakfast',
              items: [{ id: 'i1', amountKcal: 300 }],
              timeEaten: '08:00',
              createdAt: '2026-03-01T08:00:00.000Z',
            },
            {
              id: 'l',
              label: 'Lunch',
              items: [{ id: 'i2', amountKcal: 500 }],
              timeEaten: '10:30',
              createdAt: '2026-03-01T10:30:00.000Z',
            },
          ]}
          date="2026-03-01"
          onChange={vi.fn()}
        />,
        { wrapper: MemoryRouter },
      )

      expect(await screen.findByText('10h since last meal')).toBeInTheDocument()
      const line = screen.getByText('2h 30m since last meal')
      expect(line).toBeInTheDocument()
      expect(line.tagName).toBe('P')
      expect(line.className).not.toMatch(/\bborder-border\b/)
      expect(line.className).not.toMatch(/\bbg-muted\b/)
      expect(line.className).not.toMatch(/\bpx-2\.5\b/)
    })

    it('still shows the since-last-meal line on a past day', async () => {
      useSinceLastMealTimerStore.setState({ enabled: true })
      render(
        <MealList
          calorieEntries={[
            {
              id: 'b',
              label: 'Breakfast',
              items: [{ id: 'i1', amountKcal: 300 }],
              timeEaten: '08:00',
              createdAt: '2026-02-28T08:00:00.000Z',
            },
            {
              id: 'l',
              label: 'Lunch',
              items: [{ id: 'i2', amountKcal: 500 }],
              timeEaten: '10:30',
              createdAt: '2026-02-28T10:30:00.000Z',
            },
          ]}
          date="2026-02-28"
          onChange={vi.fn()}
        />,
        { wrapper: MemoryRouter },
      )

      expect(await screen.findByText('2h 30m since last meal')).toBeInTheDocument()
      expect(screen.queryByText('Since last meal')).not.toBeInTheDocument()
    })
  })

  describe('per-meal nutrition facts (#797)', () => {
    beforeEach(() => {
      useNutritionFactsStore.setState({ enabled: true })
    })

    it('shows meal-level notes on that meal', () => {
      render(
        <MealList
          calorieEntries={[
            {
              id: 'd',
              label: 'Dinner',
              items: [
                {
                  id: 'i1',
                  amountKcal: 160,
                  proteinG: 20,
                  fiberG: 5,
                  carbsG: 12,
                },
              ],
              timeEaten: '18:13',
              createdAt: '2026-03-01T18:13:00.000Z',
            },
          ]}
          date="2026-03-01"
          onChange={vi.fn()}
        />,
        { wrapper: MemoryRouter },
      )

      expect(
        screen.getByText('Protein-rich meal', { exact: false }),
      ).toBeInTheDocument()
      expect(
        screen.getByText('Excellent source of fiber', { exact: false }),
      ).toBeInTheDocument()
    })

    it('shows the same fact on each qualifying meal, not once for the day', () => {
      render(
        <MealList
          calorieEntries={[
            {
              id: 'b',
              label: 'Breakfast',
              items: [{ id: 'i1', amountKcal: 300, proteinG: 22 }],
              timeEaten: '08:00',
              createdAt: '2026-03-01T08:00:00.000Z',
            },
            {
              id: 'l',
              label: 'Lunch',
              items: [{ id: 'i2', amountKcal: 400, proteinG: 25 }],
              timeEaten: '13:00',
              createdAt: '2026-03-01T13:00:00.000Z',
            },
          ]}
          date="2026-03-01"
          onChange={vi.fn()}
        />,
        { wrapper: MemoryRouter },
      )

      expect(
        screen.getAllByText('Protein-rich meal', { exact: false }),
      ).toHaveLength(2)
    })

    it('does not show when nutrition facts are off', () => {
      useNutritionFactsStore.setState({ enabled: false })
      render(
        <MealList
          calorieEntries={[
            {
              id: 'd',
              label: 'Dinner',
              items: [{ id: 'i1', amountKcal: 200, proteinG: 25 }],
              timeEaten: '18:00',
              createdAt: '2026-03-01T18:00:00.000Z',
            },
          ]}
          date="2026-03-01"
          onChange={vi.fn()}
        />,
        { wrapper: MemoryRouter },
      )

      expect(
        screen.queryByText('Protein-rich meal', { exact: false }),
      ).not.toBeInTheDocument()
    })
  })

  describe('meal kcal vs yesterday (#836)', () => {
    beforeEach(() => {
      vi.setSystemTime(new Date('2026-03-02T12:00:00.000Z'))
      useMealKcalVsYesterdayStore.setState({ enabled: true })
    })

    async function seedYesterdayMeals(
      meals: NonNullable<DailyEntry['calorieEntries']>,
    ) {
      await db.dailyEntries.put(
        makeDailyEntry({
          date: '2026-03-01',
          calorieEntries: meals,
        }),
      )
    }

    it('shows a green down-arrow when the same-label meal has fewer kcal', async () => {
      await seedYesterdayMeals([
        {
          id: 'y-lunch',
          label: 'Lunch',
          items: [{ id: 'yi1', amountKcal: 550 }],
          createdAt: '2026-03-01T13:00:00.000Z',
        },
      ])
      render(
        <MealList
          calorieEntries={[
            {
              id: 'lunch',
              label: 'Lunch',
              items: [{ id: 'i1', amountKcal: 500 }],
              createdAt: '2026-03-02T13:00:00.000Z',
            },
          ]}
          date="2026-03-02"
          onChange={vi.fn()}
        />,
        { wrapper: MemoryRouter },
      )

      const line = await screen.findByText('↓ 50 kcal compared to yesterday')
      expect(line.className).toMatch(/status-good/)
    })

    it('shows an up-arrow when the same-label meal has more kcal', async () => {
      await seedYesterdayMeals([
        {
          id: 'y-dinner',
          label: 'Dinner',
          items: [{ id: 'yi1', amountKcal: 700 }],
          createdAt: '2026-03-01T19:00:00.000Z',
        },
      ])
      render(
        <MealList
          calorieEntries={[
            {
              id: 'dinner',
              label: 'Dinner',
              items: [{ id: 'i1', amountKcal: 800 }],
              createdAt: '2026-03-02T19:00:00.000Z',
            },
          ]}
          date="2026-03-02"
          onChange={vi.fn()}
        />,
        { wrapper: MemoryRouter },
      )

      const line = await screen.findByText('↑ 100 kcal compared to yesterday')
      expect(line.className).toMatch(/status-warn/)
    })

    it('matches custom labels like Обед два, not a different lunch', async () => {
      await seedYesterdayMeals([
        {
          id: 'y-obed',
          label: 'Обед',
          items: [{ id: 'yi1', amountKcal: 500 }],
          createdAt: '2026-03-01T13:00:00.000Z',
        },
        {
          id: 'y-obed-2',
          label: 'Обед два',
          items: [{ id: 'yi2', amountKcal: 400 }],
          createdAt: '2026-03-01T14:00:00.000Z',
        },
      ])
      render(
        <MealList
          calorieEntries={[
            {
              id: 'obed-2',
              label: 'Обед два',
              items: [{ id: 'i1', amountKcal: 350 }],
              createdAt: '2026-03-02T14:00:00.000Z',
            },
          ]}
          date="2026-03-02"
          onChange={vi.fn()}
        />,
        { wrapper: MemoryRouter },
      )

      expect(
        await screen.findByText('↓ 50 kcal compared to yesterday'),
      ).toBeInTheDocument()
      expect(
        screen.queryByText('↓ 150 kcal compared to yesterday'),
      ).not.toBeInTheDocument()
    })

    it('compares with the latest earlier day when yesterday skipped that meal (#977)', async () => {
      await db.dailyEntries.put(
        makeDailyEntry({
          id: 'entry-gap',
          date: '2026-02-28',
          calorieEntries: [
            {
              id: 'old-breakfast',
              label: 'Breakfast',
              items: [{ id: 'old-i', amountKcal: 200 }],
              createdAt: '2026-02-28T08:00:00.000Z',
            },
          ],
        }),
      )
      await seedYesterdayMeals([
        {
          id: 'y-lunch',
          label: 'Lunch',
          items: [{ id: 'yi1', amountKcal: 500 }],
          createdAt: '2026-03-01T13:00:00.000Z',
        },
      ])
      render(
        <MealList
          calorieEntries={[
            {
              id: 'breakfast',
              label: 'Breakfast',
              items: [{ id: 'i1', amountKcal: 140 }],
              createdAt: '2026-03-02T08:00:00.000Z',
            },
          ]}
          date="2026-03-02"
          onChange={vi.fn()}
        />,
        { wrapper: MemoryRouter },
      )

      const line = await screen.findByText(
        '↓ 60 kcal compared to Feb 28, 2026',
      )
      expect(line.className).toMatch(/status-good/)
      expect(screen.queryByText(/compared to yesterday/)).not.toBeInTheDocument()
    })

    it('omits the delta when that meal was never logged on an earlier day (#977)', async () => {
      await db.dailyEntries.put(
        makeDailyEntry({
          id: 'entry-gap',
          date: '2026-02-28',
          calorieEntries: [
            {
              id: 'old-lunch',
              label: 'Lunch',
              items: [{ id: 'old-i', amountKcal: 400 }],
              createdAt: '2026-02-28T13:00:00.000Z',
            },
          ],
        }),
      )
      await seedYesterdayMeals([
        {
          id: 'y-lunch',
          label: 'Lunch',
          items: [{ id: 'yi1', amountKcal: 450 }],
          createdAt: '2026-03-01T13:00:00.000Z',
        },
      ])
      render(
        <MealList
          calorieEntries={[
            {
              id: 'breakfast',
              label: 'Breakfast',
              items: [{ id: 'i1', amountKcal: 140 }],
              createdAt: '2026-03-02T08:00:00.000Z',
            },
            {
              id: 'lunch',
              label: 'Lunch',
              items: [{ id: 'i2', amountKcal: 400 }],
              createdAt: '2026-03-02T13:00:00.000Z',
            },
          ]}
          date="2026-03-02"
          onChange={vi.fn()}
        />,
        { wrapper: MemoryRouter },
      )

      await screen.findByText('↓ 50 kcal compared to yesterday')
      const breakfast = screen.getByText('Breakfast').closest('li')
      expect(breakfast).not.toBeNull()
      expect(
        within(breakfast as HTMLElement).queryByText(/compared to/),
      ).not.toBeInTheDocument()
    })

    it('hides the arrow when yesterday has no meal with that label', async () => {
      useCopyYesterdayMealsStore.setState({ enabled: true })
      await seedYesterdayMeals([
        {
          id: 'y-breakfast',
          items: [{ id: 'yi1', amountKcal: 400 }],
          createdAt: '2026-03-01T08:00:00.000Z',
        },
      ])
      render(
        <MealList
          calorieEntries={[
            {
              id: 'lunch',
              label: 'Lunch',
              items: [{ id: 'i1', amountKcal: 500 }],
              createdAt: '2026-03-02T13:00:00.000Z',
            },
          ]}
          date="2026-03-02"
          onChange={vi.fn()}
        />,
        { wrapper: MemoryRouter },
      )

      await screen.findByRole('button', { name: "Copy yesterday's meals" })
      expect(
        screen.queryByText(/compared to yesterday/),
      ).not.toBeInTheDocument()
    })

    it('hides the arrow when the Settings toggle is off', async () => {
      useMealKcalVsYesterdayStore.setState({ enabled: false })
      await seedYesterdayMeals([
        {
          id: 'y-lunch',
          label: 'Lunch',
          items: [{ id: 'yi1', amountKcal: 550 }],
          createdAt: '2026-03-01T13:00:00.000Z',
        },
      ])
      render(
        <MealList
          calorieEntries={[
            {
              id: 'lunch',
              label: 'Lunch',
              items: [{ id: 'i1', amountKcal: 500 }],
              createdAt: '2026-03-02T13:00:00.000Z',
            },
          ]}
          date="2026-03-02"
          onChange={vi.fn()}
        />,
        { wrapper: MemoryRouter },
      )

      await screen.findByText('Lunch')
      expect(
        screen.queryByText(/compared to yesterday/),
      ).not.toBeInTheDocument()
    })
  })

  it('shows remaining calories for unlabeled breakfast, lunch, dinner, and snack (#1146)', () => {
    useGoalStore.setState({
      goal: {
        id: 'goal-1',
        targetWeeklyLossKg: 0.5,
        dailyCalorieTargetKcal: 1400,
        mealCalorieTargetsKcal: {
          breakfast: 400,
          lunch: 500,
          snack: 200,
          dinner: 300,
        },
        createdAt: '2026-03-01T00:00:00.000Z',
        updatedAt: '2026-03-01T00:00:00.000Z',
      },
      status: 'ready',
      error: null,
    })
    const createdAt = '2026-03-01T00:00:00.000Z'
    render(
      <MealList
        calorieEntries={[
          {
            id: 'breakfast',
            items: [{ id: 'b1', amountKcal: 100 }],
            createdAt,
          },
          {
            id: 'lunch',
            items: [{ id: 'l1', amountKcal: 50 }],
            createdAt,
          },
          {
            id: 'dinner',
            items: [{ id: 'd1', amountKcal: 80 }],
            createdAt,
          },
          {
            id: 'snack',
            items: [{ id: 's1', amountKcal: 20 }],
            createdAt,
          },
        ]}
        date="2026-03-01"
        onChange={vi.fn()}
      />,
      { wrapper: MemoryRouter },
    )

    expect(screen.getByText('300 kcal left for Breakfast')).toBeInTheDocument()
    expect(screen.getByText('450 kcal left for Lunch')).toBeInTheDocument()
    expect(screen.getByText('220 kcal left for Dinner')).toBeInTheDocument()
    expect(screen.getByText('180 kcal left for Snack')).toBeInTheDocument()
    useGoalStore.setState({ goal: null, status: 'idle', error: null })
  })

  it('shows the per-meal calorie targets at the top of meals (#1149)', () => {
    useGoalStore.setState({
      goal: {
        id: 'goal-1',
        targetWeeklyLossKg: 0.5,
        dailyCalorieTargetKcal: 1438,
        mealCalorieTargetsKcal: {
          breakfast: 431,
          lunch: 503,
          snack: 216,
          dinner: 288,
        },
        createdAt: '2026-03-01T00:00:00.000Z',
        updatedAt: '2026-03-01T00:00:00.000Z',
      },
      status: 'ready',
      error: null,
    })
    render(
      <MealList calorieEntries={[]} date="2026-03-01" onChange={vi.fn()} />,
      { wrapper: MemoryRouter },
    )

    expect(screen.getByTestId('meal-calorie-targets-line')).toHaveTextContent(
      'Meal targets, kcal: Breakfast 431 · Lunch 503 · Snack 216 · Dinner 288',
    )
    useGoalStore.setState({ goal: null, status: 'idle', error: null })
  })

  it('omits the per-meal targets line when the goal has none (#1149)', () => {
    render(
      <MealList calorieEntries={[]} date="2026-03-01" onChange={vi.fn()} />,
      { wrapper: MemoryRouter },
    )

    expect(
      screen.queryByTestId('meal-calorie-targets-line'),
    ).not.toBeInTheDocument()
  })
})
