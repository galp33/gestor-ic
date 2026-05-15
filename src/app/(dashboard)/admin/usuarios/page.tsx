import { auth } from "@clerk/nextjs/server";
import { getRole } from "@/lib/auth";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { checkPermission } from "@/lib/permissions";
import { UserRoleSelect } from "@/components/admin/UserRoleSelect";
import { Shield, Users } from "lucide-react";
import type { Role } from "@/types";

const ROLE_LABELS: Record<string, string> = {
  GERENTE_GENERAL:  "Gerente General",
  GERENTE_PROYECTO: "Gerente de Proyecto",
  COORDINACION:     "Coordinación",
  CONTABILIDAD:     "Contabilidad",
  ESPECIALISTA:     "Especialista",
  CLIENTE:          "Cliente",
};

const ROLE_COLORS: Record<string, string> = {
  GERENTE_GENERAL:  "bg-[#EFF6FF] text-[#1E40AF]",
  GERENTE_PROYECTO: "bg-[#F0FDF4] text-[#16A34A]",
  COORDINACION:     "bg-[#FFF7ED] text-[#C2410C]",
  CONTABILIDAD:     "bg-[#F5F3FF] text-[#7C3AED]",
  ESPECIALISTA:     "bg-[#F8FAFC] text-[#64748B]",
  CLIENTE:          "bg-[#FEF2F2] text-[#DC2626]",
};

export default async function UsuariosPage() {
  const { sessionClaims, userId: currentClerkId } = await auth();
  const role = await getRole();

  if (!role || !checkPermission(role, "usuarios", "manage")) notFound();

  const users = await db.user.findMany({ orderBy: [{ role: "asc" }, { name: "asc" }] });

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-[#EFF6FF] rounded-xl flex items-center justify-center shrink-0">
          <Shield className="w-5 h-5 text-[#1E40AF]" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Usuarios</h1>
          <p className="text-sm text-[#64748B] mt-0.5">{users.length} usuario{users.length !== 1 ? "s" : ""} registrados</p>
        </div>
      </div>

      {users.length === 0 ? (
        <div className="bg-white rounded-lg border border-[#E2E8F0] py-16 text-center">
          <Users className="w-10 h-10 text-[#E2E8F0] mx-auto mb-3" />
          <p className="text-sm text-[#64748B]">No hay usuarios sincronizados todavÃ­a.</p>
          <p className="text-xs text-[#94A3B8] mt-1 max-w-xs mx-auto">
            Los usuarios aparecen acÃ¡ automÃ¡ticamente cuando inician sesiÃ³n por primera vez
            (vÃ­a webhook de Clerk).
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-lg border border-[#E2E8F0] overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0]">
                <th className="text-left px-5 py-3 font-medium text-[#64748B]">Usuario</th>
                <th className="text-left px-5 py-3 font-medium text-[#64748B]">Email</th>
                <th className="text-left px-5 py-3 font-medium text-[#64748B]">Rol actual</th>
                <th className="text-left px-5 py-3 font-medium text-[#64748B]">Cambiar rol</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u, i) => (
                <tr
                  key={u.id}
                  className={`hover:bg-[#F8FAFC] transition-colors ${i < users.length - 1 ? "border-b border-[#E2E8F0]" : ""}`}
                >
                  <td className="px-5 py-3 font-medium text-[#0F172A]">{u.name}</td>
                  <td className="px-5 py-3 text-[#64748B]">{u.email}</td>
                  <td className="px-5 py-3">
                    <span className={`text-xs font-medium px-2 py-1 rounded-full ${ROLE_COLORS[u.role] ?? "bg-[#F8FAFC] text-[#64748B]"}`}>
                      {ROLE_LABELS[u.role] ?? u.role}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <UserRoleSelect
                      userId={u.id}
                      currentRole={u.role}
                      isSelf={u.clerkId === currentClerkId}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="text-xs text-[#94A3B8] mt-4">
        Cambiar el rol actualiza Clerk y la base de datos. El usuario debe cerrar sesiÃ³n y volver a entrar para que el cambio tome efecto.
      </p>
    </div>
  );
}
