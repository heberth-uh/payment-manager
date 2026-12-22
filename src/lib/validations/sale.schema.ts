import { z } from "zod";
import {
  ProductDraftSchema,
  SaleProductUpdateSchema,
  SaleProductCreateSchema,
} from "./product.schema";
import { SurchargeType } from "@/generated/prisma/enums";

// API - Product Changes
export const ProductChangesSchema = z.object({
  create: z.array(SaleProductCreateSchema).default([]),
  update: z.array(SaleProductUpdateSchema).default([]),
  deleteIds: z.array(z.string()).default([]),
});

// API - Surcharge
const surchargeFields = {
  surchargeType: z.enum(SurchargeType).nullable(),
  surchargeValue: z
    .number()
    .positive("El recargo debe ser mayor a 0")
    .nullable(),
};

type SurchargeFields = {
  surchargeType?: SurchargeType | null;
  surchargeValue?: number | null;
};

/**
 * Validates that surcharge type and value come together and that a percent is at most 100.
 *
 * @param data - object with the optional surcharge type and value.
 * @param ctx - Zod refinement context used to report issue.
 */
function validateSurcharge(data: SurchargeFields, ctx: z.RefinementCtx) {
  const { surchargeType, surchargeValue } = data;

  // Both or neither (undefined = not sent, null = no surcharge)
  if ((surchargeType == null) !== (surchargeValue == null)) {
    ctx.addIssue({
      code: "custom",
      path: ["surchargeValue"],
      message: "El tipo y el valor del recargo van juntos",
    });
    return;
  }

  // A percent above 100 is a typo
  if (
    surchargeType === "PERCENT" &&
    surchargeValue != null &&
    surchargeValue > 100
  ) {
    ctx.addIssue({
      code: "custom",
      path: ["surchargeValue"],
      message: "El porcentaje no puede ser mayor a 100",
    });
  }
}

// UI - Form
export const SaleFormSchema = z
  .object({
    notes: z
      .string()
      .max(500, "Las notas no pueden exceder 500 caracteres")
      .trim()
      .optional(),
    surchargeType: z.enum([...Object.values(SurchargeType), "NONE"]),
    surchargeValue: z.number().nullable().optional(),
    customerId: z.string().min(1, "El cliente es requerido"),
    products: z.array(ProductDraftSchema).default([]),
  })
  .superRefine(({ surchargeType, surchargeValue }, ctx) => {
    if (surchargeType === "NONE") return;
    if (!surchargeValue || surchargeValue <= 0) {
      ctx.addIssue({
        code: "custom",
        path: ["surchargeValue"],
        message: "El recargo debe ser mayor a 0",
      });
    } else if (surchargeType === "PERCENT" && surchargeValue > 100) {
      ctx.addIssue({
        code: "custom",
        path: ["surchargeValue"],
        message: "El porcentaje no puede ser mayor a 100",
      });
    }
  });

// API - Create
export const CreateSaleSchema = z
  .object({
    customerId: z.string().min(1, "El cliente es requerido"),
    notes: z
      .string()
      .max(500, "Las notas no pueden exceder 500 caracteres")
      .trim()
      .optional(),
    ...surchargeFields,
    products: z.array(SaleProductCreateSchema).default([]),
  })
  .partial({ surchargeType: true, surchargeValue: true })
  .superRefine(validateSurcharge);

// API - Update
export const UpdateSaleSchema = z
  .object({
    customerId: z.string().min(1).optional(),
    notes: z.string().max(500).trim().optional(),
    ...surchargeFields,
    canceled: z.boolean().optional(), // true = cancel / false = reactivate
    products: ProductChangesSchema.optional(),
  })
  .partial({ surchargeType: true, surchargeValue: true })
  .superRefine(validateSurcharge);

// RHF useForm
export type SaleFormData = z.infer<typeof SaleFormSchema>;

// API - Create
export type CreateSaleInput = z.input<typeof CreateSaleSchema>;
export type CreateSaleData = z.output<typeof CreateSaleSchema>;

// API - Update
export type UpdateSaleInput = z.input<typeof UpdateSaleSchema>;
export type UpdateSaleData = z.output<typeof UpdateSaleSchema>;
