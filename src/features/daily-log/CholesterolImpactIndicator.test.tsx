import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import type { CholesterolImpact } from '@/domain/cholesterol'
import { useLocaleStore, useTranslation, type Locale } from '@/i18n'
import { useLdlImpactStore, useNutritionFactsStore, useTrackingStopDateStore } from '@/stores'
import { CholesterolImpactIndicator } from './CholesterolImpactIndicator'
import { MealListItem } from './MealListItem'

const CASES: { impact: CholesterolImpact; label: string; reason: string }[] = [
  { impact: 'beneficial', label: 'Helps', reason: 'Legumes add fiber.' },
  { impact: 'neutral', label: 'Neutral', reason: 'Low saturated fat, little LDL effect.' },
  { impact: 'moderate', label: 'Moderate', reason: 'Mixed dish, depends on the recipe.' },
  {
    impact: 'limit',
    label: 'Limit',
    reason: 'Hard cheese is a concentrated source of saturated dairy fat.',
  },
  { impact: 'high', label: 'High', reason: 'Concentrated saturated dairy fat.' },
  { impact: 'unknown', label: 'Unknown', reason: 'Not enough information to classify.' },
]

function HistoricalRow({
  impact,
  reason,
  name,
}: {
  impact?: CholesterolImpact
  reason?: string
  name: string
}) {
  const t = useTranslation()
  return (
    <MealListItem
      entry={{
        id: 'meal-1',
        createdAt: '2026-09-01T08:00:00.000Z',
        timeEaten: '08:15',
        items: [
          {
            id: 'dish-1',
            name,
            amountKcal: 180,
            proteinG: 12,
            fatG: 14,
            carbsG: 1,
            amountG: 40,
            cholesterolImpact: impact,
            cholesterolReason: reason,
          },
        ],
      }}
      position={1}
      t={t}
      locale="en"
      isConfirmingDelete={false}
      sincePreviousMeal={null}
      viewedDate="2026-09-01"
      kcalVsYesterdayDelta={null}
      kcalBaselineDate={null}
      onStartEdit={() => {}}
      onRequestDelete={() => {}}
      onConfirmDelete={() => {}}
      onCancelDelete={() => {}}
    />
  )
}

beforeEach(() => {
  useLocaleStore.setState({ locale: 'en' })
  useNutritionFactsStore.setState({ enabled: false })
  useLdlImpactStore.setState({ enabled: false })
})

describe('CholesterolImpactIndicator (#1008)', () => {
  it('keeps a saved label when a stop date is set outside the Day form (#1133)', () => {
    useLdlImpactStore.setState({ enabled: true })
    useTrackingStopDateStore.setState({
      stopDates: { ldlImpact: '2026-09-01' },
    })
    render(
      <ul>
        <HistoricalRow
          impact="beneficial"
          reason="Legumes add fiber."
          name="Beans"
        />
      </ul>,
    )
    expect(
      screen.getByRole('button', { name: 'LDL impact: Helps' }),
    ).toBeInTheDocument()
  })

  it('renders all six labels and reveals the reason', async () => {
    const user = userEvent.setup()
    render(
      <ul>
        {CASES.map((item) => (
          <li key={item.impact}>
            <CholesterolImpactIndicator
              impact={item.impact}
              reason={item.reason}
            />
          </li>
        ))}
      </ul>,
    )

    for (const item of CASES) {
      const button = screen.getByRole('button', {
        name: `LDL impact: ${item.label}`,
      })
      expect(button).toHaveAttribute('data-cholesterol-impact', item.impact)
      expect(button).toHaveTextContent(item.label)
      await user.click(button)
    }

    for (const item of CASES) {
      expect(screen.getByText(new RegExp(item.reason))).toBeInTheDocument()
      expect(
        screen.getByText(new RegExp(`LDL impact / .* ${item.label} / ${item.reason}`)),
      ).toBeInTheDocument()
    }
  })

  it('uses Russian labels and tip chrome for every impact', async () => {
    useLocaleStore.setState({ locale: 'ru' satisfies Locale })
    const user = userEvent.setup()
    const labels = [
      ['beneficial', 'Помогает'],
      ['neutral', 'Нейтрально'],
      ['moderate', 'Умеренно'],
      ['limit', 'Лимит'],
      ['high', 'Высокое'],
      ['unknown', 'Неизвестно'],
    ] as const
    const reason =
      'Мясное блюдо: влияние насыщенных жиров зависит от состава мяса и процента жирности.'
    render(
      <ul>
        {labels.map(([impact]) => (
          <li key={impact}>
            <CholesterolImpactIndicator impact={impact} reason={reason} />
          </li>
        ))}
      </ul>,
    )

    for (const [impact, label] of labels) {
      const button = screen.getByRole('button', {
        name: `Влияние на ЛПНП: ${label}`,
      })
      expect(button).toHaveAttribute('data-cholesterol-impact', impact)
      expect(button).toHaveTextContent(label)
      expect(button).not.toHaveTextContent(/[A-Za-z]{3,}/)
    }

    await user.click(
      screen.getByRole('button', { name: 'Влияние на ЛПНП: Умеренно' }),
    )
    expect(screen.getByTestId('cholesterol-impact-reason')).toHaveTextContent(
      `Влияние на ЛПНП / 🟡 Умеренно / ${reason}`,
    )
  })
})

describe('Day food row cholesterol label (#1008)', () => {
  beforeEach(() => {
    useLdlImpactStore.setState({ enabled: true })
  })

  it('hides the LDL label until Settings turns it on (#1012)', async () => {
    const user = userEvent.setup()
    const reason = 'Hard cheese is a concentrated source of saturated dairy fat.'
    useLdlImpactStore.setState({ enabled: false })
    const view = render(
      <HistoricalRow
        name="Сыр фасованный Маасдам"
        impact="limit"
        reason={reason}
      />,
    )

    expect(screen.queryByTestId('cholesterol-impact')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /LDL impact/ })).not.toBeInTheDocument()
    expect(screen.getByText('Сыр фасованный Маасдам')).toBeInTheDocument()

    useLdlImpactStore.setState({ enabled: true })
    view.rerender(
      <HistoricalRow
        name="Сыр фасованный Маасдам"
        impact="limit"
        reason={reason}
      />,
    )

    const button = screen.getByRole('button', { name: 'LDL impact: Limit' })
    expect(button).toHaveAttribute('data-cholesterol-impact', 'limit')
    await user.click(button)
    expect(screen.getByTestId('cholesterol-impact-reason')).toHaveTextContent(reason)
  })

  it('shows a backfilled historical dish and its reason', async () => {
    const user = userEvent.setup()
    render(
      <HistoricalRow
        name="Сыр фасованный Маасдам"
        impact="limit"
        reason="Hard cheese is a concentrated source of saturated dairy fat."
      />,
    )

    expect(screen.getByText('Сыр фасованный Маасдам')).toBeInTheDocument()
    expect(screen.getAllByText(/180/).length).toBeGreaterThan(0)
    const button = screen.getByRole('button', { name: 'LDL impact: Limit' })
    await user.click(button)
    expect(
      screen.getByTestId('cholesterol-impact-reason'),
    ).toHaveTextContent('Hard cheese is a concentrated source of saturated dairy fat.')
  })

  it('shows unknown for a new dish that is not in the seed', () => {
    render(<HistoricalRow name="Сырник из нового кафе" />)
    expect(
      screen.getByRole('button', { name: 'LDL impact: Unknown' }),
    ).toHaveAttribute('data-cholesterol-impact', 'unknown')
  })

  it('classifies an empty field from the catalog, and leaves other names unknown', () => {
    const { unmount } = render(<HistoricalRow name="Овсянка" />)
    expect(
      screen.getByRole('button', { name: 'LDL impact: Helps' }),
    ).toBeInTheDocument()
    unmount()
    render(<HistoricalRow name="Куриная грудка" />)
    expect(
      screen.getByRole('button', { name: 'LDL impact: Unknown' }),
    ).toBeInTheDocument()
  })
})
