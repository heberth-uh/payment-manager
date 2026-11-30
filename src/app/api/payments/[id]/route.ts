import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "@/lib/get-session";
import { handleApiError, unauthorizedResponse } from "@/lib/utils/api-error";
import { saleDetailInclude, syncSaleState } from "@/lib/services/sale";

// Delete a payment
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const session = await getServerSession();

    if (!session?.user) {
      return unauthorizedResponse();
    }

    // Verify payment ownership
    const payment = await prisma.payment.findUnique({
      where: { id, userId: session.user.id },
      select: { saleId: true },
    });
    if (!payment) {
      return NextResponse.json(
        {
          message: "Abono no encontrado",
        },
        { status: 404 },
      );
    }

    // Delete payment and sync sale
    const result = await prisma.$transaction(async (tx) => {
      await tx.payment.delete({ where: { id, userId: session.user.id } });
      await syncSaleState(tx, payment.saleId);
      return tx.sale.findUniqueOrThrow({
        where: { id: payment.saleId },
        include: saleDetailInclude,
      });
    });

    return NextResponse.json({
      message: "Payment deleted successfully",
      data: result,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
