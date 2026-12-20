import type { CholesterolImpact } from '@/domain/cholesterol'

/**
 * #1151 — ready-to-edit catalog paste. Field names match
 * `parseCatalogFoodPaste`: required `nameRu` + per-100 g macros, optional
 * metadata, and LDL / ЛПНП notes.
 */
export const CATALOG_FOOD_IMPORT_TEMPLATE_FOOD = {
  nameRu: 'Название',
  nameEn: 'Name',
  brand: 'Brand',
  barcode: '0000000000000',
  aliases: ['другое название'],
  caloriesPer100g: 0,
  proteinPer100g: 0,
  fatPer100g: 0,
  carbsPer100g: 0,
  cholesterolImpact: 'unknown' satisfies CholesterolImpact,
  cholesterolReasonRu: 'Почему для ЛПНП',
  cholesterolReasonEn: 'Why for LDL',
}

export const CATALOG_FOOD_IMPORT_TEMPLATE = {
  nutritionBasis: 'per 100 g',
  foods: [CATALOG_FOOD_IMPORT_TEMPLATE_FOOD],
}

/** Pretty-printed JSON copied from the catalog import paste area. */
export const CATALOG_FOOD_IMPORT_TEMPLATE_JSON = JSON.stringify(
  CATALOG_FOOD_IMPORT_TEMPLATE,
  null,
  2,
)
