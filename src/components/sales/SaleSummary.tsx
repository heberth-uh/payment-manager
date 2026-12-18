import React from "react";
import { SaleWithRelations } from "@/contexts/sale/sale.types";
import { getSaleTotals } from "@/lib/utils/saleTotals";
import { SURCHARGE_TYPE_LABELS } from "@/lib/labels";

function SaleSummary({ sale }: { sale: SaleWithRelations }) {
  const {
    productAmount,
    surchargeAmount,
    totalAmount,
    paymentAmount,
    totalBalance,
    productProfit,
    totalProfit,
  } = getSaleTotals(sale);
  const hasCredit = totalBalance < 0;
  const hasSurcharge = surchargeAmount > 0;

  // Short detail of how surcharge was applied, e.g. "10%", or "$5 × 3"
  const getSurchargeDetail = () => {
    const { surchargeType, surchargeValue } = sale;
    if (!surchargeType || !surchargeValue) return "";
    switch (surchargeType) {
      case "PER_PRODUCT":
        return `$${surchargeValue.toFixed(2)} × ${sale.products.length}`;
      case "PERCENT":
        return `${surchargeValue}%`;
      case "FIXED":
        return SURCHARGE_TYPE_LABELS.FIXED.toLowerCase();
    }
  };

  return (
    <div className="grid grid-cols-2 gap-2 border rounded-sm p-3 text-sm">
      <p className="text-gray-600">Productos</p>
      <p className="text-right">${productAmount.toFixed(2)}</p>
      <p className="text-gray-600">
        Recargo{hasSurcharge && ` (${getSurchargeDetail()})`}
      </p>
      <p className={`text-right ${hasSurcharge ? "" : "italic text-gray-500"}`}>
        {hasSurcharge ? `$${surchargeAmount.toFixed(2)}` : "Sin recargo"}
      </p>
      <p className="text-gray-600">Total</p>
      <p className="text-right font-semibold">${totalAmount.toFixed(2)}</p>
      <p className="text-gray-600">Abonado</p>
      <p className="text-right">${paymentAmount.toFixed(2)}</p>
      <p className="font-semibold">
        {hasCredit ? "Saldo a favor del cliente" : "Saldo pendiente"}
      </p>
      <p className={`text-right font-bold ${hasCredit ? "text-blue-700" : ""}`}>
        ${Math.abs(totalBalance).toFixed(2)}
      </p>
      <p className="text-gray-600">Ganancia</p>
      <p className="text-right font-semibold">${totalProfit.toFixed(2)}</p>
      {hasSurcharge && (
        <>
          <p className="pl-3 text-xs text-gray-500">Productos</p>
          <p className="text-right text-xs text-gray-500">
            ${productProfit.toFixed(2)}
          </p>
          <p className="pl-3 text-xs text-gray-500">Recargo</p>
          <p className="text-right text-xs text-gray-500">
            ${surchargeAmount.toFixed(2)}
          </p>
        </>
      )}
    </div>
  );
}

export default SaleSummary;
