import React from "react";
import { getTodayLocalISODate } from "@/lib/utils/date";
import {
  PAYMENT_METHODS,
  PaymentFormData,
  PaymentFormSchema,
} from "@/lib/validations/payment.schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { Resolver, useForm } from "react-hook-form";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { handleNumberInputChange } from "@/lib/utils/form";
import { Button } from "@/components/ui/button";
import { PAYMENT_METHOD_LABELS } from "@/lib/labels";
import { Textarea } from "@/components/ui/textarea";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { useSales } from "@/contexts/sale/SaleContext";
import { toast } from "sonner";
import { useSheetBusy, useSheetDirty } from "@/components/ui/SideSheet";

interface PaymentFormProps {
  saleId: string;
  balance: number;
  onClose?: () => void;
}

function PaymentForm({ saleId, balance, onClose }: PaymentFormProps) {
  const { addPayment } = useSales();
  const form = useForm<PaymentFormData>({
    resolver: zodResolver(PaymentFormSchema) as Resolver<PaymentFormData>,
    defaultValues: {
      amount: undefined,
      method: "CASH",
      paymentDate: getTodayLocalISODate(),
      note: "",
    },
  });
  const { isDirty } = form.formState;
  useSheetDirty(isDirty);
  useSheetBusy(form.formState.isSubmitting);

  const handleSave = form.handleSubmit(async (data) => {
    if (data.amount > balance) {
      form.setError(
        "amount",
        {
          message: `El pago no puede superar el saldo pendiente ($${balance.toFixed(2)})`,
        },
        { shouldFocus: true },
      );
      return;
    }
    const result = await addPayment({ ...data, saleId });
    if (result.success) {
      toast.success("Nuevo pago registrado");
      onClose?.();
    } else {
      toast.error(result.error);
    }
  });

  const handleOnCancel = () => {
    form.reset();
    onClose?.();
  };

  const handleAutocompletePayment = () => {
    form.setValue("amount", balance, {
      shouldDirty: true,
      shouldValidate: true,
    });
  };

  return (
    <Form {...form}>
      <form
        className="flex flex-col flex-1 min-h-0"
        onSubmit={handleSave}
        noValidate
      >
        <div className="flex flex-col gap-4 flex-1 min-h-0 overflow-auto px-4 pb-6">
          <div className="flex items-center gap-2">
            <p className="text-center">
              Saldo pendiente: ${balance.toFixed(2)}
            </p>
            <Button
              type="button"
              size="sm"
              onClick={handleAutocompletePayment}
              disabled={form.formState.isSubmitting}
              variant="outline"
            >
              Liquidar
            </Button>
          </div>

          <FormField
            control={form.control}
            name="amount"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Monto a pagar</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    step="0.01"
                    inputMode="decimal"
                    placeholder="0.00"
                    {...field}
                    value={field.value ?? ""}
                    disabled={form.formState.isSubmitting}
                    onChange={handleNumberInputChange(field.onChange)}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="method"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Método de pago</FormLabel>
                <div role="radiogroup" className="grid grid-cols-3 gap-2">
                  {/* TODO: Once it works, use a styled-component for this payment method radio-button to add icons */}
                  {PAYMENT_METHODS.map((m) => (
                    <Button
                      key={m}
                      type="button"
                      role="radio"
                      aria-checked={field.value === m}
                      variant={field.value === m ? "default" : "outline"}
                      disabled={form.formState.isSubmitting}
                      onClick={() => field.onChange(m)}
                    >
                      {PAYMENT_METHOD_LABELS[m]}
                    </Button>
                  ))}
                </div>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="paymentDate"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Fecha de pago</FormLabel>
                <FormControl>
                  <Input
                    type="date"
                    {...field}
                    disabled={form.formState.isSubmitting}
                    min={`${new Date().getFullYear() - 10}-01-01`}
                    max={`${new Date().getFullYear()}-12-31`}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="note"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Comentarios</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Comentarios adicionales del pago"
                    {...field}
                    disabled={form.formState.isSubmitting}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        {/* Form actions */}
        <div className="flex justify-center items-center gap-4 border-t-2 py-4 shrink-0 px-4">
          <ConfirmDialog
            title="Cancelar registro de pago"
            actionConfirm={handleOnCancel}
            confirmText="Sí, cancelar"
            cancelText={"Continuar registro"}
          >
            <Button
              type="button"
              variant="secondary"
              className="grow"
              disabled={form.formState.isSubmitting}
              onClick={(e) => {
                if (!isDirty) {
                  e.preventDefault();
                  handleOnCancel();
                }
              }}
            >
              Cancelar
            </Button>
          </ConfirmDialog>
          <Button
            type="submit"
            className="grow"
            disabled={form.formState.isSubmitting}
          >
            {form.formState.isSubmitting
              ? "Registrando pago"
              : "Registrar pago"}
          </Button>
        </div>
      </form>
    </Form>
  );
}

export default PaymentForm;
