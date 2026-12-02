import { Product } from "@/generated/prisma/client";
import { ProductDraftData } from "../validations/product.schema";
import { extractDateOnly } from "./date";

// Convert a Product to a ProductDraftData
export function productToDraft(product: Product): ProductDraftData {
  return {
    id: product.id,
    name: product.name,
    saleDate: extractDateOnly(product.saleDate),
    purchasePrice: product.purchasePrice,
    unitPrice: product.unitPrice,
    quantity: product.quantity,
    url: product.url ?? undefined,
    note: product.note ?? undefined,
  };
}
