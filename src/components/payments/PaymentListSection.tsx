import { Payment } from "@/generated/prisma/client";
import React from "react";
import SideSheet from "../ui/SideSheet";
import { Button } from "../ui/button";
import PaymentForm from "./PaymentForm";
import { formatDateOnly } from "@/lib/utils/date";
import { PAYMENT_METHOD_LABELS } from "@/lib/labels";
import PaymentDetails from "./PaymentDetails";
import SaleStatusBadge from "../sales/SaleStatusBadge";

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
    // TODO: Create a reusable component through products, payments and surcharges.
    <div className="mt-6 mb-2 border rounded-sm p-2">
      {payments.length ? (
        <>
          <div className="flex justify-between items-center">
            <h3>Pagos ({payments.length})</h3>
            {isPaid ? (
              <SaleStatusBadge status="PAID" />
            ) : (
              <SideSheet
                title="Registrar pago"
                content={(closeSheet) => (
                  <PaymentForm
                    balance={balance}
                    saleId={saleId}
                    onClose={closeSheet}
                  />
                )}
                closeOnInteractOutside={false}
                showCloseButton={false}
              >
                <Button
                  variant="default"
                  size="sm"
                  disabled={disabled || !canAdd}
                  title={
                    !canAdd
                      ? "Reactiva la venta para registrar pagos"
                      : "Registrar un pago"
                  }
                >
                  + Nuevo
                </Button>
              </SideSheet>
            )}
          </div>
          <ul className="mt-2 space-y-2">
            {payments.map((payment) => (
              <li key={payment.id}>
                <SideSheet
                  title={"Detalles de pago"}
                  content={(closeSheet) => (
                    <PaymentDetails payment={payment} closeSheet={closeSheet} />
                  )}
                  closeOnInteractOutside={false}
                >
                  <div
                    className={`flex gap-2 bg-gray-50 border rounded-sm p-2 cursor-pointer ${disabled ? "pointer-events-none opacity-50" : ""}`}
                  >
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
                  </div>
                </SideSheet>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <div className="flex justify-between items-center">
          <span>Sin pagos registrados</span>
          <SideSheet
            title="Registrar un pago"
            content={(closeSheet) => (
              <PaymentForm
                balance={balance}
                saleId={saleId}
                onClose={closeSheet}
              />
            )}
            closeOnInteractOutside={false}
            showCloseButton={false}
          >
            <Button
              variant="default"
              size="sm"
              disabled={disabled || !canAdd}
              title={
                !canAdd
                  ? "Reactiva la venta para registrar pagos"
                  : "Registrar un pago"
              }
            >
              + Nuevo
            </Button>
          </SideSheet>
        </div>
      )}
    </div>
  );
}

export default PaymentListSection;
