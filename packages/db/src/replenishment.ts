import type { AccountStockRow, StockProduct } from './stock';
import { prisma } from './index';

export type ReplenishmentRuleInput = {
  accountId: string;
  productId: string;
  parLevelUnits: number;
};

export async function createReplenishmentRule(input: ReplenishmentRuleInput) {
  return prisma.replenishmentRule.create({ data: input });
}

export type ReplenishmentSuggestion = {
  productId: string;
  product: StockProduct;
  parLevelUnits: number;
  onHand: number;
  suggestedQuantity: number;
};

type Rule = {
  productId: string;
  product: StockProduct;
  parLevelUnits: number;
};

/**
 * A suggestion, not an action — computed live from the same stock position the
 * "Stock position" card already shows. Nothing here writes anything; creating the
 * actual reorder is a separate, explicit click that reuses the existing createOrder
 * write path (see the "Create reorder" button), same as every other manual-trigger
 * simulation in this app (OMS shipment, warranty activation).
 */
export function computeReplenishmentSuggestions(
  rules: Rule[],
  stockPosition: AccountStockRow[],
): ReplenishmentSuggestion[] {
  const onHandByProduct = new Map(stockPosition.map((row) => [row.productId, row.onHand]));

  return rules
    .map((rule) => {
      const onHand = onHandByProduct.get(rule.productId) ?? 0;
      return {
        productId: rule.productId,
        product: rule.product,
        parLevelUnits: rule.parLevelUnits,
        onHand,
        suggestedQuantity: rule.parLevelUnits - onHand,
      };
    })
    .filter((suggestion) => suggestion.suggestedQuantity > 0);
}
