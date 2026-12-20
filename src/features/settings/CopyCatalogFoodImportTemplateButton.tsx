import { useEffect, useState } from 'react'
import { Check, Clipboard } from 'lucide-react'
import { CATALOG_FOOD_IMPORT_TEMPLATE_JSON } from '@/domain/catalogFoodImport'
import { useTranslation } from '@/i18n'
import { Button } from '@/shared/ui/button'

/** #1151 — copy the catalog JSON template; checkmark for two seconds. */
export function CopyCatalogFoodImportTemplateButton() {
  const t = useTranslation()
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(timer)
  }, [copied])

  async function copyTemplate() {
    await navigator.clipboard.writeText(CATALOG_FOOD_IMPORT_TEMPLATE_JSON)
    setCopied(true)
  }

  return (
    <div className="absolute top-1 right-1 flex flex-col items-end">
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label={
          copied
            ? t.settings.catalogFoodImportTemplateCopiedLabel
            : t.settings.catalogFoodImportCopyTemplateLabel
        }
        onClick={() => void copyTemplate()}
      >
        {copied ? (
          <Check aria-hidden="true" />
        ) : (
          <Clipboard aria-hidden="true" />
        )}
      </Button>
      {copied ? (
        <span role="status" className="sr-only">
          {t.settings.catalogFoodImportTemplateCopiedToastMessage}
        </span>
      ) : null}
    </div>
  )
}
