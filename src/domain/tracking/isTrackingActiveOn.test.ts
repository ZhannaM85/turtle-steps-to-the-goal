import { describe, expect, it } from 'vitest'
import {
  isTrackingActiveOn,
  suggestedTrackingStopDate,
} from './isTrackingActiveOn'

const day = '2026-03-10'

describe('isTrackingActiveOn (#1132)', () => {
  it('follows the toggle when no stop date is stored', () => {
    expect(
      isTrackingActiveOn('bodyComposition', day, {
        enabled: true,
        stopDates: {},
      }),
    ).toBe(true)
    expect(
      isTrackingActiveOn('bodyComposition', day, {
        enabled: false,
        stopDates: {},
      }),
    ).toBe(false)
  })

  it('keeps days before the stop date and hides the stop date and after', () => {
    const stopDates = { bodyComposition: '2026-03-10' }
    expect(
      isTrackingActiveOn('bodyComposition', '2026-03-09', {
        enabled: false,
        stopDates,
      }),
    ).toBe(true)
    expect(
      isTrackingActiveOn('bodyComposition', '2026-03-10', {
        enabled: false,
        stopDates,
      }),
    ).toBe(false)
    expect(
      isTrackingActiveOn('bodyComposition', '2026-03-11', {
        enabled: true,
        stopDates,
      }),
    ).toBe(false)
  })

  it('ignores another item’s stop date', () => {
    expect(
      isTrackingActiveOn('sleep', '2026-03-01', {
        enabled: false,
        stopDates: { bodyComposition: '2026-04-01' },
      }),
    ).toBe(false)
    expect(
      isTrackingActiveOn('bodyComposition', '2026-03-01', {
        enabled: false,
        stopDates: { sleep: '2026-04-01' },
      }),
    ).toBe(false)
  })

  it('ignores a stop date that is not a calendar day', () => {
    expect(
      isTrackingActiveOn('bodyComposition', day, {
        enabled: true,
        stopDates: { bodyComposition: 'tomorrow' },
      }),
    ).toBe(true)
    expect(
      isTrackingActiveOn('bodyComposition', day, {
        enabled: false,
        stopDates: { bodyComposition: '' },
      }),
    ).toBe(false)
  })
})

describe('suggestedTrackingStopDate', () => {
  it('suggests the next local calendar day', () => {
    expect(suggestedTrackingStopDate(new Date(2026, 2, 1, 23, 30))).toBe(
      '2026-03-02',
    )
  })
})
