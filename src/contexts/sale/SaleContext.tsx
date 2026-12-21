"use client";

import { createContext, useCallback, useContext, useState } from "react";
import { handleClientError } from "@/lib/utils/client-error";
import { salesApi } from "@/lib/api/sales";
import { SaleContextType, SaleListItem, SaleWithRelations } from "./sale.types";
import {
  CreateSaleInput,
  UpdateSaleInput,
} from "@/lib/validations/sale.schema";
import {
  CreateProductInput,
  UpdateProductInput,
} from "@/lib/validations/product.schema";
import { productsApi } from "@/lib/api/products";
import { ActionResult } from "@/lib/types";
import { CreatePaymentInput } from "@/lib/validations/payment.schema";
import { paymentsApi } from "@/lib/api/payments";

const SaleContext = createContext<SaleContextType | null>(null);

export function SaleProvider({ children }: { children: React.ReactNode }) {
  const [sales, setSales] = useState<SaleListItem[] | null>(null);
  const [sale, setSale] = useState<SaleWithRelations | null>(null);
  const [isFetching, setIsFetching] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Replace the current sale and its row in the list with fresh server data
  const applySale = useCallback((updated: SaleWithRelations) => {
    setSale(updated);
    setSales(
      (prev) => prev && prev.map((s) => (s.id === updated.id ? updated : s)),
    );
  }, []);

  // GET ALL
  const getSales = useCallback(async () => {
    setError(null);
    setIsFetching(true);

    try {
      const data = await salesApi.getAll();
      setSales(data);
    } catch (error) {
      setError(handleClientError(error));
    } finally {
      setIsFetching(false);
    }
  }, []);

  // GET BY ID
  const getSale = useCallback(
    async (saleId: string, forceRefresh?: boolean) => {
      if (!saleId) return;

      if (!forceRefresh && sale?.id === saleId) return;
      setError(null);
      setIsFetching(true);

      try {
        const data = await salesApi.getById(saleId);
        setSale(data);
      } catch (error) {
        setError(handleClientError(error));
      } finally {
        setIsFetching(false);
      }
    },
    [sale?.id],
  );

  // CREATE
  const createSale = useCallback(
    async (data: CreateSaleInput): Promise<ActionResult<SaleWithRelations>> => {
      setError(null);
      setIsSubmitting(true);

      try {
        const newSale = await salesApi.create(data);
        setSale(newSale);
        setSales((prev) => prev && [newSale, ...prev]);
        return { success: true, data: newSale };
      } catch (error) {
        return { success: false, error: handleClientError(error) };
      } finally {
        setIsSubmitting(false);
      }
    },
    [],
  );

  // UPDATE
  const updateSale = useCallback(
    async (
      saleId: string,
      data: UpdateSaleInput,
    ): Promise<ActionResult<SaleWithRelations>> => {
      setError(null);
      setIsSubmitting(true);

      try {
        const updatedSale = await salesApi.update(saleId, data);
        applySale(updatedSale);
        return { success: true, data: updatedSale };
      } catch (error) {
        return { success: false, error: handleClientError(error) };
      } finally {
        setIsSubmitting(false);
      }
    },
    [applySale],
  );

  // DELETE
  const deleteSale = useCallback(
    async (saleId: string): Promise<ActionResult> => {
      setError(null);
      setIsSubmitting(true);
      try {
        await salesApi.delete(saleId);
        setSales((prev) => prev && prev.filter((s) => s.id !== saleId));
        return { success: true };
      } catch (error) {
        return { success: false, error: handleClientError(error) };
      } finally {
        setIsSubmitting(false);
      }
    },
    [],
  );

  // -----------------------
  // PRODUCT MANAGEMENT
  // -----------------------

  // ADD A PRODUCT TO A SALE
  const addProduct = useCallback(
    async (
      data: CreateProductInput,
    ): Promise<ActionResult<SaleWithRelations>> => {
      setError(null);
      setIsSubmitting(true);
      try {
        const updatedSale = await productsApi.create(data);
        applySale(updatedSale);
        return { success: true, data: updatedSale };
      } catch (error) {
        return { success: false, error: handleClientError(error) };
      } finally {
        setIsSubmitting(false);
      }
    },
    [applySale],
  );

  // UPDATE A PRODUCT IN A SALE
  const updateProduct = useCallback(
    async (
      productId: string,
      data: UpdateProductInput,
    ): Promise<ActionResult<SaleWithRelations>> => {
      setError(null);
      setIsSubmitting(true);
      try {
        const updatedSale = await productsApi.update(productId, data);
        applySale(updatedSale);
        return { success: true, data: updatedSale };
      } catch (error) {
        return { success: false, error: handleClientError(error) };
      } finally {
        setIsSubmitting(false);
      }
    },
    [applySale],
  );

  // REMOVE A PRODUCT FROM A SALE
  const deleteProduct = useCallback(
    async (productId: string): Promise<ActionResult<SaleWithRelations>> => {
      setError(null);
      setIsSubmitting(true);
      try {
        const updatedSale = await productsApi.delete(productId);
        applySale(updatedSale);
        return { success: true, data: updatedSale };
      } catch (error) {
        return { success: false, error: handleClientError(error) };
      } finally {
        setIsSubmitting(false);
      }
    },
    [applySale],
  );

  // -----------------------
  // PAYMENT MANAGEMENT
  // -----------------------

  // ADD A PAYMENT TO A SALE
  const addPayment = useCallback(
    async (
      data: CreatePaymentInput,
    ): Promise<ActionResult<SaleWithRelations>> => {
      setError(null);
      setIsSubmitting(true);
      try {
        const updatedSale = await paymentsApi.create(data);
        applySale(updatedSale);
        return { success: true, data: updatedSale };
      } catch (error) {
        return { success: false, error: handleClientError(error) };
      } finally {
        setIsSubmitting(false);
      }
    },
    [applySale],
  );

  // REMOVE A PAYMENT TO A SALE
  const deletePayment = useCallback(
    async (paymentId: string): Promise<ActionResult<SaleWithRelations>> => {
      setError(null);
      setIsSubmitting(true);
      try {
        const updatedSale = await paymentsApi.delete(paymentId);
        applySale(updatedSale);
        return { success: true, data: updatedSale };
      } catch (error) {
        return { success: false, error: handleClientError(error) };
      } finally {
        setIsSubmitting(false);
      }
    },
    [applySale],
  );

  return (
    <SaleContext.Provider
      value={{
        sales,
        sale,
        isFetching,
        isSubmitting,
        error,
        getSales,
        getSale,
        createSale,
        updateSale,
        deleteSale,
        addProduct,
        updateProduct,
        deleteProduct,
        addPayment,
        deletePayment,
      }}
    >
      {children}
    </SaleContext.Provider>
  );
}

export const useSales = () => {
  const context = useContext(SaleContext);
  if (!context) {
    throw new Error("useSale must be used within a SaleProvider");
  }
  return context;
};
