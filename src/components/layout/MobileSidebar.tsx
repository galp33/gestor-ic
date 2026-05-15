"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { Menu, LayoutDashboard, FolderKanban, Receipt, Bell, Building2, Shield } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

type Role = "GERENTE_GENERAL" | "GERENTE_PROYECTO" | "COORDINACION" | "CONTABILIDAD" | "ESPECIALISTA" | "CLIENTE";

const NAV_ITEMS = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard, roles: ["GERENTE_GENERAL", "GERENTE_PROYECTO", "COORDINACION", "CONTABILIDAD", "ESPECIALISTA"] },
  { label: "Proyectos", href: "/proyectos", icon: FolderKanban, roles: ["GERENTE_GENERAL", "GERENTE_PROYECTO", "COORDINACION", "CONTABILIDAD", "ESPECIALISTA"] },
  { label: "Cobranzas", href: "/facturas", icon: Receipt, roles: ["GERENTE_GENERAL", "GERENTE_PROYECTO", "CONTABILIDAD"] },
  { label: "Alertas", href: "/alertas", icon: Bell, roles: ["GERENTE_GENERAL", "GERENTE_PROYECTO", "COORDINACION", "CONTABILIDAD", "ESPECIALISTA"] },
  { label: "Clientes", href: "/clientes", icon: Building2, roles: ["GERENTE_GENERAL", "GERENTE_PROYECTO", "COORDINACION"] },
  { label: "Usuarios", href: "/admin/usuarios", icon: Shield, roles: ["GERENTE_GENERAL"] },
] as const;

export function MobileSidebar() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const { user } = useUser();
  const role = user?.publicMetadata?.role as Role | undefined;

  const visibleItems = NAV_ITEMS.filter((item) => !role || (item.roles as readonly string[]).includes(role));

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger className="md:hidden p-2 rounded-md text-[#64748B] hover:text-[#0F172A] hover:bg-slate-50">
        <Menu className="w-5 h-5" />
      </SheetTrigger>
      <SheetContent side="left" className="w-60 p-0">
        <SheetTitle className="sr-only">Navegación</SheetTitle>
        <div className="h-16 flex items-center px-6 border-b border-[#E2E8F0]">
          <span className="text-lg font-bold text-[#1E40AF]">GestorIC</span>
        </div>
        <nav className="px-3 py-4 space-y-0.5">
          {visibleItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                  isActive ? "bg-[#EFF6FF] text-[#1E40AF]" : "text-[#64748B] hover:bg-slate-50 hover:text-[#0F172A]"
                )}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </SheetContent>
    </Sheet>
  );
}
