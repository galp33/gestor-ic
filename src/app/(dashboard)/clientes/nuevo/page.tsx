import { ClientForm } from "@/components/clientes/ClientForm";

export default function NuevoClientePage() {
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#0F172A]">Nuevo cliente</h1>
        <p className="text-sm text-[#64748B] mt-0.5">Registrá la empresa y su contacto principal</p>
      </div>
      <div className="bg-white rounded-lg border border-[#E2E8F0] p-6">
        <ClientForm />
      </div>
    </div>
  );
}
