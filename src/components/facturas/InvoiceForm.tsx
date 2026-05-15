"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const schema = z.object({
  invoiceNumber: z.string().min(1, "Requerido"),
  description:   z.string().optional(),
  amount:        z.string().min(1, "Requerido"),
  issueDate:     z.string().min(1, "Requerido"),
  dueDate:       z.string().min(1, "Requerido"),
});

type FormData = z.infer<typeof schema>;

type Props = {
  projectId: string;
  onSuccess: () => void;
};

export function InvoiceForm({ projectId, onSuccess }: Props) {
  const [error, setError] = useState<string | null>(null);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    setError(null);
    const res = await fetch(`/api/proyectos/${projectId}/facturas`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...data, amount: parseFloat(data.amount) }),
    });
    if (!res.ok) { setError("Error al guardar."); return; }
    onSuccess();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <label className="text-sm font-medium text-[#0F172A]">Número *</label>
          <Input placeholder="FAC-001" {...register("invoiceNumber")} />
          {errors.invoiceNumber && <p className="text-xs text-red-500">{errors.invoiceNumber.message}</p>}
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium text-[#0F172A]">Monto *</label>
          <Input type="number" step="0.01" placeholder="0.00" {...register("amount")} />
          {errors.amount && <p className="text-xs text-red-500">{errors.amount.message}</p>}
        </div>
      </div>

      <div className="space-y-1">
        <label className="text-sm font-medium text-[#0F172A]">Descripción</label>
        <Input placeholder="Descripción de la factura" {...register("description")} />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <label className="text-sm font-medium text-[#0F172A]">Fecha emisión *</label>
          <Input type="date" {...register("issueDate")} />
          {errors.issueDate && <p className="text-xs text-red-500">{errors.issueDate.message}</p>}
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium text-[#0F172A]">Fecha vencimiento *</label>
          <Input type="date" {...register("dueDate")} />
          {errors.dueDate && <p className="text-xs text-red-500">{errors.dueDate.message}</p>}
        </div>
      </div>

      {error && <p className="text-sm text-red-500">{error}</p>}

      <div className="flex gap-3 pt-1">
        <Button type="submit" disabled={isSubmitting} className="bg-[#1E40AF] hover:bg-[#1e3a8a]">
          {isSubmitting ? "Guardando..." : "Crear factura"}
        </Button>
      </div>
    </form>
  );
}
