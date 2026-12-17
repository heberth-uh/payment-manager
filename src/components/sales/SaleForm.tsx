"use client";

import React, { useEffect } from "react";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Resolver, useForm } from "react-hook-form";
import { SaleFormSchema, SaleFormData } from "@/lib/validations/sale.schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import CustomerCombobox from "@/components/customers/CustomerCombobox";
import { useSales } from "@/contexts/sale/SaleContext";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import ProductListSection from "@/components/products/ProductListSection";
import { useProductDraft } from "@/contexts/product/ProductDraftContext";
import { getDirtyFields, handleNumberInputChange } from "@/lib/utils/form";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { ErrorState } from "@/components/ui/ErrorState";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Info } from "lucide-react";
import { SURCHARGE_TYPE_HINTS, SURCHARGE_TYPE_LABELS } from "@/lib/labels";
import { getSurchargeAmount } from "@/lib/utils/saleTotals";
import { calculateProductTotals } from "@/lib/utils/productTotals";
import { PopoverDescription, PopoverTitle } from "@radix-ui/react-popover";
import { Label } from "../ui/label";

interface SaleFormProps {
  saleId?: string;
  isEditing?: boolean;
}

function SaleForm({ saleId, isEditing = false }: SaleFormProps) {
  const router = useRouter();
  const { drafts, loadDraftsFromProducts, getProductChanges } =
    useProductDraft();
  const { sale, isFetching, getSale, createSale, updateSale, error } =
    useSales();

  const form = useForm<SaleFormData>({
    resolver: zodResolver(SaleFormSchema) as Resolver<SaleFormData>,
    defaultValues: {
      customerId: "",
      surchargeType: "NONE",
      surchargeValue: undefined,
      notes: "",
      products: [],
    },
  });
  const { isDirty } = form.formState;
  const surchargeType = form.watch("surchargeType");

  // Fetch sale data when in editing mode
  useEffect(() => {
    if (isEditing && saleId) {
      getSale(saleId);
    }
  }, [isEditing, saleId, getSale]);

  // Reset form with sale data when is fetched
  useEffect(() => {
    if (isEditing && sale?.id === saleId && !isDirty) {
      form.reset({
        customerId: sale?.customerId || "",
        surchargeType: sale?.surchargeType ?? "NONE",
        surchargeValue: sale?.surchargeValue ?? undefined,
        notes: sale?.notes || "",
      });
      loadDraftsFromProducts(sale?.products || []);
    }
  }, [isEditing, sale, form, isDirty, saleId, loadDraftsFromProducts]);

  if (isEditing) {
    if (error)
      return (
        <ErrorState message={error} onRetry={() => getSale(saleId!, true)} />
      );
    if (isFetching || sale?.id !== saleId) return <p>Cargando...</p>;
  }

  // Form "NONE" means no surcharge: the API store it as null
  const toApiSurcharge = (data: SaleFormData) => {
    return data.surchargeType === "NONE"
      ? { surchargeType: null, surchargeValue: null }
      : {
          surchargeType: data.surchargeType,
          surchargeValue: data.surchargeValue,
        };
  };

  // Live totals from drafts and the current surcharge
  const productAmount = drafts.reduce(
    (sum, d) =>
      sum +
      calculateProductTotals(d.unitPrice, d.purchasePrice, d.quantity)
        .storedTotals.subtotal,
    0,
  );

  const surchargeAmount =
    surchargeType === "NONE"
      ? 0
      : getSurchargeAmount(
          {
            surchargeType,
            surchargeValue: form.watch("surchargeValue") ?? null,
          },
          productAmount,
          drafts.length,
        );

  const onsubmit = async (data: SaleFormData) => {
    if (isEditing && saleId) {
      // Edit
      const productChanges = getProductChanges();
      if (!isDirty && !productChanges.hasChanges) {
        router.push(`/sales/${saleId}`);
        return;
      }

      const { surchargeType, surchargeValue, ...changedData } = getDirtyFields(
        form,
        data,
      );
      const surchargeChanged =
        surchargeType !== undefined || surchargeValue !== undefined;
      const saleData = {
        ...changedData,
        ...(surchargeChanged && toApiSurcharge(data)),
        products: {
          create: productChanges.create,
          update: productChanges.update,
          deleteIds: productChanges.deleteIds,
        },
      };

      const result = await updateSale(saleId, saleData);
      if (result.success) {
        toast.success("Venta actualizada con éxito");
        router.push(`/sales/${saleId}`);
      } else {
        toast.error(result.error);
      }
    } else {
      // Create
      const saleData = {
        ...data,
        ...toApiSurcharge(data),
        products: getProductChanges().create,
      };
      const result = await createSale(saleData);
      if (result.success) {
        toast.success("Nueva venta creada");
        form.reset();
        router.push(`/sales/${result.data?.id}`);
      } else {
        toast.error(result.error);
      }
    }
  };

  return (
    <Form {...form}>
      <form className="grid gap-6 mt-6" onSubmit={form.handleSubmit(onsubmit)}>
        <div className="grid gap-6">
          <FormField
            control={form.control}
            name="customerId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Cliente*</FormLabel>
                <FormControl>
                  <CustomerCombobox
                    onChange={field.onChange}
                    value={field.value}
                    initialCustomer={isEditing ? sale?.customer : null}
                    disabled={isFetching || form.formState.isSubmitting}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <ProductListSection
          products={drafts}
          saleId={saleId}
          isDraftMode
          disabled={isFetching || form.formState.isSubmitting}
          canAdd={sale?.status !== "CANCELED"}
          showDraftStatus={isEditing}
        />
        <div className="grid gap-6">
          <div className="grid gap-2">
            {/* Label and info for both fields */}
            <div className="flex items-center gap-1">
              <Label>Recargo</Label>
              {surchargeType !== "NONE" && (
                <Popover>
                  <PopoverTrigger asChild>
                    <button
                      type="button"
                      aria-label="Cómo funciona el recargo"
                      className="text-muted-foreground"
                    >
                      <Info className="size-3.5" />
                    </button>
                  </PopoverTrigger>
                  <PopoverContent
                    align="start"
                    className="text-xs w-64 py-2 space-y-1"
                  >
                    <PopoverTitle className="font-semibold">
                      {SURCHARGE_TYPE_LABELS[surchargeType]}
                    </PopoverTitle>
                    <PopoverDescription>
                      {SURCHARGE_TYPE_HINTS[surchargeType]}
                    </PopoverDescription>
                  </PopoverContent>
                </Popover>
              )}
            </div>
            <div
              className={`grid gap-2 ${surchargeType !== "NONE" ? "grid-cols-2" : ""}`}
            >
              <FormField
                control={form.control}
                name="surchargeType"
                render={({ field }) => (
                  <FormItem>
                    <Select
                      value={field.value}
                      onValueChange={field.onChange}
                      disabled={isFetching || form.formState.isSubmitting}
                    >
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="NONE">Ninguno</SelectItem>
                        {Object.entries(SURCHARGE_TYPE_LABELS).map(
                          ([value, label]) => (
                            <SelectItem key={value} value={value}>
                              {label}
                            </SelectItem>
                          ),
                        )}
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
              {surchargeType !== "NONE" && (
                <FormField
                  control={form.control}
                  name="surchargeValue"
                  render={({ field }) => (
                    <FormItem>
                      <div className="relative">
                        {surchargeType !== "PERCENT" && (
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                            $
                          </span>
                        )}
                        <FormControl>
                          <Input
                            type="number"
                            step="0.01"
                            inputMode="decimal"
                            placeholder="0.00"
                            className={
                              surchargeType === "PERCENT" ? "pr-8" : "pl-7"
                            }
                            {...field}
                            value={field.value ?? ""}
                            onChange={handleNumberInputChange(field.onChange)}
                            disabled={isFetching || form.formState.isSubmitting}
                          />
                        </FormControl>
                        {surchargeType === "PERCENT" && (
                          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                            %
                          </span>
                        )}
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
            </div>
            {drafts.length > 0 && (
              <div className="text-sm space-y-1 border-t pt-2">
                {surchargeAmount > 0 && (
                  <div className="flex justify-between text-muted-foreground">
                    <span>Recargo</span>
                    <span>$ {surchargeAmount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between font-semibold">
                  <span>Total</span>
                  <span>$ {(productAmount + surchargeAmount).toFixed(2)}</span>
                </div>
              </div>
            )}
          </div>
          <FormField
            control={form.control}
            name="notes"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Comentarios</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Agregar una nota o comentario"
                    disabled={isFetching || form.formState.isSubmitting}
                    className="resize-none"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <div className="flex items-center justify-between gap-4">
          <ConfirmDialog
            title={
              isEditing
                ? "Cancelar edición de venta"
                : "Cancelar creación de venta"
            }
            description="Se descartarán los cambios realizados."
            actionConfirm={() => router.back()}
            confirmText="Sí, cancelar"
            cancelText={isEditing ? "Seguir editando" : "Seguir creando"}
          >
            <Button
              type="button"
              className="flex-1"
              variant="secondary"
              disabled={form.formState.isSubmitting}
              onClick={(e) => {
                const productChanges = getProductChanges();
                if (!isDirty && !productChanges.hasChanges) {
                  e.preventDefault();
                  router.back();
                }
              }}
            >
              Cancelar
            </Button>
          </ConfirmDialog>
          <Button
            type="submit"
            className="flex-1"
            disabled={form.formState.isSubmitting}
          >
            {form.formState.isSubmitting ? "Guardando" : "Guardar"}
          </Button>
        </div>
      </form>
    </Form>
  );
}

export default SaleForm;
