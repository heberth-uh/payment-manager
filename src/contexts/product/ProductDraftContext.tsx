"use client";

import { Product } from "@/generated/prisma/client";
import { stripUnchangedFields } from "@/lib/utils/draft";
import { productToDraft } from "@/lib/utils/productDraft";
import {
  ProductDraftData,
  ProductFormData,
} from "@/lib/validations/product.schema";
import { createContext, useCallback, useContext, useState } from "react";

interface ProductDraftContextType {
  drafts: ProductDraftData[];
  seededDrafts: Map<string, ProductDraftData>;
  draftUpdates: Map<string, Partial<ProductDraftData>>;
  addProductDraft: (data: ProductFormData) => void;
  updateProductDraft: (id: string, data: Partial<ProductDraftData>) => void;
  deleteProductDraft: (id: string) => void;
  loadDraftsFromProducts: (products: Product[]) => void;
  getProductChanges: () => {
    create: ProductFormData[];
    update: (Partial<ProductFormData> & { id: string })[];
    deleteIds: string[];
    hasChanges: boolean;
  };
  getDraftStatus: (id: string) => "new" | "edited" | null;
}

const ProductDraftContext = createContext<ProductDraftContextType | null>(null);

export function ProductDraftProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [drafts, setDrafts] = useState<ProductDraftData[]>([]);
  const [seededDrafts, setSeededDrafts] = useState<
    Map<string, ProductDraftData>
  >(new Map());
  const [draftUpdates, setDraftUpdates] = useState<
    Map<string, Partial<ProductDraftData>>
  >(new Map());

  // Seed drafts from products, used when editing a sale.
  const loadDraftsFromProducts = useCallback((products: Product[]) => {
    const seeded = products.map(productToDraft);
    setDrafts(seeded); // Populate drafts with products (to sync edited data with UI)
    setSeededDrafts(new Map(seeded.map((d) => [d.id, d]))); // Snapshot of the products before edition (baseline for diffs and delete detection)
    setDraftUpdates(new Map()); // Reset accumulated patches for edited seeded drafts
  }, []);

  // Build product changes for sale update
  const getProductChanges = () => {
    const draftIds = new Set(drafts.map((d) => d.id));

    const create = drafts
      .filter((d) => !seededDrafts.has(d.id))
      .map(({ id: _id, ...rest }) => rest);
    const update = [...draftUpdates]
      .filter(([id]) => seededDrafts.has(id))
      .map(([id, changes]) => ({
        id,
        ...changes,
      }));
    const deleteIds = [...seededDrafts.keys()].filter(
      (id) => !draftIds.has(id),
    );
    const hasChanges = create.length + update.length + deleteIds.length > 0;

    return { create, update, deleteIds, hasChanges };
  };

  // Pending change of a draft compared to the loaded sale.
  const getDraftStatus = (id: string): "new" | "edited" | null => {
    if (!seededDrafts.has(id)) return "new";
    if (draftUpdates.has(id)) return "edited";
    return null;
  };

  // CREATE DRAFT
  const addProductDraft = useCallback((data: ProductFormData) => {
    setDrafts((prevDrafts) => [
      { ...data, id: crypto.randomUUID() },
      ...prevDrafts,
    ]);
  }, []);

  // UPDATE DRAFT
  const updateProductDraft = useCallback(
    (id: string, data: Partial<ProductDraftData>) => {
      setDrafts((prevDrafts) =>
        prevDrafts.map((draft) =>
          draft.id === id ? { ...draft, ...data } : draft,
        ),
      );

      setDraftUpdates((prev) => {
        // New drafts are sent in `create`; only seeded products track patches
        const seeded = seededDrafts.get(id);
        if (!seeded) return prev;

        // Add the new changes to this product's pending patch
        const next = new Map(prev);
        const merged = {
          ...(next.get(id) ?? {}),
          ...data,
        };

        // Drop fields that are back to their original value
        const cleanedPatch = stripUnchangedFields(seeded, merged);

        // Nothing left to change: don't send it in `update`
        if (Object.keys(cleanedPatch).length === 0) {
          next.delete(id);
        } else {
          next.set(id, cleanedPatch);
        }

        return next;
      });
    },
    [seededDrafts],
  );

  // DELETE DRAFT
  const deleteProductDraft = useCallback((id: string) => {
    setDrafts((prevDrafts) => prevDrafts.filter((draft) => draft.id !== id));
    setDraftUpdates((prev) => {
      const next = new Map(prev);
      next.delete(id);
      return next;
    });
  }, []);

  return (
    <ProductDraftContext.Provider
      value={{
        drafts,
        seededDrafts,
        draftUpdates,
        addProductDraft,
        updateProductDraft,
        deleteProductDraft,
        loadDraftsFromProducts,
        getProductChanges,
        getDraftStatus,
      }}
    >
      {children}
    </ProductDraftContext.Provider>
  );
}

export function useProductDraft() {
  const context = useContext(ProductDraftContext);
  if (!context) {
    throw new Error("useProductDraft must be used within ProductDraftProvider");
  }
  return context;
}
