import React from "react";
import { Payment } from "@/generated/prisma/client";
import { formatDateOnly } from "@/lib/utils/date";
import { PAYMENT_METHOD_LABELS } from "@/lib/labels";
import PaymentForm from "@/components/payments/PaymentForm";
import PaymentDetails from "@/components/payments/PaymentDetails";
import SaleStatusBadge from "@/components/sales/SaleStatusBadge";
import ListSection from "@/components/ui/ListSection";

interface PaymentListSectionProps {
  payments: Payment[];
  saleId: string;
  balance: number;
  canAdd?: boolean;
  isPaid: boolean;
  disabled?: boolean;
}
function PaymentListSection({
  payments,
  saleId,
  balance,
  canAdd = true,
  isPaid,
  disabled,
}: PaymentListSectionProps) {
  return (
    <ListSection
      title="Pagos"
      emptyListText="Sin pagos registrados"
      items={payments}
      getKey={(payment) => payment.id}
      itemSheetTitle="Detalles de pago"
      renderItemSheetContent={(payment, closeSheet) => (
        <PaymentDetails payment={payment} closeSheet={closeSheet} />
      )}
      renderItemRow={(payment) => (
        <>
          <div className="flex-1">
            <p className="text-sm text-gray-600">
              {formatDateOnly(payment.paymentDate)}
              {" · "}
              {PAYMENT_METHOD_LABELS[payment.method]}
            </p>
            {payment.note && (
              <p className="text-xs text-gray-600 italic line-clamp-1">
                {payment.note}
              </p>
            )}
          </div>
          <div className="shrink-0 text-right">
            <p className="text-sm font-semibold">
              $ {payment.amount.toFixed(2)}
            </p>
          </div>
        </>
      )}
      newItemSheetTitle="Registrar pago"
      renderNewItemSheetContent={(closeSheet) => (
        <PaymentForm balance={balance} saleId={saleId} onClose={closeSheet} />
      )}
      canAdd={canAdd}
      newButtonHint={
        canAdd ? "Registrar un pago" : "Reactiva la venta para registrar pagos"
      }
      newButtonOverride={isPaid ? <SaleStatusBadge status="PAID" /> : undefined}
      disabled={disabled}
    />
  );
}

export default PaymentListSection;
