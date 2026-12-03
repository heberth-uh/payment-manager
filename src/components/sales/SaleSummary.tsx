import React from "react";
import { SaleWithRelations } from "@/contexts/sale/sale.types";
import { getSaleTotals } from "@/lib/utils/saleTotals";

function SaleSummary({ sale }: { sale: SaleWithRelations }) {
  const { totalAmount, paymentAmount, totalBalance, totalProfit } =
    getSaleTotals(sale);
  const hasCredit = totalBalance < 0;

  return (
    <div className="grid grid-cols-2 gap-2 border rounded-sm p-3 text-sm">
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
    </div>
  );
}

export default SaleSummary;
