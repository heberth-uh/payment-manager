"use client";

import React, { useEffect, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { PageContainer } from "@/components/layout/PageContainer";
import SaleStatusBadge from "@/components/sales/SaleStatusBadge";
import PaymentAge from "@/components/sales/PaymentAge";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/ui/ErrorState";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useSales } from "@/contexts/sale/SaleContext";
import { formatDateOnly } from "@/lib/utils/date";
import { sortByPaymentUrgency } from "@/lib/utils/paymentAge";
import { RefreshCw, ArrowDownWideNarrow } from "lucide-react";

function SalesPage() {
  const { sales, isFetching, error, getSales } = useSales();
  const searchParams = useSearchParams();
  const router = useRouter();
  const sort = searchParams.get("sort") === "urgent" ? "urgent" : "recent";

  const visibleSales = useMemo(
    () => sales && (sort === "urgent" ? sortByPaymentUrgency(sales) : sales),
    [sales, sort],
  );

  useEffect(() => {
    getSales();
  }, [getSales]);

  if (error) {
    return (
      <PageContainer>
        <ErrorState message={error} onRetry={() => getSales()} />
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl">Ventas</h1>
        <div className="flex items-center gap-2">
          <Select
            value={sort}
            onValueChange={(value) =>
              router.replace(
                value === "urgent" ? "/sales?sort=urgent" : "/sales",
              )
            }
          >
            <SelectTrigger className="w-fit" aria-label="Ordenar ventas">
              <ArrowDownWideNarrow />
              <SelectValue />
            </SelectTrigger>
            <SelectContent position="popper">
              <SelectItem value="recent">Recientes</SelectItem>
              <SelectItem value="urgent">Días sin pagar</SelectItem>
            </SelectContent>
          </Select>
          <Button
            onClick={() => getSales()}
            variant="secondary"
            disabled={isFetching}
          >
            <RefreshCw className={`size-4 ${isFetching && "animate-spin"}`} />
          </Button>
          <Button asChild>
            <Link href="/sales/new">Nuevo</Link>
          </Button>
        </div>
      </div>

      {visibleSales === null ? (
        <p>Cargando...</p>
      ) : visibleSales.length === 0 ? (
        <div className="text-center p-12">
          <p className="text-gray-500">Aún no tienes ventas</p>
          <Button asChild className="mt-4">
            <Link href="/sales/new">Crear primera venta</Link>
          </Button>
        </div>
      ) : (
        <ul className="flex flex-col gap-2 mt-4">
          {visibleSales.map((sale) => (
            <li key={sale.id} className="border px-4 py-2">
              <Link
                href={`/sales/${sale.id}`}
                className="flex justify-between items-center"
              >
                <div className="flex flex-col">
                  <p className="text-sm">
                    {sale?.customer.name}
                    {sale?.customer.lastname && ` ${sale?.customer.lastname}`}
                  </p>
                  <PaymentAge sale={sale} />
                </div>
                <p className="text-xs italic">
                  {formatDateOnly(sale.lastSaleDate)}
                </p>
                <SaleStatusBadge status={sale.status} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </PageContainer>
  );
}

export default SalesPage;
