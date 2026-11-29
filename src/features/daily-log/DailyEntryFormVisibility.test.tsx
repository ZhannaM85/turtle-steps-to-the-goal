/** #863 — moved from DailyEntryForm.test.tsx; assertions unchanged. */
import 'fake-indexeddb/auto'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {
  useAlcoholTrackingStore,
  useDigestionTrackingStore,
  useLdlImpactStore,
  useTrackedFieldsStore,
  useTrackingStopDateStore,
  useWaterTrackingStore,
} from '@/stores'
import { DailyEntryForm } from './DailyEntryForm'
import { expectBodyCompositionValues, now, render } from './dailyEntryFormTestUtils'

describe('DailyEntryForm', () => {
  describe('optional field visibility (#237)', () => {
    afterEach(() => {
      // Merges onto whatever keys exist rather than a full literal
      // (#233's own lesson from the Dashboard/Today stores) — stays
      // correct as TrackedField grows.
      useTrackedFieldsStore.setState((state) => ({
        tracked: Object.fromEntries(
          Object.keys(state.tracked).map((key) => [key, true]),
        ) as typeof state.tracked,
      }))
    })

    it('shows Sleep, Steps, Body measurements, Note, and Mood by default; Body composition and Morning note are opt-in (#528, #763)', () => {
      useTrackedFieldsStore.setState({
        tracked: {
          sleep: true,
          steps: true,
          bodyMeasurements: true,
          note: true,
          morningNote: false,
          mood: true,
          bodyComposition: false,
          nightEating: true,
          dayTotals: true,
          fiber: true,
          zeppScreenshot: true,
          autoSleepScreenshot: true,
          mealNotes: false,
          mealReactions: false,
          whyDoingThis: false,
        },
      })
      render(
        <DailyEntryForm date="2026-03-01" existingEntry={null} onSave={vi.fn()} />,
      )

      expect(screen.getByText('Sleep')).toBeInTheDocument()
      expect(screen.getByText('Steps')).toBeInTheDocument()
      expect(screen.getByText('Body measurements')).toBeInTheDocument()
      expect(screen.queryByText('Body composition')).not.toBeInTheDocument()
      expect(screen.queryByText('Morning note')).not.toBeInTheDocument()
      expect(screen.getByText("Day's note")).toBeInTheDocument()
      expect(screen.getByText('Mood today')).toBeInTheDocument()
      expect(screen.getByText('Day totals')).toBeInTheDocument()
    })

    it('hides Day totals when its Settings toggle is off (#575)', () => {
      useTrackedFieldsStore.setState((state) => ({
        tracked: { ...state.tracked, dayTotals: false },
      }))
      render(
        <DailyEntryForm date="2026-03-01" existingEntry={null} onSave={vi.fn()} />,
      )

      expect(screen.queryByText('Day totals')).not.toBeInTheDocument()
      expect(
        screen.queryByLabelText('Day total calories'),
      ).not.toBeInTheDocument()
    })

    it('hides night eating when its Settings toggle is off (#532)', () => {
      useTrackedFieldsStore.setState((state) => ({
        tracked: { ...state.tracked, nightEating: false },
      }))
      render(
        <DailyEntryForm date="2026-03-01" existingEntry={null} onSave={vi.fn()} />,
      )

      expect(screen.queryByText('Ate late tonight')).not.toBeInTheDocument()
      expect(screen.queryByText('Night food')).not.toBeInTheDocument()
    })

    it('does not show the optional-fields hint under Morning or Evening headers (#965)', () => {
      render(
        <DailyEntryForm date="2026-03-01" existingEntry={null} onSave={vi.fn()} />,
      )

      expect(screen.getByText('Morning entries')).toBeInTheDocument()
      expect(screen.getByText('Evening entries')).toBeInTheDocument()
      expect(
        screen.queryByText(/don't have to fill these in/i),
      ).not.toBeInTheDocument()
    })

    it('hides the whole Evening section when every evening field is off (#532)', () => {
      useDigestionTrackingStore.setState({ enabled: false })
      useTrackedFieldsStore.setState((state) => ({
        tracked: {
          ...state.tracked,
          steps: false,
          note: false,
          mood: false,
          nightEating: false,
        },
      }))
      render(
        <DailyEntryForm date="2026-03-01" existingEntry={null} onSave={vi.fn()} />,
      )

      expect(screen.queryByText('Evening entries')).not.toBeInTheDocument()
    })

    it('shows Morning note once its Settings toggle is turned on (#763)', () => {
      useTrackedFieldsStore.setState((state) => ({
        tracked: { ...state.tracked, morningNote: true },
      }))
      render(
        <DailyEntryForm date="2026-03-01" existingEntry={null} onSave={vi.fn()} />,
      )

      expect(screen.getByText('Morning note')).toBeInTheDocument()
    })

    it('hides Morning note once its Settings toggle is turned off (#763)', () => {
      useTrackedFieldsStore.setState((state) => ({
        tracked: { ...state.tracked, morningNote: false },
      }))
      render(
        <DailyEntryForm date="2026-03-01" existingEntry={null} onSave={vi.fn()} />,
      )

      expect(screen.queryByText('Morning note')).not.toBeInTheDocument()
    })

    it('shows Body composition once its Settings toggle is turned on (#528)', () => {
      useTrackedFieldsStore.setState((state) => ({
        tracked: { ...state.tracked, bodyComposition: true },
      }))
      render(
        <DailyEntryForm date="2026-03-01" existingEntry={null} onSave={vi.fn()} />,
      )

      expect(screen.getByText('Body composition')).toBeInTheDocument()
    })

    it('keeps saved body composition on days before the stop date (#1132)', () => {
      useTrackedFieldsStore.setState((state) => ({
        tracked: { ...state.tracked, bodyComposition: false },
      }))
      useTrackingStopDateStore.setState({
        stopDates: { bodyComposition: '2026-03-10' },
      })
      render(
        <DailyEntryForm
          date="2026-03-01"
          existingEntry={{
            id: 'e1',
            date: '2026-03-01',
            muscleMassKg: 37.61,
            visceralFatRating: 5,
            bodyWaterPercent: 48,
            boneMassKg: 2.33,
            bodyFatPercent: 32.7,
            createdAt: now,
            updatedAt: now,
          }}
          onSave={vi.fn()}
        />,
      )

      expectBodyCompositionValues([
        '37.61kg',
        '5',
        '48%',
        '2.33kg',
        '32.7%',
      ])
    })

    it('hides body composition on and after the stop date (#1132)', () => {
      useTrackedFieldsStore.setState((state) => ({
        tracked: { ...state.tracked, bodyComposition: true },
      }))
      useTrackingStopDateStore.setState({
        stopDates: { bodyComposition: '2026-03-10' },
      })
      const { unmount } = render(
        <DailyEntryForm date="2026-03-10" existingEntry={null} onSave={vi.fn()} />,
      )
      expect(screen.queryByText('Body composition')).not.toBeInTheDocument()
      unmount()

      render(
        <DailyEntryForm date="2026-03-11" existingEntry={null} onSave={vi.fn()} />,
      )
      expect(screen.queryByText('Body composition')).not.toBeInTheDocument()
    })

    it('hides Body composition once its Settings toggle is turned off', () => {
      useTrackedFieldsStore.setState((state) => ({
        tracked: { ...state.tracked, bodyComposition: false },
      }))
      render(
        <DailyEntryForm date="2026-03-01" existingEntry={null} onSave={vi.fn()} />,
      )

      expect(screen.queryByText('Body composition')).not.toBeInTheDocument()
      expect(screen.getByText('Body measurements')).toBeInTheDocument()
    })

    it('hides a field once its Settings toggle is turned off, without affecting the others', () => {
      useTrackedFieldsStore.setState((state) => ({
        tracked: { ...state.tracked, sleep: false },
      }))
      render(
        <DailyEntryForm date="2026-03-01" existingEntry={null} onSave={vi.fn()} />,
      )

      expect(screen.queryByText('Sleep')).not.toBeInTheDocument()
      expect(screen.getByText('Steps')).toBeInTheDocument()
    })

    it('hides Mood independently of Note', () => {
      useTrackedFieldsStore.setState((state) => ({
        tracked: { ...state.tracked, mood: false },
      }))
      render(
        <DailyEntryForm date="2026-03-01" existingEntry={null} onSave={vi.fn()} />,
      )

      expect(screen.getByText("Day's note")).toBeInTheDocument()
      expect(screen.queryByText('Mood today')).not.toBeInTheDocument()
    })

    it('keeps other Day fields before their stop date and hides them on that date (#1133)', () => {
      useTrackedFieldsStore.setState((state) => ({
        tracked: {
          ...state.tracked,
          sleep: false,
          steps: false,
          morningNote: false,
          dayTotals: false,
          bodyComposition: false,
        },
      }))
      useWaterTrackingStore.setState({ enabled: false })
      useDigestionTrackingStore.setState({ enabled: false })
      useAlcoholTrackingStore.setState({ enabled: false })
      useTrackingStopDateStore.setState({
        stopDates: {
          sleep: '2026-03-10',
          steps: '2026-03-10',
          morningNote: '2026-03-10',
          dayTotals: '2026-03-10',
          water: '2026-03-10',
          constipation: '2026-03-10',
          alcohol: '2026-03-10',
        },
      })
      const { unmount } = render(
        <DailyEntryForm date="2026-03-09" existingEntry={null} onSave={vi.fn()} />,
      )
      expect(screen.getByText('Sleep')).toBeInTheDocument()
      expect(screen.getByText('Steps')).toBeInTheDocument()
      expect(screen.getByText('Morning note')).toBeInTheDocument()
      expect(screen.getByText('Day totals')).toBeInTheDocument()
      expect(screen.getByText('Water')).toBeInTheDocument()
      expect(screen.getByText('Constipation')).toBeInTheDocument()
      expect(screen.getByText('Alcohol')).toBeInTheDocument()
      unmount()

      useTrackedFieldsStore.setState((state) => ({
        tracked: {
          ...state.tracked,
          sleep: true,
          steps: true,
          morningNote: true,
          dayTotals: true,
        },
      }))
      useWaterTrackingStore.setState({ enabled: true })
      useDigestionTrackingStore.setState({ enabled: true })
      useAlcoholTrackingStore.setState({ enabled: true })
      render(
        <DailyEntryForm date="2026-03-10" existingEntry={null} onSave={vi.fn()} />,
      )
      expect(screen.queryByText('Sleep')).not.toBeInTheDocument()
      expect(screen.queryByText('Steps')).not.toBeInTheDocument()
      expect(screen.queryByText('Morning note')).not.toBeInTheDocument()
      expect(screen.queryByText('Day totals')).not.toBeInTheDocument()
      expect(screen.queryByText('Water')).not.toBeInTheDocument()
      expect(screen.queryByText('Constipation')).not.toBeInTheDocument()
      expect(screen.queryByText('Alcohol')).not.toBeInTheDocument()
      expect(screen.getByText('Mood today')).toBeInTheDocument()
    })

    it('hides an LDL label on Day from the stop date and keeps it the day before (#1133)', () => {
      useLdlImpactStore.setState({ enabled: true })
      useTrackingStopDateStore.setState({
        stopDates: { ldlImpact: '2026-03-10' },
      })
      const entry = {
        id: 'e1',
        date: '2026-03-09',
        createdAt: now,
        updatedAt: now,
        calorieEntries: [
          {
            id: 'm1',
            createdAt: now,
            items: [
              {
                id: 'i1',
                name: 'Beans',
                amountKcal: 100,
                cholesterolImpact: 'beneficial' as const,
                cholesterolReason: 'Fiber',
              },
            ],
          },
        ],
      }
      const { unmount } = render(
        <DailyEntryForm date="2026-03-09" existingEntry={entry} onSave={vi.fn()} />,
      )
      expect(
        screen.getByRole('button', { name: 'LDL impact: Helps' }),
      ).toBeInTheDocument()
      unmount()

      render(
        <DailyEntryForm
          date="2026-03-10"
          existingEntry={{ ...entry, date: '2026-03-10' }}
          onSave={vi.fn()}
        />,
      )
      expect(
        screen.queryByRole('button', { name: 'LDL impact: Helps' }),
      ).not.toBeInTheDocument()
      expect(screen.getByText('Beans')).toBeInTheDocument()
    })

    it('hides Note independently of Mood, which stays interactive on its own', async () => {
      useTrackedFieldsStore.setState((state) => ({
        tracked: { ...state.tracked, note: false },
      }))
      const user = userEvent.setup()
      const onSave = vi.fn()
      render(
        <DailyEntryForm date="2026-03-01" existingEntry={null} onSave={onSave} />,
      )

      expect(screen.queryByText("Day's note")).not.toBeInTheDocument()
      await user.click(
        screen.getByRole('button', { name: 'Happy — Mood today' }),
      )
      expect(onSave.mock.calls[0][0].emotion).toBe('happy')
    })
  })

})
