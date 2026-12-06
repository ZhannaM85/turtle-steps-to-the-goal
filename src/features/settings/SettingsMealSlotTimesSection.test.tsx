import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { useLocaleStore } from '@/i18n'
import {
  BUILTIN_MEAL_SLOT_DEFAULT_TIMES,
  BUILTIN_MEAL_SLOT_INTERVALS,
} from '@/shared/lib/mealLabel'
import { useMealSlotDefaultTimesStore } from '@/stores'
import { SettingsMealSlotTimesSection } from './SettingsMealSlotTimesSection'

describe('SettingsMealSlotTimesSection (#1143)', () => {
  beforeEach(() => {
    useLocaleStore.setState({ locale: 'en' })
    useMealSlotDefaultTimesStore.setState({
      times: { ...BUILTIN_MEAL_SLOT_DEFAULT_TIMES },
      intervals: {
        breakfast: { ...BUILTIN_MEAL_SLOT_INTERVALS.breakfast },
        lunch: { ...BUILTIN_MEAL_SLOT_INTERVALS.lunch },
        snack: { ...BUILTIN_MEAL_SLOT_INTERVALS.snack },
        dinner: { ...BUILTIN_MEAL_SLOT_INTERVALS.dinner },
      },
    })
  })

  afterEach(() => {
    cleanup()
  })

  it('starts in view mode with fields disabled and an Edit control', () => {
    render(<SettingsMealSlotTimesSection />)
    expect(
      screen.getByRole('button', { name: 'Edit meal times' }),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Save meal times' }),
    ).not.toBeInTheDocument()
    expect(screen.getByLabelText('Breakfast From')).toBeDisabled()
  })

  it('enters edit mode, saves draft intervals, and returns to view', async () => {
    const user = userEvent.setup()
    render(<SettingsMealSlotTimesSection />)

    await user.click(screen.getByRole('button', { name: 'Edit meal times' }))
    const from = screen.getByLabelText('Breakfast From')
    expect(from).not.toBeDisabled()
    fireEvent.change(from, { target: { value: '05:00' } })
    fireEvent.change(screen.getByLabelText('Breakfast To'), {
      target: { value: '12:59' },
    })
    await user.click(screen.getByRole('button', { name: 'Save meal times' }))

    expect(useMealSlotDefaultTimesStore.getState().intervals.breakfast).toEqual(
      {
        from: '05:00',
        to: '12:59',
      },
    )
    expect(
      screen.getByRole('button', { name: 'Edit meal times' }),
    ).toBeInTheDocument()
    expect(screen.getByLabelText('Breakfast From')).toBeDisabled()
  })

  it('cancels without writing the draft to the store', async () => {
    const user = userEvent.setup()
    render(<SettingsMealSlotTimesSection />)
    const before = useMealSlotDefaultTimesStore.getState().intervals.lunch

    await user.click(screen.getByRole('button', { name: 'Edit meal times' }))
    fireEvent.change(screen.getByLabelText('Lunch From'), {
      target: { value: '14:00' },
    })
    await user.click(screen.getByRole('button', { name: 'Cancel' }))

    expect(useMealSlotDefaultTimesStore.getState().intervals.lunch).toEqual(
      before,
    )
    expect(screen.getByLabelText('Lunch From')).toHaveValue(before.from)
  })
})
