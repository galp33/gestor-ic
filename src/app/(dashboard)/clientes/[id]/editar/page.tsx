import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { ClientForm } from "@/components/clientes/ClientForm";

export default async function EditarClientePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const client = await db.client.findUnique({ where: { id } });
  if (!client) notFound();

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#0F172A]">Editar cliente</h1>
        <p className="text-sm text-[#64748B] mt-0.5">{client.name}</p>
      </div>
      <div className="bg-white rounded-lg border border-[#E2E8F0] p-6">
        <ClientForm
          clientId={id}
          defaultValues={{
            name:         client.name,
            ruc:          client.ruc ?? undefined,
            contactName:  client.contactName,
            contactEmail: client.contactEmail,
            contactPhone: client.contactPhone ?? undefined,
          }}
        />
      </div>
    </div>
  );
}
