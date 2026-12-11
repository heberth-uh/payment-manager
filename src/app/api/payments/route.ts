import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { CreatePaymentSchema } from "@/lib/validations/payment.schema";
import { getServerSession } from "@/lib/get-session";
import { handleApiError, unauthorizedResponse } from "@/lib/utils/api-error";
import { getSaleTotals } from "@/lib/utils/saleTotals";
import { saleDetailInclude, syncSaleState } from "@/lib/services/sale";

// Create a payment
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const session = await getServerSession();
    if (!session?.user) {
      return unauthorizedResponse();
    }

    // Validate the request body
    const data = CreatePaymentSchema.parse(body);

    // Verify sale ownership
    const sale = await prisma.sale.findUnique({
      where: { id: data.saleId, userId: session.user.id },
      select: {
        status: true,
        surchargeType: true,
        surchargeValue: true,
        products: { select: { subtotal: true, profit: true } },
        payments: { select: { amount: true } },
      },
    });
    if (!sale) {
      return NextResponse.json(
        { message: "Venta no encontrada" },
        { status: 404 },
      );
    }

    // Business rules: no payments on canceled sales, never above the balance
    if (sale.status === "CANCELED") {
      return NextResponse.json(
        { message: "No se pueden agregar pagos a una venta cancelada" },
        { status: 409 },
      );
    }
    const { totalBalance } = getSaleTotals(sale);
    if (data.amount > totalBalance) {
      return NextResponse.json(
        {
          message: `El pago no puede superar el saldo pendiente ($${totalBalance.toFixed(2)})`,
        },
        { status: 400 },
      );
    }

    // Create payment and sync sale state
    const result = await prisma.$transaction(async (tx) => {
      await tx.payment.create({
        data: { ...data, userId: session.user.id },
      });
      await syncSaleState(tx, data.saleId);
      return tx.sale.findUniqueOrThrow({
        where: { id: data.saleId },
        include: saleDetailInclude,
      });
    });

    return NextResponse.json(
      { message: "Payment created successfully", data: result },
      { status: 201 },
    );
  } catch (error) {
    return handleApiError(error);
  }
}
