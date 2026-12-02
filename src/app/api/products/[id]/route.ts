import { getServerSession } from "@/lib/get-session";
import { prisma } from "@/lib/prisma";
import { saleDetailInclude, syncSaleState } from "@/lib/services/sale";
import { handleApiError, unauthorizedResponse } from "@/lib/utils/api-error";
import { calculateProductTotals } from "@/lib/utils/productTotals";
import { UpdateProductSchema } from "@/lib/validations/product.schema";
import { NextRequest, NextResponse } from "next/server";

// Get a product
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const session = await getServerSession();

    if (!session?.user) {
      return unauthorizedResponse();
    }

    const product = await prisma.product.findUnique({
      where: { id, userId: session.user.id },
    });

    if (!product) {
      return NextResponse.json(
        { message: "Producto no encontrado" },
        { status: 404 },
      );
    }

    return NextResponse.json(
      { message: "Product retrieved successfully", data: product },
      { status: 200 },
    );
  } catch (error) {
    return handleApiError(error);
  }
}

// Edit a product
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const session = await getServerSession();

    if (!session?.user) {
      return unauthorizedResponse();
    }

    // Validate the request body
    const data = UpdateProductSchema.parse(body);

    // Get and validate existing product
    const existing = await prisma.product.findUnique({
      where: { id, userId: session.user.id },
      select: {
        saleId: true,
        unitPrice: true,
        purchasePrice: true,
        quantity: true,
      },
    });
    if (!existing) {
      return NextResponse.json(
        { message: "Producto no encontrado" },
        { status: 404 },
      );
    }

    // Update calculated fields
    const unitPrice = data.unitPrice ?? existing.unitPrice;
    const purchasePrice = data.purchasePrice ?? existing.purchasePrice;
    const quantity = data.quantity ?? existing.quantity;

    // Build calculated fields object
    const { storedTotals } = calculateProductTotals(
      unitPrice,
      purchasePrice,
      quantity,
    );

    // Build update data object
    const updateData = {
      ...data,
      ...storedTotals,
    };

    // Update product and sync sale state
    const result = await prisma.$transaction(async (tx) => {
      await tx.product.update({
        where: { id, userId: session.user.id },
        data: updateData,
      });
      await syncSaleState(tx, existing.saleId);
      return tx.sale.findUniqueOrThrow({
        where: { id: existing.saleId },
        include: saleDetailInclude,
      });
    });

    return NextResponse.json({
      message: "Product updated successfully",
      data: result,
    });
  } catch (error) {
    return handleApiError(error);
  }
}

// Delete a product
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

    // Verify product ownership
    const product = await prisma.product.findUnique({
      where: { id, userId: session.user.id },
      select: { saleId: true },
    });
    if (!product) {
      return NextResponse.json(
        { message: "Producto no encontrado" },
        { status: 404 },
      );
    }

    // Delete product and sync sale state
    const result = await prisma.$transaction(async (tx) => {
      await tx.product.delete({
        where: { id, userId: session.user.id },
      });
      await syncSaleState(tx, product.saleId);
      return tx.sale.findUniqueOrThrow({
        where: { id: product.saleId },
        include: saleDetailInclude,
      });
    });
    return NextResponse.json({
      message: "Product deleted successfully",
      data: result,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
