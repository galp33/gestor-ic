"use client";

import { useState } from "react";

const ROLES = [
  { value: "GERENTE_GENERAL",  label: "Gerente General" },
  { value: "GERENTE_PROYECTO", label: "Gerente de Proyecto" },
  { value: "COORDINACION",     label: "Coordinación" },
  { value: "CONTABILIDAD",     label: "Contabilidad" },
  { value: "ESPECIALISTA",     label: "Especialista" },
  { value: "CLIENTE",          label: "Cliente" },
];

type Props = { userId: string; currentRole: string; isSelf: boolean };

export function UserRoleSelect({ userId, currentRole, isSelf }: Props) {
  const [role, setRole] = useState(currentRole);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleChange = async (newRole: string) => {
    setRole(newRole);
    setSaving(true);
    setSaved(false);
    await fetch(`/api/admin/usuarios/${userId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role: newRole }),
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="flex items-center gap-2">
      <select
        value={role}
        onChange={(e) => handleChange(e.target.value)}
        disabled={saving || isSelf}
        className="text-xs border border-[#E2E8F0] rounded px-2 py-1 bg-white text-[#0F172A] focus:outline-none focus:border-[#1E40AF] disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {ROLES.map((r) => (
          <option key={r.value} value={r.value}>{r.label}</option>
        ))}
      </select>
      {saving && <span className="text-xs text-[#94A3B8]">Guardando…</span>}
      {saved  && <span className="text-xs text-[#16A34A]">✓ Guardado</span>}
      {isSelf && <span className="text-xs text-[#94A3B8]">Tu usuario</span>}
    </div>
  );
}
