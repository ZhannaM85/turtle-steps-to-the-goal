import { describe, expect, it } from 'vitest'
import { CHOLESTEROL_IMPACTS } from '@/domain/cholesterol'
import {
  CATALOG_FOOD_IMPORT_TEMPLATE,
  CATALOG_FOOD_IMPORT_TEMPLATE_FOOD,
  CATALOG_FOOD_IMPORT_TEMPLATE_JSON,
} from './catalogFoodImportTemplate'
import { parseCatalogFoodPaste } from './parseCatalogFoodPaste'

describe('catalogFoodImportTemplate (#1151)', () => {
  it('includes every catalog paste field the copy button advertises', () => {
    expect(CATALOG_FOOD_IMPORT_TEMPLATE_FOOD).toEqual(
      expect.objectContaining({
        nameRu: expect.any(String),
        caloriesPer100g: expect.any(Number),
        proteinPer100g: expect.any(Number),
        fatPer100g: expect.any(Number),
        carbsPer100g: expect.any(Number),
        nameEn: expect.any(String),
        brand: expect.any(String),
        barcode: expect.any(String),
        aliases: expect.any(Array),
        cholesterolImpact: expect.any(String),
        cholesterolReasonRu: expect.any(String),
        cholesterolReasonEn: expect.any(String),
      }),
    )
    expect(CHOLESTEROL_IMPACTS).toContain(
      CATALOG_FOOD_IMPORT_TEMPLATE_FOOD.cholesterolImpact,
    )
    expect(CATALOG_FOOD_IMPORT_TEMPLATE.foods).toHaveLength(1)
  })

  it('parses cleanly with the catalog import parser', () => {
    const result = parseCatalogFoodPaste(CATALOG_FOOD_IMPORT_TEMPLATE_JSON)
    expect(result).toEqual({
      ok: true,
      failures: [],
      foods: [
        {
          nameRu: 'Название',
          nameEn: 'Name',
          brand: 'Brand',
          barcode: '0000000000000',
          aliases: ['другое название'],
          kcal100: 0,
          protein100: 0,
          fat100: 0,
          carbs100: 0,
          cholesterolImpact: 'unknown',
          cholesterolReason: 'Почему для ЛПНП',
          cholesterolReasonEn: 'Why for LDL',
        },
      ],
    })
  })
})
