import { db } from "@/lib/db";
import { ProjectForm } from "@/components/proyectos/ProjectForm";

export default async function NuevoProyectoPage() {
  const [clients, managers] = await Promise.all([
    db.client.findMany({ orderBy: { name: "asc" } }),
    db.user.findMany({
      where: { role: { in: ["GERENTE_GENERAL", "GERENTE_PROYECTO"] } },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#0F172A]">Nuevo proyecto</h1>
        <p className="text-sm text-[#64748B] mt-0.5">Completá los datos para registrar el proyecto</p>
      </div>
      <div className="bg-white rounded-lg border border-[#E2E8F0] p-6">
        <ProjectForm clients={clients} managers={managers} />
      </div>
    </div>
  );
}
