import { useEffect, useState } from 'react'
import type { CalorieItem, Emotion } from '@/domain/dailyEntry'
import { type NutritionFactId } from '@/domain/nutritionFacts'
import { useLocale, useTranslation } from '@/i18n'
import { mealLabelSuggestionsForLocale } from '@/shared/lib/mealLabel'
import { useOnlineStatus } from '@/shared/hooks'
import {
  useCatalogFoodImportStore,
  useFoodOverrideStore,
  useGoalStore,
  useMealItemStore,
  useMealLabelPresetStore,
  useNutritionFactsStore,
  useRecipeStore,
} from '@/stores'
import { mealCalorieProgress } from '@/domain/goal'
import type { MealSlotKey } from '@/shared/lib/mealLabel'
import {
  formatMealCalorieTargetBanner,
  resolveMealSlotBannerTarget,
} from './mealCalorieTargetBanner'
import { mealTotalsSoFar } from './addMealDialogPreviews'
import { cn } from '@/shared/lib/utils'
import { Button } from '@/shared/ui/button'
import { Dialog, DialogContent } from '@/shared/ui/dialog'
import { useFoodShareUiStore } from '@/features/food-share'
import { LogRecipeDialog } from '@/features/recipes'
import { BarcodeScannerDialog } from './BarcodeScannerDialog'
import { EatingReasonPicker } from './EatingReasonPicker'
import {
  useDayMicronutrients,
  useEatingReasonActive,
  useTrackedActive,
} from './useTrackingActiveOn'
import type { PickedFoodValues } from './FoodPickerDialog'
import { calorieItemFromImportedFood } from './addMealDialogHelpers'
import { addMealDialogPreviews } from './addMealDialogPreviews'
import { AddMealActionsMenu } from './AddMealActionsMenu'
import { AddMealDialogBrowse } from './AddMealDialogBrowse'
import { AddMealNoteField } from './AddMealNoteField'
import { AddMealDialogNotices } from './AddMealDialogNotices'
import { AddMealDialogComposition } from './AddMealDialogComposition'
import { AddMealDialogEditorSheet } from './AddMealDialogEditorSheet'
import { AddMealDialogHeader } from './AddMealDialogHeader'
import { useAddMealCatalog } from './useAddMealCatalog'
import { useAddMealManualSheet } from './useAddMealManualSheet'
import { useMealCompositionActions } from './useMealCompositionActions'

export interface AddMealDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onDone?: () => void
  isConfirmingDiscard?: boolean
  onConfirmDiscard?: () => void
  onCancelDiscard?: () => void
  discardConfirmLabel?: string
  showDoneWhenEmpty?: boolean
  mealLabel: string
  onMealLabelChange: (value: string) => void
  mealPosition?: number
  timeEaten: string
  onTimeEatenChange: (value: string) => void
  note: string
  onNoteChange: (value: string) => void
  items: CalorieItem[]
  reaction: Emotion | undefined
  onReactionChange: (reaction: Emotion | undefined) => void
  eatingReasons?: string[]
  onEatingReasonsChange?: (reasons: string[]) => void
  onAppendItems: (items: CalorieItem[]) => void
  onRemoveItem: (itemId: string) => void
  onUpdateItem?: (item: CalorieItem) => void
  /** #987 — drop the foods used to build a recipe and insert that recipe line. */
  onReplaceItems?: (removeIds: readonly string[], added: CalorieItem) => void
  onDeleteMeal?: () => void
  todayTotals?: {
    kcal: number
    proteinG: number
    fatG: number
    carbsG: number
  }
  dailyCalorieTargetKcal?: number
  /** #1137 — kcal already logged in other meals of this meal's slot. */
  sameSlotOtherMealsKcal?: number
  /** #1140 — per-slot kcal today excluding the meal being edited/added. */
  slotConsumedExcludingCurrent?: Partial<Record<MealSlotKey, number>>
  alreadySatisfiedFactIds?: NutritionFactId[]
}

export function AddMealDialog({
  open,
  onOpenChange,
  onDone,
  isConfirmingDiscard = false,
  onConfirmDiscard,
  onCancelDiscard,
  discardConfirmLabel,
  showDoneWhenEmpty = false,
  mealLabel,
  onMealLabelChange,
  mealPosition,
  timeEaten,
  onTimeEatenChange,
  note,
  onNoteChange,
  items,
  reaction,
  onReactionChange,
  eatingReasons = [],
  onEatingReasonsChange,
  onAppendItems,
  onRemoveItem,
  onUpdateItem,
  onReplaceItems,
  onDeleteMeal,
  todayTotals,
  dailyCalorieTargetKcal,
  sameSlotOtherMealsKcal = 0,
  slotConsumedExcludingCurrent = {},
  alreadySatisfiedFactIds,
}: AddMealDialogProps) {
  const t = useTranslation()
  const locale = useLocale()
  const isOnline = useOnlineStatus()
  const eatingReasonTrackingEnabled = useEatingReasonActive()
  const mealCalorieTargetsKcal = useGoalStore(
    (state) => state.goal?.mealCalorieTargetsKcal,
  )
  const touchMealItem = useMealItemStore((state) => state.touch)
  const recipes = useRecipeStore((state) => state.recipes)
  const loadRecipes = useRecipeStore((state) => state.loadRecipes)
  const loadFoodOverrides = useFoodOverrideStore((state) => state.loadOverrides)
  const loadCatalogFoodImports = useCatalogFoodImportStore((state) => state.load)
  const mealLabelPresets = useMealLabelPresetStore((state) => state.presets)
  const addMealLabelPreset = useMealLabelPresetStore((state) => state.addPreset)
  const micronutrients = useDayMicronutrients()
  const trackFiber = useTrackedActive('fiber')
  const nutritionFactsEnabled = useNutritionFactsStore((state) => state.enabled)
  const mealLabelSuggestions = mealLabelSuggestionsForLocale(
    t,
    mealLabelPresets,
  )

  useEffect(() => {
    loadRecipes()
    loadFoodOverrides()
    void loadCatalogFoodImports()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    return () => {
      useFoodShareUiStore.getState().setOnImported(null)
    }
  }, [])

  const [search, setSearch] = useState('')
  const [isRecipeOpen, setIsRecipeOpen] = useState(false)
  const [isBarcodeOpen, setIsBarcodeOpen] = useState(false)
  const [isConfirmingMealDelete, setIsConfirmingMealDelete] = useState(false)
  const [confirmRemoveItemId, setConfirmRemoveItemId] = useState<string | null>(
    null,
  )

  const sheet = useAddMealManualSheet({
    locale,
    isOnline,
    onAppendItems,
    onUpdateItem,
    touchMealItem,
    setSearch,
  })
  const catalog = useAddMealCatalog({
    locale,
    isOnline,
    search,
    setSearch,
    openPickedItemSheet: sheet.openPickedItemSheet,
  })

  function handleRecipeLog(values: PickedFoodValues[]) {
    const newItems: CalorieItem[] = values.map((value) => ({
      id: crypto.randomUUID(),
      name: value.note,
      amountKcal: value.amountKcal,
      proteinG: value.proteinG,
      fatG: value.fatG,
      carbsG: value.carbsG,
      fiberG: value.fiberG,
      sodiumMg: value.sodiumMg,
      potassiumMg: value.potassiumMg,
      magnesiumMg: value.magnesiumMg,
      amountG: value.amountG,
      emotion: value.emotion,
    }))
    onAppendItems(newItems)
    setIsRecipeOpen(false)
  }

  const {
    newlySatisfiedFactIds,
    todayTotalPreview,
    todayRemainingPreview,
    sheetTodayTotalPreview,
    sheetTodayRemainingPreview,
  } = addMealDialogPreviews({
    items,
    todayTotals,
    dailyCalorieTargetKcal,
    alreadySatisfiedFactIds,
    nutritionFactsEnabled,
    isConfirmingPick: sheet.isConfirmingPick,
    manualDraft: sheet.manualDraft,
    t,
    locale,
  })
  const mealSlotResolved = resolveMealSlotBannerTarget(
    mealCalorieTargetsKcal,
    mealLabel,
    slotConsumedExcludingCurrent,
  )
  const mealSlotProgress = mealSlotResolved
    ? mealCalorieProgress(
        sameSlotOtherMealsKcal + mealTotalsSoFar(items).kcal,
        mealSlotResolved.targetKcal,
      )
    : null
  const mealCalorieTargetPreview =
    mealSlotResolved && mealSlotProgress
      ? formatMealCalorieTargetBanner(
          mealSlotProgress,
          mealLabel,
          locale,
          t,
          mealSlotResolved.carryFrom,
        )
      : null
  const mealCalorieTargetPreviewTone = mealSlotProgress?.kind ?? null
  const compositionActions = useMealCompositionActions(
    catalog.mealItems,
    onReplaceItems,
  )
  const manualSheetBarcode =
    sheet.pendingBarcode ??
    (sheet.manualDraft.name.trim()
      ? catalog.mealItems.find(
          (item) => item.name === sheet.manualDraft.name.trim(),
        )?.barcode
      : undefined)

  const mealNotesEnabled = useTrackedActive('mealNotes')
  const mealNoteField = mealNotesEnabled ? (
    <AddMealNoteField
      mealLabel={mealLabel}
      note={note}
      onNoteChange={onNoteChange}
    />
  ) : null

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent
          size="fullscreen"
          closeLabel={t.dailyEntry.closeFoodDialogLabel}
          showCloseButton={false}
          className="flex flex-col overflow-hidden pb-0"
          onOpenAutoFocus={(event) => {
            event.preventDefault()
          }}
        >
          {/* #999 / #1076 — title, close, name, and time stay outside
              the scroll frame so list content cannot scroll under them. */}
          <AddMealDialogHeader
            mealLabel={mealLabel}
            onMealLabelChange={onMealLabelChange}
            timeEaten={timeEaten}
            onTimeEatenChange={onTimeEatenChange}
            mealLabelSuggestions={mealLabelSuggestions}
            onSaveMealNameAsTemplate={addMealLabelPreset}
          />
          {/* #996 — WebKit sizes a lone `flex-1` / `overflow-y-auto` child to
              its content (`flex-basis: 0%` does not resolve against `h-dvh`),
              so this sheet clips until the Готово footer mounts and forces
              the row to shrink. Height 0 + flex-grow pins the frame to the
              free space with or without that footer; the absolute child is
              the scrollport, so its content cannot inflate the frame. */}
          <div className="relative h-0 min-h-0 grow basis-0 overflow-hidden">
            <div
              data-testid="add-meal-scroll"
              className={cn(
                // #1072 — the scrollbar was painting over the composition
                // cards' trash, share, and edit icons. Right padding keeps
                // the track beside that content.
                'absolute inset-0 overflow-y-auto overscroll-y-contain pr-4',
                items.length === 0 &&
                  !showDoneWhenEmpty &&
                  'pb-[calc(env(safe-area-inset-bottom)+1.25rem)]',
              )}
            >
              <div className="mt-3 flex flex-col gap-4">
                <AddMealDialogNotices
                  isConfirmingDiscard={isConfirmingDiscard}
                  onConfirmDiscard={onConfirmDiscard}
                  onCancelDiscard={onCancelDiscard}
                  discardConfirmLabel={discardConfirmLabel}
                  confirmRemoveItemId={confirmRemoveItemId}
                  onConfirmRemoveItem={(itemId) => {
                    onRemoveItem(itemId)
                    setConfirmRemoveItemId(null)
                  }}
                  onCancelRemoveItem={() => setConfirmRemoveItemId(null)}
                />
                <div className="flex flex-col gap-4">
                  <div
                  className={cn(
                    'grid items-end gap-1.5',
                    eatingReasonTrackingEnabled && onEatingReasonsChange
                      ? 'grid-cols-2'
                      : 'grid-cols-1',
                  )}
                >
                    {eatingReasonTrackingEnabled && onEatingReasonsChange && (
                      <div className="min-w-0">
                        <EatingReasonPicker
                          id="add-meal-eating-reason"
                          value={eatingReasons}
                          onChange={onEatingReasonsChange}
                        />
                      </div>
                    )}
                    <AddMealActionsMenu
                      mealLabel={mealLabel}
                      onOpenManualAdd={() => sheet.openManualAdd()}
                      onOpenBarcode={() => setIsBarcodeOpen(true)}
                      onOpenRecipe={() => setIsRecipeOpen(true)}
                      onPickImportedFood={(food) =>
                        sheet.openPickedItemSheet({ source: 'food', food }, {
                          brandOverride: food.brand,
                        })
                      }
                      onImportSharedFood={() => {
                        useFoodShareUiStore.getState().setOnImported((results) => {
                          const items = results.flatMap((result) => {
                            const item = calorieItemFromImportedFood(result)
                            return item ? [item] : []
                          })
                          if (items.length > 0) onAppendItems(items)
                        })
                        useFoodShareUiStore.getState().setEntryOpen(true)
                      }}
                    />
                  </div>
                  <AddMealDialogBrowse
                    search={search}
                    query={catalog.query}
                    matches={catalog.matches}
                    recentItems={catalog.recentItems}
                    textFor={catalog.textFor}
                    isFavorite={catalog.isFavorite}
                    onToggleFavorite={catalog.handleToggleFavorite}
                    onPick={sheet.openPickedItemSheet}
                    onDeleteItem={catalog.deletePickableItem}
                    deleteMode={catalog.deleteMode}
                    onOpenManualAdd={sheet.openManualAdd}
                    onlineHits={catalog.onlineHits}
                    onlineSearchStatus={catalog.onlineSearchStatus}
                    onlineRemoteStatus={catalog.onlineRemoteStatus}
                    onRunOnlineSearch={() => {
                      void catalog.runOnlineSearch()
                    }}
                    onPickOnlineHit={catalog.pickOnlineHit}
                    onChangeSearch={catalog.changeSearch}
                    onClearSearch={catalog.clearSearch}
                    homemadeOnly={catalog.homemadeOnly}
                    onToggleHomemadeOnly={catalog.toggleHomemadeOnly}
                    mealNoteField={mealNoteField}
                    showEmptyMealNote={items.length === 0}
                  />
                  <AddMealDialogComposition
                    items={items}
                    mealLabel={mealLabel}
                    reaction={reaction}
                    onReactionChange={onReactionChange}
                    mealNoteField={mealNoteField}
                    showDoneWhenEmpty={showDoneWhenEmpty}
                    todayTotalPreview={todayTotalPreview}
                    todayRemainingPreview={todayRemainingPreview}
                    mealCalorieTargetPreview={mealCalorieTargetPreview}
                    mealCalorieTargetPreviewTone={mealCalorieTargetPreviewTone}
                    newlySatisfiedFactIds={newlySatisfiedFactIds}
                    onStartEditItem={sheet.startEditItem}
                    onShareItem={compositionActions.shareOne}
                    onShareComposition={() => compositionActions.shareMany(items)}
                    onShareSelected={compositionActions.shareMany}
                    onCreateRecipe={compositionActions.openRecipe}
                    onRequestRemoveItem={setConfirmRemoveItemId}
                    onDeleteMeal={onDeleteMeal}
                    mealPosition={mealPosition}
                    isConfirmingMealDelete={isConfirmingMealDelete}
                    onConfirmingMealDeleteChange={setIsConfirmingMealDelete}
                  />
                </div>
              </div>
            </div>
          </div>
          {(items.length > 0 || showDoneWhenEmpty) && (
            <div className="shrink-0 border-t border-border bg-card pt-3 pb-[calc(env(safe-area-inset-bottom)+0.75rem)]">
              <Button
                type="button"
                size="xl"
                className="w-full"
                onClick={() => {
                  onDone?.()
                  onOpenChange(false)
                }}
              >
                {t.dailyEntry.doneAddingMealButton}
              </Button>
            </div>
          )}
          {isRecipeOpen && (
            <LogRecipeDialog
              open={isRecipeOpen}
              onOpenChange={setIsRecipeOpen}
              recipes={recipes}
              onLog={handleRecipeLog}
            />
          )}
          {isBarcodeOpen && (
            <BarcodeScannerDialog
              open={isBarcodeOpen}
              onOpenChange={(next) => {
                setIsBarcodeOpen(next)
                sheet.handleBarcodeDialogOpenChange(next)
              }}
              onScanned={sheet.handleScanned}
            />
          )}
          <AddMealDialogEditorSheet
            open={sheet.isManualOpen}
            onOpenChange={sheet.handleManualSheetOpenChange}
            editingItemId={sheet.editingItemId}
            draft={sheet.manualDraft}
            onNameChange={(value) =>
              sheet.setManualDraft((draft) => ({ ...draft, name: value }))
            }
            onBrandChange={(value) =>
              sheet.setManualDraft((draft) => ({ ...draft, brand: value }))
            }
            onHomemadeChange={(value) =>
              sheet.setManualDraft((draft) => ({ ...draft, homemade: value }))
            }
            onNoteChange={(value) =>
              sheet.setManualDraft((draft) => ({ ...draft, note: value }))
            }
            onEmotionChange={(value) =>
              sheet.setManualDraft((draft) => ({ ...draft, emotion: value }))
            }
            onFavoriteChange={(value) =>
              sheet.setManualDraft((draft) => ({ ...draft, favorite: value }))
            }
            onCholesterolChange={(patch) =>
              sheet.setManualDraft((draft) => ({ ...draft, ...patch }))
            }
            patchNutrition={sheet.patchManualDraftNutrition}
            onAmountGChange={sheet.changeManualDraftAmountG}
            onAmountGBlur={sheet.commitPortionScaleBase}
            onMacroModeChange={sheet.changeManualDraftMode}
            activeServings={sheet.activeServings}
            servingMode={sheet.servingMode}
            servingCount={sheet.servingCount}
            onServingModeChange={(mode) => {
              sheet.setServingMode(mode)
              if (mode !== 'grams')
                sheet.applyServingToAmountG(mode, sheet.servingCount)
            }}
            onServingCountChange={(value) => {
              sheet.setServingCount(value)
              if (sheet.servingMode !== 'grams')
                sheet.applyServingToAmountG(sheet.servingMode, value)
            }}
            mealItems={catalog.mealItems}
            onSelectMealItem={sheet.applyLibraryPick}
            trackFiber={trackFiber}
            showSodium={micronutrients.sodium}
            showPotassium={micronutrients.potassium}
            showMagnesium={micronutrients.magnesium}
            todayTotalPreview={sheetTodayTotalPreview}
            todayRemainingPreview={sheetTodayRemainingPreview}
            barcodeNotFoundMessage={sheet.barcodeNotFoundMessage}
            barcode={manualSheetBarcode}
            onSave={sheet.saveManualDraft}
          />
        </DialogContent>
      </Dialog>
      {compositionActions.dialogs}
    </>
  )
}
