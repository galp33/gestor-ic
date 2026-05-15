import { auth, currentUser } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { ProjectProgressCard } from "@/components/portal/ProjectProgressCard";
import { Building2 } from "lucide-react";

async function resolveClient(userId: string) {
  // Try direct clerkId link first
  let client = await db.client.findUnique({ where: { clerkId: userId } });
  if (client) return client;

  // Auto-link by contact email if not yet linked
  const clerkUser = await currentUser();
  const email = clerkUser?.emailAddresses[0]?.emailAddress;
  if (!email) return null;

  client = await db.client.findFirst({ where: { contactEmail: email } });
  if (client) {
    // Persist the link so future lookups are fast
    await db.client.update({ where: { id: client.id }, data: { clerkId: userId } });
  }
  return client;
}

export default async function PortalPage() {
  const { userId } = await auth();
  if (!userId) return null;

  const client = await resolveClient(userId);

  if (!client) {
    return (
      <div className="py-20 text-center">
        <Building2 className="w-12 h-12 text-[#E2E8F0] mx-auto mb-4" />
        <h2 className="text-lg font-semibold text-[#0F172A] mb-2">Cuenta no vinculada</h2>
        <p className="text-sm text-[#64748B] max-w-sm mx-auto">
          Tu cuenta aún no está asociada a ningún cliente. Contactá al equipo para que
          activen tu acceso.
        </p>
      </div>
    );
  }

  const projects = await db.project.findMany({
    where: { clientId: client.id, status: { not: "LEAD" } },
    include: { activities: { select: { progressPercent: true } } },
    orderBy: { updatedAt: "desc" },
  });

  const projectCards = projects.map((p) => ({
    id:         p.id,
    code:       p.code,
    name:       p.name,
    status:     p.status,
    activities: p.activities.length,
    progress:
      p.activities.length > 0
        ? Math.round(
            p.activities.reduce((s, a) => s + a.progressPercent, 0) / p.activities.length
          )
        : 0,
    updatedAt: p.updatedAt.toISOString(),
  }));

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[#0F172A]">Mis proyectos</h1>
        <p className="text-sm text-[#64748B] mt-0.5">
          {client.name} · {projects.length} proyecto{projects.length !== 1 ? "s" : ""}
        </p>
      </div>

      {projects.length === 0 ? (
        <div className="py-12 text-center text-sm text-[#64748B]">
          No hay proyectos activos por el momento.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {projectCards.map((p) => (
            <ProjectProgressCard key={p.id} {...p} />
          ))}
        </div>
      )}
    </div>
  );
}
