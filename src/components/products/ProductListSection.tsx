import React from "react";
import SideSheet from "@/components/ui/SideSheet";
import ProductView from "./ProductView";
import DraftStatusBadge from "./DraftStatusBadge";
import { Button } from "@/components/ui/button";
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
    <div className="mt-6 mb-2 border rounded-sm p-2">
      {products.length ? (
        <>
          <div className="flex justify-between items-center">
            <h3>Productos ({products.length})</h3>
            <SideSheet
              title="Crear producto"
              content={(closeSheet) => (
                <ProductView
                  mode="create"
                  saleId={saleId}
                  isDraftMode={isDraftMode}
                  closeSheet={closeSheet}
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
                    ? "Reactiva la venta para agregar productos"
                    : "Agregar un nuevo producto"
                }
              >
                + Nuevo
              </Button>
            </SideSheet>
          </div>
          <div className="mt-2 space-y-2">
            {products.map((product) => (
              <SideSheet
                key={product.id}
                title={
                  isDraftMode ? "Editar producto" : "Detalles del producto"
                }
                content={(closeSheet) => (
                  <ProductView
                    mode={isDraftMode ? "edit" : "view"}
                    saleId={saleId}
                    product={product}
                    isDraftMode={isDraftMode}
                    closeSheet={closeSheet}
                  />
                )}
                closeOnInteractOutside={false}
                showCloseButton={false}
              >
                <div
                  className={`flex justify-between items-center bg-gray-50 border gap-2 rounded-sm p-2 cursor-pointer ${disabled ? "pointer-events-none opacity-50" : ""}`}
                >
                  <div className="flex-1 space-y-1">
                    <p className="text-sm line-clamp-1">{product.name}</p>
                    <div className="flex gap-2 items-center">
                      <p className="text-xs italic">
                        {formatDateOnly(product.saleDate)}
                      </p>
                      {showDraftStatus && (
                        <DraftStatusBadge productId={product.id} />
                      )}
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-semibold text-sm">
                      $ {getProductSubtotal(product)}
                    </p>
                    <p className="text-xs">&times;{product.quantity}</p>
                  </div>
                </div>
              </SideSheet>
            ))}
          </div>
        </>
      ) : (
        <div className="flex justify-between items-center">
          <span>No hay productos</span>
          <SideSheet
            title="Crear producto"
            content={(closeSheet) => (
              <ProductView
                mode="create"
                saleId={saleId}
                isDraftMode={isDraftMode}
                closeSheet={closeSheet}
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
                  ? "Reactiva la venta para agregar productos"
                  : "Agregar un nuevo producto"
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

export default ProductListSection;
