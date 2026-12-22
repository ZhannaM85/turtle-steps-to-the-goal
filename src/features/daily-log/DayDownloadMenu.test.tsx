import 'fake-indexeddb/auto'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { DailyEntry } from '@/domain/dailyEntry'
import { db } from '@/infrastructure/persistence/indexeddb'
import { DayDownloadMenu } from './DayDownloadMenu'

const entry: DailyEntry = {
  id: 'day',
  date: '2026-12-20',
  weightKg: 62.95,
  createdAt: '2026-12-20T07:00:00.000Z',
  updatedAt: '2026-12-20T07:00:00.000Z',
}

describe('DayDownloadMenu (#1148)', () => {
  afterEach(async () => {
    vi.restoreAllMocks()
    await db.dailyEntries.clear()
  })

  it('is disabled when nothing is logged on the viewed day', () => {
    render(<DayDownloadMenu date="2026-12-20" entry={null} />)

    expect(
      screen.getByRole('button', { name: 'Download this day' }),
    ).toBeDisabled()
  })

  it('offers CSV and PDF and downloads the day CSV', async () => {
    await db.dailyEntries.put({
      id: 'next',
      date: '2026-12-21',
      weightKg: 62.7,
      createdAt: entry.createdAt,
      updatedAt: entry.updatedAt,
    })
    const user = userEvent.setup()
    URL.createObjectURL = vi.fn(() => 'blob:mock')
    URL.revokeObjectURL = vi.fn()
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})

    render(<DayDownloadMenu date="2026-12-20" entry={entry} />)
    await user.click(screen.getByRole('button', { name: 'Download this day' }))

    expect(
      screen.getByRole('button', { name: 'Save as PDF' }),
    ).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Save as CSV' }))

    await waitFor(() => expect(URL.createObjectURL).toHaveBeenCalled())
    const blob = vi.mocked(URL.createObjectURL).mock.calls[0]?.[0] as Blob
    const text = await blob.text()
    expect(text).toContain('Weight 2026-12-21')
    expect(text).toContain('62.7')
  })
})
