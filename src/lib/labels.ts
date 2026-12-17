import type {
  PaymentMethod,
  SaleStatus,
  SurchargeType,
} from "@/generated/prisma/enums";

export const SALE_STATUS_LABELS: Record<SaleStatus, string> = {
  PENDING: "Pendiente",
  PAID: "Pagada",
  CANCELED: "Cancelada",
};

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  CASH: "Efectivo",
  CARD: "Tarjeta",
  TRANSFER: "Transferencia",
};

export const SURCHARGE_TYPE_LABELS: Record<SurchargeType, string> = {
  PER_PRODUCT: "Por producto",
  PERCENT: "Porcentaje",
  FIXED: "Monto fijo",
};

export const SURCHARGE_TYPE_HINTS: Record<SurchargeType, string> = {
  PER_PRODUCT:
    "Se cobra este monto por cada producto de la venta. Ej.: $10 × 3 productos = $30.",
  PERCENT:
    "Se cobra este porcentaje sobre el subtotal de los productos. Ej.: 10% de $500 = $50.",
  FIXED:
    "Se cobra este monto una sola vez en la venta. Ej.: $30 en toda la venta.",
};
