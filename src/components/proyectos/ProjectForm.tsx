"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const schema = z.object({
  code:          z.string().min(1, "Requerido"),
  name:          z.string().min(1, "Requerido"),
  description:   z.string().optional(),
  clientId:      z.string().min(1, "Requerido"),
  status:        z.enum(["LEAD","PROPOSAL","NEGOTIATION","CONTRACT_REVIEW","KICKOFF","EXECUTION","DELIVERY","CLOSED","LOST"]),
  startDate:     z.string().optional(),
  endDate:       z.string().optional(),
  contractValue: z.string().optional(),
  managerId:     z.string().optional(),
});

type FormData = z.infer<typeof schema>;

type Client = { id: string; name: string };
type User   = { id: string; name: string };

type Props = {
  clients:  Client[];
  managers: User[];
  defaultValues?: Partial<FormData>;
  projectId?: string;
};

export function ProjectForm({ clients, managers, defaultValues, projectId }: Props) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  const { register, handleSubmit, setValue, watch, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      status: "LEAD",
      ...defaultValues,
    },
  });

  const onSubmit = async (data: FormData) => {
    setError(null);
    const url    = projectId ? `/api/proyectos/${projectId}` : "/api/proyectos";
    const method = projectId ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      const err = await res.json();
      setError(err.error?.formErrors?.[0] ?? "Error al guardar");
      return;
    }

    const project = await res.json();
    router.push(`/proyectos/${project.id}`);
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 max-w-2xl">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1">
          <label className="text-sm font-medium text-[#0F172A]">Código *</label>
          <Input placeholder="PRY-2024-001" {...register("code")} />
          {errors.code && <p className="text-xs text-red-500">{errors.code.message}</p>}
        </div>
        <div className="space-y-1 col-span-2 sm:col-span-1">
          <label className="text-sm font-medium text-[#0F172A]">Nombre *</label>
          <Input placeholder="Nombre del proyecto" {...register("name")} />
          {errors.name && <p className="text-xs text-red-500">{errors.name.message}</p>}
        </div>
      </div>

      <div className="space-y-1">
        <label className="text-sm font-medium text-[#0F172A]">Descripción</label>
        <textarea
          className="w-full rounded-md border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#1E40AF] min-h-[80px] resize-none"
          placeholder="Descripción del proyecto..."
          {...register("description")}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1">
          <label className="text-sm font-medium text-[#0F172A]">Cliente *</label>
          <Select onValueChange={(v) => v && setValue("clientId", v)} defaultValue={defaultValues?.clientId}>
            <SelectTrigger><SelectValue placeholder="Seleccionar cliente" /></SelectTrigger>
            <SelectContent>
              {clients.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
            </SelectContent>
          </Select>
          {errors.clientId && <p className="text-xs text-red-500">{errors.clientId.message}</p>}
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium text-[#0F172A]">Estado</label>
          <Select onValueChange={(v) => setValue("status", v as FormData["status"])} defaultValue={defaultValues?.status ?? "LEAD"}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {(["LEAD","PROPOSAL","NEGOTIATION","CONTRACT_REVIEW","KICKOFF","EXECUTION","DELIVERY","CLOSED","LOST"] as const).map((s) => (
                <SelectItem key={s} value={s}>{s}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1">
          <label className="text-sm font-medium text-[#0F172A]">Fecha inicio</label>
          <Input type="date" {...register("startDate")} />
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium text-[#0F172A]">Fecha cierre planificada</label>
          <Input type="date" {...register("endDate")} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1">
          <label className="text-sm font-medium text-[#0F172A]">Valor del contrato</label>
          <Input type="number" step="0.01" placeholder="0.00" {...register("contractValue")} />
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium text-[#0F172A]">Gerente de proyecto</label>
          <Select onValueChange={(v) => setValue("managerId", v ?? undefined)} defaultValue={defaultValues?.managerId}>
            <SelectTrigger><SelectValue placeholder="Seleccionar gerente" /></SelectTrigger>
            <SelectContent>
              {managers.map((m) => <SelectItem key={m.id} value={m.id}>{m.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>

      {error && <p className="text-sm text-red-500">{error}</p>}

      <div className="flex gap-3 pt-2">
        <Button type="submit" disabled={isSubmitting} className="bg-[#1E40AF] hover:bg-[#1e3a8a]">
          {isSubmitting ? "Guardando..." : projectId ? "Guardar cambios" : "Crear proyecto"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>Cancelar</Button>
      </div>
    </form>
  );
}
