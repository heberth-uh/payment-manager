"use client";

import React, { useEffect } from "react";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { useForm } from "react-hook-form";
import {
  CustomerFormData,
  CustomerFormSchema,
} from "@/lib/validations/customer.schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useCustomers } from "@/contexts/customer/CustomerContext";
import { ErrorState } from "@/components/ui/ErrorState";

interface CustomerFormProps {
  customerId?: string;
  isEditing?: boolean;
}

function CustomerForm({ customerId, isEditing = false }: CustomerFormProps) {
  const router = useRouter();
  const {
    customer,
    isFetching,
    getCustomer,
    createCustomer,
    updateCustomer,
    error,
  } = useCustomers();

  const form = useForm<CustomerFormData>({
    resolver: zodResolver(CustomerFormSchema),
    defaultValues: {
      name: "",
      lastname: "",
      phone: "",
      address: "",
    },
  });

  // Fetch customer data when in editing mode
  useEffect(() => {
    if (isEditing && customerId) {
      getCustomer(customerId);
    }
  }, [isEditing, customerId, getCustomer]);

  // Reset form with customer data when is fetched
  useEffect(() => {
    if (isEditing && customer?.id === customerId && !form.formState.isDirty) {
      form.reset({
        name: customer?.name || "",
        lastname: customer?.lastname || "",
        phone: customer?.phone || "",
        address: customer?.address || "",
      });
    }
  }, [isEditing, customer, customerId, form]);

  if (isEditing) {
    if (error)
      return (
        <ErrorState
          message={error}
          onRetry={() => getCustomer(customerId!, true)}
        />
      );
    if (isFetching || customer?.id !== customerId) return <p>Cargando...</p>;
  }

  const onSubmit = async (data: CustomerFormData) => {
    if (isEditing && customerId) {
      if (!form.formState.isDirty) {
        router.push(`/customers/${customerId}`);
        return;
      }
      const result = await updateCustomer(customerId, data);
      if (result.success) {
        toast.success("Cliente actualizado con éxito");
        router.push(`/customers/${customerId}`);
      } else {
        toast.error(result.error);
      }
    } else {
      const result = await createCustomer(data);
      if (result.success) {
        toast.success("Nuevo cliente agregado");
        form.reset();
        router.push(`/customers/${result.data?.id}`);
      } else {
        toast.error(result.error);
      }
    }
  };

  return (
    <div>
      <Form {...form}>
        <form
          className="grid gap-6 mt-6"
          onSubmit={form.handleSubmit(onSubmit)}
        >
          <div className="grid gap-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input
                      placeholder="Nombre*"
                      {...field}
                      disabled={isFetching || form.formState.isSubmitting}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <div className="grid gap-6">
            <FormField
              control={form.control}
              name="lastname"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input
                      placeholder="Apellido"
                      {...field}
                      disabled={isFetching || form.formState.isSubmitting}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <div className="grid gap-6">
            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input
                      placeholder="Teléfono"
                      {...field}
                      disabled={isFetching || form.formState.isSubmitting}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <div className="grid gap-6">
            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input
                      placeholder="Dirección"
                      {...field}
                      disabled={isFetching || form.formState.isSubmitting}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <div className="flex items-center justify-between gap-4">
            <Button
              type="button"
              onClick={() => router.back()}
              className="flex-1"
              variant="secondary"
              disabled={isFetching || form.formState.isSubmitting}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              className="flex-1"
              disabled={isFetching || form.formState.isSubmitting}
            >
              Guardar
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}

export default CustomerForm;
