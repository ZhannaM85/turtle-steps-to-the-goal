import { afterEach, describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { formatLocalizedDate, useLocaleStore } from '@/i18n'
import { suggestedTrackingStopDate } from '@/domain/tracking/isTrackingActiveOn'
import { useTrackedFieldsStore } from '@/stores/trackedFieldsStore'
import { useTrackingStopDateStore } from '@/stores/trackingStopDateStore'
import { useWaterTrackingStore } from '@/stores/waterTrackingStore'
import { SettingsTrackedFieldsSection } from './SettingsTrackedFieldsSection'
import { TrackingStopDateControl } from './TrackingStopDateControl'

afterEach(() => {
  useLocaleStore.setState({ locale: 'en' })
  useTrackingStopDateStore.setState({ stopDates: {} })
  useTrackedFieldsStore.setState((state) => ({
    tracked: { ...state.tracked, bodyComposition: false },
  }))
  useWaterTrackingStore.setState({ enabled: false })
})

describe('TrackingStopDateControl (#1132)', () => {
  it('offers an empty date and a suggested next day, then stores and clears it', async () => {
    const user = userEvent.setup()
    const suggestion = suggestedTrackingStopDate()
    render(<TrackingStopDateControl itemId="bodyComposition" />)

    const input = screen.getByLabelText('Stop tracking from this date')
    expect(input).toHaveValue('')
    await user.click(
      screen.getByRole('button', {
        name: `Stop from ${formatLocalizedDate(suggestion, 'en')}`,
      }),
    )
    expect(useTrackingStopDateStore.getState().stopDates.bodyComposition).toBe(
      suggestion,
    )
    expect(input).toHaveValue(suggestion)

    fireEvent.change(input, { target: { value: '2026-06-15' } })
    expect(useTrackingStopDateStore.getState().stopDates.bodyComposition).toBe(
      '2026-06-15',
    )

    await user.click(screen.getByRole('button', { name: 'Clear stop date' }))
    expect(
      useTrackingStopDateStore.getState().stopDates.bodyComposition,
    ).toBeUndefined()
    expect(input).toHaveValue('')
  })

  it('does not change another item when this one is set', async () => {
    const user = userEvent.setup()
    useTrackingStopDateStore.setState({
      stopDates: { sleep: '2026-08-01' },
    })
    render(<TrackingStopDateControl itemId="bodyComposition" />)
    await user.click(
      screen.getByRole('button', {
        name: `Stop from ${formatLocalizedDate(suggestedTrackingStopDate(), 'en')}`,
      }),
    )
    expect(useTrackingStopDateStore.getState().stopDates.sleep).toBe(
      '2026-08-01',
    )
  })

  it('uses Russian copy and the shared date format', () => {
    useLocaleStore.setState({ locale: 'ru' })
    render(<TrackingStopDateControl itemId="bodyComposition" />)
    expect(
      screen.getByLabelText('Прекратить отслеживание с этой даты'),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', {
        name: `Прекратить с ${formatLocalizedDate(suggestedTrackingStopDate(), 'ru')}`,
      }),
    ).toBeInTheDocument()
  })
})

describe('body composition stop date in What to track (#1132)', () => {
  it('shows a stop-date control on each Day tracking row except cycle', () => {
    const { container } = render(<SettingsTrackedFieldsSection />)
    for (const id of [
      'bodyComposition',
      'sleep',
      'steps',
      'water',
      'ldlImpact',
      'sodium',
      'potassium',
      'magnesium',
      'eatingReason',
      'morningNote',
      'fiber',
      'whyDoingThis',
      'autoSleepScreenshot',
    ]) {
      expect(container.querySelector(`#tracking-stop-${id}`)).not.toBeNull()
    }
    expect(container.querySelector('#tracking-stop-cycle')).toBeNull()
    expect(container.querySelector('#tracking-stop-zeppScreenshot')).toBeNull()
  })

  it('clears the stop date when body composition is turned back on', async () => {
    const user = userEvent.setup()
    useTrackingStopDateStore.setState({
      stopDates: { bodyComposition: '2026-06-15', sleep: '2026-08-01' },
    })
    useTrackedFieldsStore.setState((state) => ({
      tracked: { ...state.tracked, bodyComposition: false },
    }))
    render(<SettingsTrackedFieldsSection />)

    await user.click(screen.getByRole('switch', { name: 'Body composition' }))

    expect(useTrackedFieldsStore.getState().tracked.bodyComposition).toBe(true)
    expect(
      useTrackingStopDateStore.getState().stopDates.bodyComposition,
    ).toBeUndefined()
    expect(useTrackingStopDateStore.getState().stopDates.sleep).toBe(
      '2026-08-01',
    )
  })

  it('clears that item’s stop date when its switch is turned back on', async () => {
    const user = userEvent.setup()
    useTrackingStopDateStore.setState({
      stopDates: { water: '2026-06-15', sleep: '2026-08-01' },
    })
    useWaterTrackingStore.setState({ enabled: false })
    render(<SettingsTrackedFieldsSection />)

    await user.click(screen.getByRole('switch', { name: 'Water tracking' }))

    expect(useWaterTrackingStore.getState().enabled).toBe(true)
    expect(useTrackingStopDateStore.getState().stopDates.water).toBeUndefined()
    expect(useTrackingStopDateStore.getState().stopDates.sleep).toBe(
      '2026-08-01',
    )
  })
})
