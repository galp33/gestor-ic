"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { InvoiceStatusBadge } from "./InvoiceStatusBadge";
import { InvoiceForm } from "./InvoiceForm";
import type { InvoiceStatus } from "@/types";

type Invoice = {
  id: string;
  invoiceNumber: string;
  description: string | null;
  amount: number;
  issueDate: string;
  dueDate: string;
  paidDate: string | null;
  status: InvoiceStatus;
};

type Props = {
  projectId: string;
  initialInvoices: Invoice[];
  canManage: boolean;
};

const PAYABLE: InvoiceStatus[] = ["SENT", "OVERDUE", "PARTIAL"];

export function InvoicePanel({ projectId, initialInvoices, canManage }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [paying, setPayingId] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const refresh = () => { router.refresh(); setOpen(false); };

  const registerPayment = async (id: string) => {
    setPayingId(id);
    await fetch(`/api/facturas/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "PAID" }),
    });
    setPayingId(null);
    router.refresh();
  };

  const totalPaid    = initialInvoices.filter((i) => i.status === "PAID").reduce((s, i) => s + i.amount, 0);
  const totalPending = initialInvoices.filter((i) => i.status !== "PAID").reduce((s, i) => s + i.amount, 0);

  const fmt = (n: number) =>
    n.toLocaleString("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 });

  return (
    <div>
      {/* Summary */}
      {initialInvoices.length > 0 && (
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="bg-[#F0FDF4] rounded-lg p-3">
            <p className="text-xs text-[#64748B]">Cobrado</p>
            <p className="text-lg font-bold text-[#16A34A]">{fmt(totalPaid)}</p>
          </div>
          <div className="bg-[#FEF2F2] rounded-lg p-3">
            <p className="text-xs text-[#64748B]">Por cobrar</p>
            <p className="text-lg font-bold text-[#DC2626]">{fmt(totalPending)}</p>
          </div>
        </div>
      )}

      {/* Action bar */}
      {canManage && (
        <div className="flex justify-end mb-3">
          <Button size="sm" className="bg-[#1E40AF] hover:bg-[#1e3a8a] gap-1.5" onClick={() => setOpen(true)}>
            <Plus className="w-3.5 h-3.5" /> Nueva factura
          </Button>
        </div>
      )}

      {/* Table */}
      {initialInvoices.length === 0 ? (
        <div className="py-10 text-center text-sm text-[#64748B]">
          Sin facturas todavía.{" "}
          {canManage && (
            <button onClick={() => setOpen(true)} className="text-[#1E40AF] hover:underline">
              Crear la primera
            </button>
          )}
        </div>
      ) : (
        <div className="rounded-lg border border-[#E2E8F0] overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0]">
                <th className="text-left px-4 py-3 font-medium text-[#64748B]">Número</th>
                <th className="text-left px-4 py-3 font-medium text-[#64748B] hidden sm:table-cell">Descripción</th>
                <th className="text-right px-4 py-3 font-medium text-[#64748B]">Monto</th>
                <th className="text-left px-4 py-3 font-medium text-[#64748B] hidden md:table-cell">Vencimiento</th>
                <th className="text-left px-4 py-3 font-medium text-[#64748B]">Estado</th>
                {canManage && <th className="px-4 py-3" />}
              </tr>
            </thead>
            <tbody>
              {initialInvoices.map((inv, i) => (
                <tr
                  key={inv.id}
                  className={`hover:bg-[#F8FAFC] transition-colors ${i < initialInvoices.length - 1 ? "border-b border-[#E2E8F0]" : ""}`}
                >
                  <td className="px-4 py-3 font-mono text-xs text-[#64748B]">{inv.invoiceNumber}</td>
                  <td className="px-4 py-3 text-[#0F172A] hidden sm:table-cell">{inv.description ?? "—"}</td>
                  <td className="px-4 py-3 text-right font-medium text-[#0F172A] tabular-nums">
                    {fmt(inv.amount)}
                  </td>
                  <td className="px-4 py-3 text-[#64748B] hidden md:table-cell">
                    {new Date(inv.dueDate).toLocaleDateString("es-AR")}
                  </td>
                  <td className="px-4 py-3">
                    <InvoiceStatusBadge status={inv.status} />
                  </td>
                  {canManage && (
                    <td className="px-4 py-3 text-right">
                      {PAYABLE.includes(inv.status) && (
                        <button
                          onClick={() => setConfirmId(inv.id)}
                          disabled={paying === inv.id}
                          className="flex items-center gap-1 text-xs text-[#16A34A] hover:underline disabled:opacity-50 ml-auto"
                        >
                          <CreditCard className="w-3 h-3" />
                          {paying === inv.id ? "..." : "Pagar"}
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Nueva factura</DialogTitle>
          </DialogHeader>
          <InvoiceForm projectId={projectId} onSuccess={refresh} />
        </DialogContent>
      </Dialog>

      {/* Payment confirmation */}
      <Dialog open={!!confirmId} onOpenChange={(v) => { if (!v) setConfirmId(null); }}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Confirmar pago</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-[#64748B]">
            ¿Confirmar el registro del pago? Esta acción marcará la factura como pagada.
          </p>
          <div className="flex justify-end gap-2 mt-4">
            <button
              onClick={() => setConfirmId(null)}
              className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-md hover:bg-[#F8FAFC] text-[#64748B]"
            >
              Cancelar
            </button>
            <button
              onClick={async () => {
                if (!confirmId) return;
                const id = confirmId;
                setConfirmId(null);
                await registerPayment(id);
              }}
              className="px-3 py-2 text-sm bg-[#16A34A] text-white rounded-md hover:bg-[#15803d] transition-colors"
            >
              Confirmar pago
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
