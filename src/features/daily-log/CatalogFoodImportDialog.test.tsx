import 'fake-indexeddb/auto'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { CATALOG_FOOD_IMPORT_TEMPLATE_JSON } from '@/domain/catalogFoodImport'
import { CatalogFoodImportDialog } from './CatalogFoodImportDialog'

describe('CatalogFoodImportDialog (#1151)', () => {
  it('copies the catalog JSON template from the Add meal dialog', async () => {
    const user = userEvent.setup()
    if (!navigator.clipboard) {
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: { writeText: vi.fn().mockResolvedValue(undefined) },
      })
    }
    const writeText = vi
      .spyOn(navigator.clipboard, 'writeText')
      .mockResolvedValue(undefined)
    render(
      <CatalogFoodImportDialog open onOpenChange={() => {}} />,
    )

    await user.click(
      screen.getByRole('button', { name: 'Copy JSON template' }),
    )

    expect(writeText).toHaveBeenCalledWith(CATALOG_FOOD_IMPORT_TEMPLATE_JSON)
    expect(
      await screen.findByRole('button', { name: 'Copied' }),
    ).toBeInTheDocument()
  })
})
