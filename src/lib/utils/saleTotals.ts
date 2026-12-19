import { Payment, Product, Sale } from "@/generated/prisma/client";
import { round2 } from "./productTotals";
import { SURCHARGE_TYPE_LABELS } from "@/lib/labels";

type SurchargeInput = Pick<Sale, "surchargeType" | "surchargeValue">;

type SaleTotalsInput = SurchargeInput & {
  products: Pick<Product, "subtotal" | "profit">[];
  payments: Pick<Payment, "amount">[];
};

/**
 * Calculates sale totals from its products, payments and surcharge.
 *
 * @param sale - object with the sale's products (subtotal, profit), payments (amount) and surcharge type and value.
 * @returns amounts and counts, e.g. `{totalAmount: 120, totalBalance: 20, ...}`.
 */
export function getSaleTotals({
  products,
  payments,
  ...surcharge
}: SaleTotalsInput) {
  const productAmount = round2(
    products.reduce((sum, p) => sum + p.subtotal, 0),
  );
  const productProfit = round2(products.reduce((sum, p) => sum + p.profit, 0));
  const paymentAmount = round2(payments.reduce((sum, p) => sum + p.amount, 0));

  // Surcharge has no cost, so it is all profit
  const surchargeAmount = getSurchargeAmount(
    surcharge,
    productAmount,
    products.length,
  );
  const totalAmount = round2(productAmount + surchargeAmount);

  return {
    productAmount,
    productCount: products.length,
    paymentAmount,
    paymentCount: payments.length,
    surchargeAmount,
    totalAmount,
    totalBalance: round2(totalAmount - paymentAmount),
    productProfit,
    totalProfit: round2(productProfit + surchargeAmount),
  };
}

/**
 * Calculates the sale surcharge from its type and value.
 *
 * @param surcharge - the sale's surcharge type and value (both null when there is none).
 * @param productAmount - sum of the products subtotals.
 * @param productCount - number of product lines.
 * @returns the surcharge amount, rounded to 2 decimals (0 without surcharge).
 */
export function getSurchargeAmount(
  { surchargeType, surchargeValue }: SurchargeInput,
  productAmount: number,
  productCount: number,
) {
  if (!surchargeType || !surchargeValue) return 0;

  switch (surchargeType) {
    case "PER_PRODUCT":
      return round2(surchargeValue * productCount);
    case "PERCENT":
      return round2((productAmount * surchargeValue) / 100);
    case "FIXED":
      return round2(surchargeValue);
  }
}

/**
 * Short detail of how the surcharge is applied, e.g. "10%" or "$5.00 × 3"
 *
 * @param surcharge - the sale's surcharge type and value (both null when there is none).
 * @param productCount - number of product lines
 * @returns the detail text, or an empty string without surcharge
 */
export const getSurchargeDetail = (
  { surchargeType, surchargeValue }: SurchargeInput,
  productCount: number,
) => {
  if (!surchargeType || !surchargeValue) return "";
  switch (surchargeType) {
    case "PER_PRODUCT":
      return `$${surchargeValue.toFixed(2)} × ${productCount}`;
    case "PERCENT":
      return `${surchargeValue}%`;
    case "FIXED":
      return SURCHARGE_TYPE_LABELS.FIXED.toLowerCase();
  }
};
