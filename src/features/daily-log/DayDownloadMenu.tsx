import { useState } from 'react'
import { Download, FileDown, FileText } from 'lucide-react'
import { Popover as PopoverPrimitive } from 'radix-ui'
import type { DailyEntry } from '@/domain/dailyEntry'
import { openDayPdf, saveDayCsv } from '@/features/local-transfer/dayFileExports'
import { useLocale, useTranslation } from '@/i18n'
import { Button } from '@/shared/ui/button'

export interface DayDownloadMenuProps {
  date: string
  entry: DailyEntry | null
}

/** #1148 — Day header Download: CSV or PDF of the viewed day. */
export function DayDownloadMenu({ date, entry }: DayDownloadMenuProps) {
  const t = useTranslation()
  const locale = useLocale()
  const [open, setOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const dayEntry = entry && entry.date === date ? entry : null

  async function handleCsv() {
    if (!dayEntry) return
    setError(null)
    try {
      await saveDayCsv(dayEntry, t)
      setOpen(false)
    } catch {
      setError(t.today.sendDaySaveCsvFailed)
    }
  }

  async function handlePdf() {
    if (!dayEntry) return
    setError(null)
    try {
      await openDayPdf(dayEntry, t, locale)
      setOpen(false)
    } catch {
      setError(t.today.sendDaySavePdfFailed)
    }
  }

  return (
    <PopoverPrimitive.Root
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (!next) setError(null)
      }}
    >
      <PopoverPrimitive.Trigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon-xl"
          aria-label={t.today.downloadDayLabel}
          disabled={!dayEntry}
        >
          <Download aria-hidden="true" />
        </Button>
      </PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          side="bottom"
          align="end"
          sideOffset={4}
          className="z-50 flex min-w-44 flex-col gap-1 rounded-lg border border-border bg-popover p-1 text-sm text-popover-foreground shadow-md outline-none"
        >
          <Button
            type="button"
            variant="ghost"
            className="justify-start"
            onClick={() => void handleCsv()}
          >
            <FileDown aria-hidden="true" />
            {t.today.sendDaySaveCsvButton}
          </Button>
          <Button
            type="button"
            variant="ghost"
            className="justify-start"
            onClick={() => void handlePdf()}
          >
            <FileText aria-hidden="true" />
            {t.today.sendDaySavePdfButton}
          </Button>
          {error ? (
            <p className="px-2 pb-1 text-xs text-destructive">{error}</p>
          ) : null}
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  )
}
