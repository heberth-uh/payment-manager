"use client";

import React, { useEffect } from "react";
import { useForm, Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../ui/form";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { Button } from "../ui/button";
import {
  ProductFormData,
  ProductFormSchema,
  CreateProductInput,
} from "@/lib/validations/product.schema";
import { extractDateOnly, getTodayLocalISODate } from "@/lib/utils/date";
import { useSales } from "@/contexts/sale/SaleContext";
import { toast } from "sonner";
import { ProductOrDraft } from "./types";
import { useProductDraft } from "@/contexts/product/ProductDraftContext";
import { getDirtyFields, handleNumberInputChange } from "@/lib/utils/form";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { calculateProductTotals } from "@/lib/utils/productTotals";
import { useSheetBusy, useSheetDirty } from "@/components/ui/SideSheet";

interface ProductFormProps {
  saleId?: string;
  isEditing?: boolean;
  product?: ProductOrDraft;
  isDraftMode?: boolean;
  onClose?: () => void;
  onCancel?: () => void;
}

function ProductForm({
  saleId,
  isEditing,
  product,
  isDraftMode = false,
  onClose,
  onCancel,
}: ProductFormProps) {
  const { addProduct, updateProduct } = useSales();
  const { addProductDraft, updateProductDraft, deleteProductDraft } =
    useProductDraft();

  const form = useForm<ProductFormData>({
    resolver: zodResolver(ProductFormSchema) as Resolver<ProductFormData>,
    defaultValues: {
      name: "",
      url: "",
      note: "",
      saleDate: getTodayLocalISODate(),
      purchasePrice: undefined,
      unitPrice: undefined,
      quantity: 1,
    },
  });
  const { isDirty } = form.formState;
  useSheetDirty(isDirty);
  useSheetBusy(form.formState.isSubmitting);

  // Calculate profit and subtotal for real-time display
  const unitPrice = form.watch("unitPrice") || 0;
  const purchasePrice = form.watch("purchasePrice") || 0;
  const quantity = form.watch("quantity") || 1;

  const totals = calculateProductTotals(unitPrice, purchasePrice, quantity);
  const { subtotal, profit } = totals.storedTotals;
  const { profitPerUnit } = totals.computedMetrics;

  // Reset form with product data
  useEffect(() => {
    if (isEditing) {
      if (!product) {
        toast.error("Ocurrió un error al cargar el producto que desea editar");
        onClose?.();
        return;
      }
      if (!isDirty) {
        form.reset({
          name: product.name || "",
          url: product.url || "",
          note: product.note || "",
          saleDate: extractDateOnly(product.saleDate || new Date()),
          purchasePrice: product.purchasePrice,
          unitPrice: product.unitPrice,
          quantity: product.quantity || 1,
        });
      }
    }
  }, [isEditing, product, form, isDirty, onClose]);

  // Handle form submission for both create and edit modes, as well as draft vs regular products
  const handleSave = form.handleSubmit(async (data) => {
    // In edit mode
    if (isEditing && product) {
      if (!isDirty) {
        onClose?.();
        return;
      }
      const changedData = getDirtyFields(form, data);
      // Editing draft product
      if (isDraftMode) {
        updateProductDraft(product.id, changedData);
      } else {
        // Editing product
        const result = await updateProduct(product.id, changedData);
        if (result.success) {
          toast.success("Producto actualizado con éxito");
        } else {
          toast.error(result.error);
          return;
        }
      }
      // In create mode
    } else {
      if (isDraftMode) {
        // Createting new draft product
        addProductDraft(data);
      } else {
        // Creating new product
        if (!saleId) {
          toast.error("No se pudo agregar el producto. Venta no encontrada.");
          return;
        }
        const productData: CreateProductInput = { ...data, saleId };
        const result = await addProduct(productData);
        if (result.success) {
          toast.success("Se agregó un producto a la venta");
        } else {
          toast.error(result.error);
          return;
        }
      }
    }
    form.reset();
    onClose?.();
  });

  const handleOnCancel = () => {
    if (!isEditing) {
      form.reset();
    }
    onCancel?.();
  };

  const handleRemoveDraft = () => {
    if (!product) return;
    deleteProductDraft(product.id);
    onCancel?.();
  };

  // Enter key submits from any input (skips textarea + IME composition).
  // stopPropagation prevents the keydown from reaching the outer SaleForm.
  const handleKeyDown = (e: React.KeyboardEvent<HTMLFormElement>) => {
    if (e.key !== "Enter") return;
    if ((e.target as HTMLElement).tagName === "TEXTAREA") return;
    if (e.nativeEvent.isComposing) return;
    e.preventDefault();
    e.stopPropagation();
    handleSave();
  };

  return (
    <Form {...form}>
      <form
        className="flex flex-col flex-1 min-h-0"
        noValidate
        onKeyDown={handleKeyDown}
      >
        <div className="flex flex-col gap-4 flex-1 min-h-0 overflow-auto px-4 pb-6">
          {isDraftMode && isEditing && product && (
            <div className="flex justify-end">
              <ConfirmDialog
                title="Quitar producto"
                description="Se quitará de la venta al guardar los cambios."
                confirmText="Quitar"
                actionConfirm={handleRemoveDraft}
              >
                <Button type="button" variant="secondary" size="sm">
                  Quitar
                </Button>
              </ConfirmDialog>
            </div>
          )}
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nombre</FormLabel>
                <FormControl>
                  <Input
                    placeholder="Nombre del producto*"
                    {...field}
                    autoFocus={!isEditing}
                    disabled={form.formState.isSubmitting}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="grid grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="unitPrice"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Precio de venta</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      {...field}
                      value={field.value ?? ""}
                      disabled={form.formState.isSubmitting}
                      onChange={handleNumberInputChange(field.onChange)}
                      onBlur={() => {
                        field.onBlur();
                        // Prefill purchase price so the user only adjusts it
                        if (field.value && !form.getValues("purchasePrice")) {
                          form.setValue("purchasePrice", field.value, {
                            shouldValidate: true,
                          });
                        }
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="purchasePrice"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Precio de compra</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      {...field}
                      value={field.value ?? ""}
                      disabled={form.formState.isSubmitting}
                      onChange={handleNumberInputChange(field.onChange)}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-2 bg-gray-100 p-2 rounded-sm">
            <p
              className={`text-sm font-medium ${quantity < 2 ? "hidden" : ""}`}
            >
              Ganancia unitaria
            </p>
            <p
              className={`text-sm font-bold ${
                profitPerUnit < 0 ? "text-destructive" : "text-primary"
              } ${quantity < 2 ? "hidden" : ""}`}
            >
              ${profitPerUnit.toFixed(2)}
            </p>
            <p className="text-sm font-medium">Ganancia total</p>
            <p
              className={`text-sm font-bold ${
                profit < 0 ? "text-destructive" : "text-primary"
              }`}
            >
              ${profit.toFixed(2)}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="quantity"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Cantidad*</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      {...field}
                      value={field.value ?? ""}
                      disabled={form.formState.isSubmitting}
                      onChange={handleNumberInputChange(field.onChange)}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="saleDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Fecha de venta</FormLabel>
                  <FormControl>
                    <Input
                      type="date"
                      {...field}
                      disabled={form.formState.isSubmitting}
                      min={`${new Date().getFullYear() - 10}-01-01`}
                      max={`${new Date().getFullYear()}-12-31`}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <div className="grid grid-cols-2 gap-6 bg-gray-100 p-2 rounded-sm">
            <p className="text-sm font-medium">Subtotal</p>
            <p className="text-sm font-bold">${subtotal.toFixed(2)}</p>
          </div>
          <FormField
            control={form.control}
            name="url"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Enlace externo</FormLabel>
                <FormControl>
                  <Input
                    placeholder="Link de Shein/Amazon"
                    {...field}
                    disabled={form.formState.isSubmitting}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="note"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Comentarios</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Comentarios adicionales del producto"
                    {...field}
                    disabled={form.formState.isSubmitting}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <div className="flex justify-center items-center gap-4 border-t-2 py-4 shrink-0 px-4">
          <ConfirmDialog
            title={
              isEditing
                ? "Cancelar edición de producto"
                : "Cancelar creación de producto"
            }
            description={
              isEditing ? "Se descartarán los cambios realizados." : undefined
            }
            actionConfirm={handleOnCancel}
            confirmText="Sí, cancelar"
            cancelText={isEditing ? "Seguir editando" : "Seguir creando"}
          >
            <Button
              type="button"
              variant="secondary"
              className="grow"
              disabled={form.formState.isSubmitting}
              onClick={(e) => {
                if (!isDirty) {
                  e.preventDefault();
                  handleOnCancel();
                }
              }}
            >
              Cancelar
            </Button>
          </ConfirmDialog>
          <Button
            type="button"
            className="grow"
            onClick={handleSave}
            disabled={form.formState.isSubmitting}
          >
            {isDraftMode
              ? isEditing
                ? "Aplicar"
                : "Agregar"
              : form.formState.isSubmitting
                ? "Guardando"
                : "Guardar"}
          </Button>
        </div>
      </form>
    </Form>
  );
}

export default ProductForm;
