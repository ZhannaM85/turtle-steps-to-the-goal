import { formatLocalizedDate, useLocale, useTranslation } from '@/i18n'
import { suggestedTrackingStopDate } from '@/domain/tracking/isTrackingActiveOn'
import type { TrackingItemId } from '@/domain/tracking/isTrackingActiveOn'
import { useTrackingStopDateStore } from '@/stores/trackingStopDateStore'
import { Button } from '@/shared/ui/button'
import { DateInput } from '@/shared/ui/date-input'
import { Label } from '@/shared/ui/label'

/**
 * Date a What-to-track item stops showing on Day (#1132). The field stays
 * empty until the user picks a day or accepts the suggested next day.
 * Clear removes the cutoff. Callers decide which items render this.
 */
export function TrackingStopDateControl({
  itemId,
}: {
  itemId: TrackingItemId
}) {
  const t = useTranslation()
  const locale = useLocale()
  const stopDate = useTrackingStopDateStore(
    (state) => state.stopDates[itemId],
  )
  const setStopDate = useTrackingStopDateStore((state) => state.setStopDate)
  const suggestion = suggestedTrackingStopDate()
  const inputId = `tracking-stop-${itemId}`

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={inputId}>{t.settings.trackingStopFromDateLabel}</Label>
      <div className="flex flex-wrap items-center gap-2">
        <DateInput
          id={inputId}
          value={stopDate ?? ''}
          onChange={(event) => {
            setStopDate(itemId, event.target.value || null)
          }}
        />
        {stopDate ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setStopDate(itemId, null)}
          >
            {t.settings.trackingStopFromDateClear}
          </Button>
        ) : (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setStopDate(itemId, suggestion)}
          >
            {t.settings.trackingStopFromDateUseSuggestion(
              formatLocalizedDate(suggestion, locale),
            )}
          </Button>
        )}
      </div>
    </div>
  )
}
