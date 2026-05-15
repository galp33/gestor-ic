import type { Role } from "@/generated/prisma/client";

type Resource = "proyectos" | "actividades" | "tareas" | "facturas" | "usuarios" | "alertas" | "clientes";
type Action = "view" | "create" | "edit" | "delete" | "manage";

const PERMISSIONS: Record<Resource, Partial<Record<Action, Role[]>>> = {
  proyectos: {
    view: ["GERENTE_GENERAL", "GERENTE_PROYECTO", "COORDINACION", "CONTABILIDAD", "ESPECIALISTA"],
    create: ["GERENTE_GENERAL", "GERENTE_PROYECTO"],
    edit: ["GERENTE_GENERAL", "GERENTE_PROYECTO"],
    delete: ["GERENTE_GENERAL"],
  },
  actividades: {
    view: ["GERENTE_GENERAL", "GERENTE_PROYECTO", "COORDINACION", "ESPECIALISTA"],
    create: ["GERENTE_GENERAL", "GERENTE_PROYECTO", "COORDINACION"],
    edit: ["GERENTE_GENERAL", "GERENTE_PROYECTO", "COORDINACION", "ESPECIALISTA"],
    delete: ["GERENTE_GENERAL", "GERENTE_PROYECTO"],
  },
  tareas: {
    view: ["GERENTE_GENERAL", "GERENTE_PROYECTO", "COORDINACION", "ESPECIALISTA"],
    create: ["GERENTE_GENERAL", "GERENTE_PROYECTO", "COORDINACION"],
    edit: ["GERENTE_GENERAL", "GERENTE_PROYECTO", "COORDINACION", "ESPECIALISTA"],
    delete: ["GERENTE_GENERAL", "GERENTE_PROYECTO", "COORDINACION"],
  },
  facturas: {
    view: ["GERENTE_GENERAL", "GERENTE_PROYECTO", "CONTABILIDAD"],
    create: ["GERENTE_GENERAL", "CONTABILIDAD"],
    edit: ["GERENTE_GENERAL", "CONTABILIDAD"],
    delete: ["GERENTE_GENERAL"],
  },
  usuarios: {
    manage: ["GERENTE_GENERAL"],
  },
  alertas: {
    view: ["GERENTE_GENERAL", "GERENTE_PROYECTO", "COORDINACION", "CONTABILIDAD", "ESPECIALISTA"],
    edit: ["GERENTE_GENERAL", "GERENTE_PROYECTO", "COORDINACION", "CONTABILIDAD", "ESPECIALISTA"],
  },
  clientes: {
    view: ["GERENTE_GENERAL", "GERENTE_PROYECTO", "COORDINACION"],
    create: ["GERENTE_GENERAL", "GERENTE_PROYECTO"],
    edit: ["GERENTE_GENERAL", "GERENTE_PROYECTO"],
    delete: ["GERENTE_GENERAL"],
  },
};

export function checkPermission(role: Role, resource: Resource, action: Action): boolean {
  if (role === "GERENTE_GENERAL") return true;
  const allowed = PERMISSIONS[resource]?.[action] ?? [];
  return allowed.includes(role);
}
