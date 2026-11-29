import { z } from "zod";
import { dateOnlySchema } from "./common.schema";
import { round2 } from "@/lib/utils/productTotals";
import { parseDateOnly } from "@/lib/utils/date";

export const PAYMENT_METHODS = ["CASH", "CARD", "TRANSFER"] as const;

// UI - Form
export const PaymentFormSchema = z.object({
  amount: z.coerce
    .number("El monto es requerido")
    .min(0.01, "El monto debe ser mayor a 0"),
  method: z.enum(PAYMENT_METHODS, "Selecciona un método de pago"),
  paymentDate: dateOnlySchema,
  note: z.string().trim().max(500, "Máximo 500 caracteres").optional(),
});

// API - Create
export const CreatePaymentSchema = PaymentFormSchema.extend({
  amount: PaymentFormSchema.shape.amount.transform(round2),
  paymentDate: dateOnlySchema.transform(parseDateOnly),
  saleId: z.string().min(1, "La venta es requerida"),
});

// UI - Form
export type PaymentFormData = z.infer<typeof PaymentFormSchema>;

// API - Create
export type CreatePaymentInput = z.input<typeof CreatePaymentSchema>;
export type CreatePaymentData = z.output<typeof CreatePaymentSchema>;
