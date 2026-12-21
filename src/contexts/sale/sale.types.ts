import type { Prisma } from "@/generated/prisma/client";
import { ActionResult } from "@/lib/types";
import {
  CreateProductInput,
  UpdateProductInput,
} from "@/lib/validations/product.schema";
import {
  CreateSaleInput,
  UpdateSaleInput,
} from "@/lib/validations/sale.schema";
import { CreatePaymentInput } from "@/lib/validations/payment.schema";
import type { saleDetailInclude } from "@/lib/services/sale";

// Sale returned by detail endpoints (GET/PUT sale, products, payments)
export type SaleWithRelations = Prisma.SaleGetPayload<{
  include: typeof saleDetailInclude;
}>;

// Sale returned by the sales list (GET /api/sales)
export type SaleListItem = Prisma.SaleGetPayload<{
  include: { customer: true };
}>;

export interface SaleContextType {
  sales: SaleListItem[] | null;
  sale: SaleWithRelations | null;
  isFetching: boolean;
  isSubmitting: boolean;
  error: string | null;
  getSales: () => Promise<void>;
  getSale: (saleId: string, forceRefresh?: boolean) => Promise<void>;
  createSale: (
    data: CreateSaleInput,
  ) => Promise<ActionResult<SaleWithRelations>>;
  updateSale: (
    saleId: string,
    data: UpdateSaleInput,
  ) => Promise<ActionResult<SaleWithRelations>>;
  deleteSale: (saleId: string) => Promise<ActionResult>;
  addProduct: (
    data: CreateProductInput,
  ) => Promise<ActionResult<SaleWithRelations>>;
  updateProduct: (
    productId: string,
    data: UpdateProductInput,
  ) => Promise<ActionResult<SaleWithRelations>>;
  deleteProduct: (
    productId: string,
  ) => Promise<ActionResult<SaleWithRelations>>;
  addPayment: (
    data: CreatePaymentInput,
  ) => Promise<ActionResult<SaleWithRelations>>;
  deletePayment: (
    paymentId: string,
  ) => Promise<ActionResult<SaleWithRelations>>;
}
