import React from "react";
import { Payment } from "@/generated/prisma/client";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { useSales } from "@/contexts/sale/SaleContext";
import { toast } from "sonner";
import { Label } from "@radix-ui/react-label";
import { formatDateOnly } from "@/lib/utils/date";
import { PAYMENT_METHOD_LABELS } from "@/lib/labels";
import { useSheetBusy } from "@/components/ui/SideSheet";

interface PaymentDetailsProps {
  payment: Payment;
  closeSheet?: () => void;
}
function PaymentDetails({ payment, closeSheet }: PaymentDetailsProps) {
  const { deletePayment, isSubmitting } = useSales();
  useSheetBusy(isSubmitting);

  const handleDelete = async () => {
    const result = await deletePayment(payment.id);
    if (!result.success) {
      toast.error(result.error);
      return;
    }
    toast.success("Pago eliminado");
    closeSheet?.();
  };

  return (
    <div className="px-4 flex flex-col gap-6 text-sm mb-4 min-h-80">
      <div className="flex gap-2 justify-end">
        <ConfirmDialog
          actionConfirm={handleDelete}
          title={"Eliminar pago"}
          isActionDanger
          description="¿Deseas eliminar este pago? Esta acción no se puede deshacer."
          confirmText="Eliminar"
        >
          <Button
            type="button"
            variant="secondary"
            title="Eliminar"
            disabled={isSubmitting}
          >
            Eliminar
          </Button>
        </ConfirmDialog>
      </div>

      <h3 className="font-bold text-3xl text-center">
        $ {payment.amount.toFixed(2)}
      </h3>
      <div className="flex flex-col gap-2">
        <Label className="uppercase font-bold text-gray-400 tracking-wider">
          Fecha de pago
        </Label>
        <p>{formatDateOnly(payment.paymentDate)}</p>
      </div>
      <div className="flex flex-col gap-2">
        <Label className="uppercase font-bold text-gray-400 tracking-wider">
          Método de pago
        </Label>
        <p>{PAYMENT_METHOD_LABELS[payment.method]}</p>
      </div>
      {payment.note && (
        <div className="flex flex-col gap-2">
          <Label className="uppercase font-bold text-gray-400 tracking-wider">
            Notas adicionales
          </Label>
          <p className="text-gray-600 italic whitespace-pre-wrap wrap-break-word">
            {payment.note}
          </p>
        </div>
      )}
    </div>
  );
}

export default PaymentDetails;
