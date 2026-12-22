"use client";

import React, { useEffect } from "react";
import { Label } from "@/components/ui/label";
import { useRouter } from "next/navigation";
import { useSales } from "@/contexts/sale/SaleContext";
import { Button } from "@/components/ui/button";
import { Pencil, Trash } from "lucide-react";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { toast } from "sonner";
import ProductListSection from "@/components/products/ProductListSection";
import PaymentAge from "@/components/sales/PaymentAge";
import { ErrorState } from "@/components/ui/ErrorState";
import { formatDateOnly } from "@/lib/utils/date";
import SaleStatusBadge from "./SaleStatusBadge";
import SaleSummary from "./SaleSummary";
import PaymentListSection from "../payments/PaymentListSection";
import { getSaleTotals, getSurchargeDetail } from "@/lib/utils/saleTotals";

function SaleDetails({ id: saleId }: { id: string }) {
  const router = useRouter();
  const {
    sale,
    isFetching,
    isSubmitting,
    error,
    getSale,
    updateSale,
    deleteSale,
  } = useSales();

  useEffect(() => {
    if (saleId) {
      getSale(saleId);
    }
  }, [saleId, getSale]);

  if (error) {
    return <ErrorState message={error} onRetry={() => getSale(saleId, true)} />;
  }

  if (isFetching || sale?.id !== saleId) {
    return <p>Cargando...</p>;
  }

  const totals = getSaleTotals(sale);
  const isCanceled = sale.status === "CANCELED";
  const isPaid = sale.status === "PAID";
  const canAddProducts = !isCanceled;
  const canAddPayments = !isCanceled && totals.totalBalance > 0;

  const handleDeleteSale = async (id: string) => {
    const result = await deleteSale(id);
    if (result.success) {
      toast.success("Se ha eliminado una venta");
      router.push("/sales");
    } else {
      toast.error(result.error);
    }
  };

  const handleToggleCanceled = async () => {
    const result = await updateSale(saleId, { canceled: !isCanceled });
    if (result.success) {
      const message = isCanceled ? "Venta reactivada" : "Venta cancelada";
      toast.success(message);
    } else {
      toast.error(result.error);
    }
  };

  const dialogDescription = (
    <span>
      También se eliminarán todos los <b>pagos</b> asociados.
      <br />
      <br />
      ¿Estás seguro de eliminar esta venta?
      <br />
      Esta acción no se puede deshacer.
    </span>
  );

  const cancelDescription = (
    <span>
      La venta dejará de contar como saldo pendiente y no se podrán agregar
      productos ni pagos. Puedes reactivarla después.
      {totals.paymentAmount > 0 && (
        <>
          <br />
          <br />
          Esta venta tiene <b>{totals.paymentAmount.toFixed(2)} en pagos</b>. Si
          devolviste el dinero, elimínalos.
        </>
      )}
    </span>
  );

  return (
    <>
      <div className="flex justify-between items-center">
        <div>
          <Label>Cliente</Label>
          <h1 className="font-semibold text-lg mb-2">
            {`${sale.customer.name ?? ""}${sale.customer.lastname ? " " + sale.customer.lastname : ""}`}
          </h1>
        </div>
        <div>
          <Label>Estado</Label>
          <SaleStatusBadge status={sale.status} />
        </div>
      </div>
      <SaleSummary
        totals={totals}
        surchargeDetail={getSurchargeDetail(sale, sale.products.length)}
      />
      <div className="grid grid-cols-2">
        <div className="mt-4 mb-2">
          <Label>Fecha de última venta</Label>
          <p>{formatDateOnly(sale.lastSaleDate)}</p>
        </div>
        <div className="mt-4 mb-2">
          <Label>Último pago</Label>
          {sale.status === "PENDING" ? (
            <PaymentAge sale={sale} showPrefix={false} />
          ) : (
            <p>{formatDateOnly(sale.lastPaymentDate)}</p>
          )}
        </div>
      </div>
      <ProductListSection
        products={sale.products}
        saleId={saleId}
        canAdd={canAddProducts}
        disabled={isFetching || isSubmitting}
      />
      <PaymentListSection
        payments={sale.payments}
        saleId={saleId}
        balance={totals.totalBalance}
        canAdd={canAddPayments}
        isPaid={isPaid}
        disabled={isFetching || isSubmitting}
      />
      <div>
        <Label>Notas</Label>
        <p className="italic text-gray-500">{sale.notes || "No hay notas"}</p>
      </div>
      {/* Actions */}
      <div className="my-6 flex justify-end items-center gap-2">
        <ConfirmDialog
          title={"Cancelar venta"}
          description={cancelDescription}
          confirmText="Cancelar venta"
          cancelText="Regresar"
          actionConfirm={handleToggleCanceled}
        >
          <Button
            type="button"
            variant="secondary"
            size="sm"
            title={isCanceled ? "Reactivar venta" : "Cancelar venta"}
            disabled={isSubmitting || isFetching}
            onClick={(e) => {
              if (isCanceled) {
                e.preventDefault();
                handleToggleCanceled();
              }
            }}
          >
            {isCanceled ? "Reactivar venta" : "Cancelar venta"}
          </Button>
        </ConfirmDialog>
        <ConfirmDialog
          title="Eliminar venta"
          isActionDanger
          description={dialogDescription}
          confirmText="Eliminar"
          actionConfirm={() => handleDeleteSale(saleId)}
        >
          <Button
            type="button"
            variant="secondary"
            size="sm"
            title="Eliminar"
            disabled={isSubmitting || isFetching}
          >
            <Trash />
          </Button>
        </ConfirmDialog>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => router.push(`/sales/edit/${saleId}`)}
          title="Editar"
          disabled={isSubmitting || isFetching}
        >
          <Pencil />
        </Button>
      </div>
    </>
  );
}

export default SaleDetails;
