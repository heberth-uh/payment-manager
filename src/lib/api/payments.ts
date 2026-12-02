import { CreatePaymentInput } from "../validations/payment.schema";
import { SaleWithRelations } from "@/contexts/sale/sale.types";
import { extractErrorMessage } from "@/lib/utils/client-error";

export const paymentsApi = {
  // CREATE
  async create(data: CreatePaymentInput): Promise<SaleWithRelations> {
    const response = await fetch("/api/payments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      const message = await extractErrorMessage(
        response,
        "Error al registrar abono",
      );
      throw new Error(message);
    }
    const result = await response.json();
    return result.data;
  },

  // DELETE
  async delete(paymentId: string): Promise<SaleWithRelations> {
    const response = await fetch(`/api/payments/${paymentId}`, {
      method: "DELETE",
    });
    if (!response.ok) {
      const message = await extractErrorMessage(
        response,
        "Error al eliminar abono",
      );
      throw new Error(message);
    }
    const result = await response.json();
    return result.data;
  },
};
