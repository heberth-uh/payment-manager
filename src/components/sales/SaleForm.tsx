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
import CustomerCombobox from "@/components/customers/CustomerCombobox";
import { useSales } from "@/contexts/sale/SaleContext";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import ProductListSection from "@/components/products/ProductListSection";
import { useProductDraft } from "@/contexts/product/ProductDraftContext";
import { getDirtyFields } from "@/lib/utils/form";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { ErrorState } from "@/components/ui/ErrorState";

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
      notes: "",
      products: [],
    },
  });
  const { isDirty } = form.formState;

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

  const onsubmit = async (data: SaleFormData) => {
    if (isEditing && saleId) {
      // Edit
      const productChanges = getProductChanges();
      if (!isDirty && !productChanges.hasChanges) {
        router.push(`/sales/${saleId}`);
        return;
      }

      const changedData = getDirtyFields(form, data);
      const saleData = {
        ...changedData,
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
