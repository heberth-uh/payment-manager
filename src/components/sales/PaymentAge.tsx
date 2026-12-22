import React from "react";
import { Sale } from "@/generated/prisma/client";
import {
  getLastPaymentDay,
  getPaymentAge,
  PaymentPriority,
} from "@/lib/utils/paymentAge";
import { getTodayLocalISODate, parseDateOnly } from "@/lib/utils/date";
import { cn } from "@/lib/utils";

const PAYMENT_PRIORITY_STYLES: Record<PaymentPriority, string> = {
  low: "text-muted-foreground",
  medium: "text-amber-700",
  high: "text-red-700 font-medium",
};

interface PaymentAgeProps {
  sale: Sale;
  showPrefix?: boolean;
}

function PaymentAge({ sale, showPrefix = true }: PaymentAgeProps) {
  if (sale.status !== "PENDING") return null;

  const { days, hasPayments, priority } = getPaymentAge(
    sale.lastPaymentDate,
    sale.lastSaleDate,
    parseDateOnly(getTodayLocalISODate()),
  );

  const prefix = !hasPayments ? (
    <span>Sin pagos ·</span>
  ) : showPrefix ? (
    <span>Último pago ·</span>
  ) : null;

  return (
    <span
      className={cn(
        "flex items-center gap-1.5 text-xs",
        PAYMENT_PRIORITY_STYLES[priority],
      )}
    >
      <span className="size-1.5 rounded-full bg-current" aria-hidden />
      {prefix} {getLastPaymentDay(days)}
    </span>
  );
}

export default PaymentAge;
