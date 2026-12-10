import React from "react";
import ProductView from "@/components/products/ProductView";
import DraftStatusBadge from "@/components/products/DraftStatusBadge";
import ListSection from "@/components/ui/ListSection";
import { ProductOrDraft } from "./types";
import { formatDateOnly } from "@/lib/utils/date";
import { calculateProductTotals } from "@/lib/utils/productTotals";

interface ProductListSectionProps {
  products: ProductOrDraft[];
  saleId?: string;
  isDraftMode?: boolean;
  canAdd?: boolean;
  disabled?: boolean;
  showDraftStatus?: boolean;
}

function ProductListSection({
  products,
  saleId,
  isDraftMode = false,
  canAdd = true,
  disabled = false,
  showDraftStatus = false,
}: ProductListSectionProps) {
  const getProductSubtotal = (product: ProductOrDraft) => {
    const { storedTotals } = calculateProductTotals(
      product.unitPrice,
      product.purchasePrice,
      product.quantity,
    );
    return storedTotals.subtotal.toFixed(2);
  };

  return (
    <ListSection
      title="Productos"
      emptyListText="No hay productos"
      items={products}
      getKey={(product) => product.id}
      itemSheetTitle={isDraftMode ? "Editar producto" : "Detalles del producto"}
      renderItemRow={(product) => (
        <>
          <div className="flex-1 space-y-1">
            <p className="text-sm line-clamp-1">{product.name}</p>
            <div className="flex gap-2 items-center">
              <p className="text-xs italic">
                {formatDateOnly(product.saleDate)}
              </p>
              {showDraftStatus && <DraftStatusBadge productId={product.id} />}
            </div>
          </div>
          <div className="shrink-0 text-right">
            <p className="font-semibold text-sm">
              $ {getProductSubtotal(product)}
            </p>
            <p className="text-xs">&times;{product.quantity}</p>
          </div>
        </>
      )}
      renderItemSheetContent={(product, closeSheet) => (
        <ProductView
          mode={isDraftMode ? "edit" : "view"}
          saleId={saleId}
          product={product}
          isDraftMode={isDraftMode}
          closeSheet={closeSheet}
        />
      )}
      newItemSheetTitle="Agregar producto"
      renderNewItemSheetContent={(closeSheet) => (
        <ProductView
          mode="create"
          saleId={saleId}
          isDraftMode={isDraftMode}
          closeSheet={closeSheet}
        />
      )}
      canAdd={canAdd}
      newButtonHint={
        !canAdd
          ? "Reactiva la venta para agregar productos"
          : "Agregar un nuevo producto"
      }
      disabled={disabled}
    />
  );
}

export default ProductListSection;
