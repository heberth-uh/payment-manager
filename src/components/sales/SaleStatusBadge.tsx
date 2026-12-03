import React from "react";
import type { SaleStatus } from "@/generated/prisma/enums";
import { Badge } from "@/components/ui/badge";
import { SALE_STATUS_LABELS } from "@/lib/labels";

const STATUS_STYLES: Record<SaleStatus, string> = {
  PENDING: "bg-amber-100 text-amber-800",
  PAID: "bg-green-100 text-green-800",
  CANCELED: "bg-gray-200 text-gray-600",
};

function SaleStatusBadge({ status }: { status: SaleStatus }) {
  return (
    <Badge className={STATUS_STYLES[status]}>
      {SALE_STATUS_LABELS[status]}
    </Badge>
  );
}

export default SaleStatusBadge;
