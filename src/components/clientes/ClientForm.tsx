"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const schema = z.object({
  name:         z.string().min(1, "Requerido"),
  ruc:          z.string().optional(),
  contactName:  z.string().min(1, "Requerido"),
  contactEmail: z.string().email("Email inválido"),
  contactPhone: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

type Props = {
  clientId?: string;
  defaultValues?: Partial<FormData>;
};

export function ClientForm({ clientId, defaultValues }: Props) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues,
  });

  const onSubmit = async (data: FormData) => {
    setError(null);
    const url    = clientId ? `/api/clientes/${clientId}` : "/api/clientes";
    const method = clientId ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      const msg = typeof body.error === "string" ? body.error : `Error ${res.status}`;
      setError(msg);
      return;
    }

    const client = await res.json();
    router.push(`/clientes/${client.id}`);
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 max-w-xl">
      <div className="space-y-1">
        <label className="text-sm font-medium text-[#0F172A]">Empresa / Nombre *</label>
        <Input placeholder="Constructora Ejemplo S.A." {...register("name")} />
        {errors.name && <p className="text-xs text-red-500">{errors.name.message}</p>}
      </div>

      <div className="space-y-1">
        <label className="text-sm font-medium text-[#0F172A]">RUC / NIT</label>
        <Input placeholder="20-12345678-9" {...register("ruc")} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1">
          <label className="text-sm font-medium text-[#0F172A]">Contacto *</label>
          <Input placeholder="Juan Pérez" {...register("contactName")} />
          {errors.contactName && <p className="text-xs text-red-500">{errors.contactName.message}</p>}
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium text-[#0F172A]">Teléfono</label>
          <Input placeholder="+54 9 11 1234-5678" {...register("contactPhone")} />
        </div>
      </div>

      <div className="space-y-1">
        <label className="text-sm font-medium text-[#0F172A]">Email de contacto *</label>
        <Input type="email" placeholder="contacto@empresa.com" {...register("contactEmail")} />
        {errors.contactEmail && <p className="text-xs text-red-500">{errors.contactEmail.message}</p>}
      </div>

      {error && <p className="text-sm text-red-500">{error}</p>}

      <div className="flex gap-3 pt-2">
        <Button type="submit" disabled={isSubmitting} className="bg-[#1E40AF] hover:bg-[#1e3a8a]">
          {isSubmitting ? "Guardando..." : clientId ? "Guardar cambios" : "Crear cliente"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>Cancelar</Button>
      </div>
    </form>
  );
}
