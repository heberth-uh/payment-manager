import { z } from "zod";

// Date-only field (YYYY-MM-DD) within the last 10 years.
export const dateOnlySchema = z.iso
  .date("La fecha es inválida")
  .refine((val) => {
    const year = Number(val.slice(0, 4));
    const currentYear = new Date().getFullYear();
    return year >= currentYear - 10 && year <= currentYear;
  }, `La fecha debe estar entre los últimos 10 años y el año actual`);
