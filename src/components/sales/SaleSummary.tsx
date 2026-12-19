import React from "react";
import { getSaleTotals } from "@/lib/utils/saleTotals";

interface SaleSummaryProps {
  totals: ReturnType<typeof getSaleTotals>;
  surchargeDetail: string;
  // Hide paid and balance when there can't be payments yet (new sales)
  showPayments?: boolean;
}

function SaleSummary({
  totals,
  surchargeDetail,
  showPayments = true,
}: SaleSummaryProps) {
  const {
    productAmount,
    surchargeAmount,
    totalAmount,
    paymentAmount,
    totalBalance,
    productProfit,
    totalProfit,
  } = totals;
  const hasCredit = totalBalance < 0;
  const hasSurcharge = surchargeAmount > 0;

  return (
    <div className="grid grid-cols-2 gap-2 border rounded-sm p-3 text-sm">
      <p className="text-gray-600">Productos</p>
      <p className="text-right">${productAmount.toFixed(2)}</p>
      <p className="text-gray-600">
        Recargo{hasSurcharge && ` (${surchargeDetail})`}
      </p>
      <p className={`text-right ${hasSurcharge ? "" : "italic text-gray-500"}`}>
        {hasSurcharge ? `$${surchargeAmount.toFixed(2)}` : "Sin recargo"}
      </p>
      <p className="text-gray-600">Total</p>
      <p className="text-right font-semibold">${totalAmount.toFixed(2)}</p>
      {showPayments && (
        <>
          <p className="text-gray-600">Abonado</p>
          <p className="text-right">${paymentAmount.toFixed(2)}</p>
          <p className="font-semibold">
            {hasCredit ? "Saldo a favor del cliente" : "Saldo pendiente"}
          </p>
          <p
            className={`text-right font-bold ${hasCredit ? "text-blue-700" : ""}`}
          >
            ${Math.abs(totalBalance).toFixed(2)}
          </p>
        </>
      )}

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
