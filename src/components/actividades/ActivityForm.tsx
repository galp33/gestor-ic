"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const schema = z.object({
  name:         z.string().min(1, "Requerido"),
  description:  z.string().optional(),
  assignedToId: z.string().optional(),
  startDate:    z.string().optional(),
  dueDate:      z.string().optional(),
});

type FormData = z.infer<typeof schema>;

type User = { id: string; name: string };

type Props = {
  projectId: string;
  users: User[];
  onSuccess: () => void;
};

export function ActivityForm({ projectId, users, onSuccess }: Props) {
  const [error, setError] = useState<string | null>(null);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    setError(null);
    const res = await fetch(`/api/proyectos/${projectId}/actividades`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      setError("Error al guardar. Verificá los datos.");
      return;
    }
    onSuccess();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-1">
        <label className="text-sm font-medium text-[#0F172A]">Nombre *</label>
        <Input placeholder="Ej: Estudio de suelos" {...register("name")} />
        {errors.name && <p className="text-xs text-red-500">{errors.name.message}</p>}
      </div>

      <div className="space-y-1">
        <label className="text-sm font-medium text-[#0F172A]">Descripción</label>
        <Input placeholder="Descripción opcional" {...register("description")} />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <label className="text-sm font-medium text-[#0F172A]">Responsable</label>
          <select
            {...register("assignedToId")}
            className="w-full border border-[#E2E8F0] rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[#1E40AF] bg-white"
          >
            <option value="">Sin asignar</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>{u.name}</option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium text-[#0F172A]">Vencimiento</label>
          <Input type="date" {...register("dueDate")} />
        </div>
      </div>

      {error && <p className="text-sm text-red-500">{error}</p>}

      <div className="flex gap-3 pt-1">
        <Button type="submit" disabled={isSubmitting} className="bg-[#1E40AF] hover:bg-[#1e3a8a]">
          {isSubmitting ? "Guardando..." : "Crear actividad"}
        </Button>
      </div>
    </form>
  );
}
