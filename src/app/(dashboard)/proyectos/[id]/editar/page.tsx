import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { ProjectForm } from "@/components/proyectos/ProjectForm";

export default async function EditarProyectoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [project, clients, managers] = await Promise.all([
    db.project.findUnique({ where: { id } }),
    db.client.findMany({ orderBy: { name: "asc" } }),
    db.user.findMany({
      where: { role: { in: ["GERENTE_GENERAL", "GERENTE_PROYECTO"] } },
      orderBy: { name: "asc" },
    }),
  ]);

  if (!project) notFound();

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#0F172A]">Editar proyecto</h1>
        <p className="text-sm text-[#64748B] mt-0.5 font-mono">{project.code}</p>
      </div>
      <div className="bg-white rounded-lg border border-[#E2E8F0] p-6">
        <ProjectForm
          clients={clients}
          managers={managers}
          projectId={id}
          defaultValues={{
            code:          project.code,
            name:          project.name,
            description:   project.description ?? undefined,
            clientId:      project.clientId,
            status:        project.status,
            startDate:     project.startDate?.toISOString().split("T")[0],
            endDate:       project.endDate?.toISOString().split("T")[0],
            contractValue: project.contractValue?.toString(),
            managerId:     project.managerId ?? undefined,
          }}
        />
      </div>
    </div>
  );
}
