"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import {
  LayoutDashboard,
  FolderKanban,
  Receipt,
  Bell,
  Building2,
  Shield,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

type Role = "GERENTE_GENERAL" | "GERENTE_PROYECTO" | "COORDINACION" | "CONTABILIDAD" | "ESPECIALISTA" | "CLIENTE";

type NavItem = {
  label: string;
  href: string;
  icon: React.ElementType;
  roles: Role[];
};

const NAV_ITEMS: NavItem[] = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    roles: ["GERENTE_GENERAL", "GERENTE_PROYECTO", "COORDINACION", "CONTABILIDAD", "ESPECIALISTA"],
  },
  {
    label: "Proyectos",
    href: "/proyectos",
    icon: FolderKanban,
    roles: ["GERENTE_GENERAL", "GERENTE_PROYECTO", "COORDINACION", "CONTABILIDAD", "ESPECIALISTA"],
  },
  {
    label: "Cobranzas",
    href: "/facturas",
    icon: Receipt,
    roles: ["GERENTE_GENERAL", "GERENTE_PROYECTO", "CONTABILIDAD"],
  },
  {
    label: "Alertas",
    href: "/alertas",
    icon: Bell,
    roles: ["GERENTE_GENERAL", "GERENTE_PROYECTO", "COORDINACION", "CONTABILIDAD", "ESPECIALISTA"],
  },
  {
    label: "Clientes",
    href: "/clientes",
    icon: Building2,
    roles: ["GERENTE_GENERAL", "GERENTE_PROYECTO", "COORDINACION"],
  },
  {
    label: "Usuarios",
    href: "/admin/usuarios",
    icon: Shield,
    roles: ["GERENTE_GENERAL"],
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const { user } = useUser();
  const role = user?.publicMetadata?.role as Role | undefined;

  const visibleItems = NAV_ITEMS.filter(
    (item) => !role || item.roles.includes(role)
  );

  return (
    <aside className="hidden md:flex flex-col w-60 min-h-screen bg-white border-r border-[#E2E8F0] shrink-0">
      {/* Logo */}
      <div className="h-16 flex items-center px-6 border-b border-[#E2E8F0]">
        <span className="text-lg font-bold text-[#1E40AF]">GestorIC</span>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {visibleItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors group",
                isActive
                  ? "bg-[#EFF6FF] text-[#1E40AF]"
                  : "text-[#64748B] hover:bg-slate-50 hover:text-[#0F172A]"
              )}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="flex-1">{item.label}</span>
              {isActive && <ChevronRight className="w-3 h-3" />}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-3 py-4 border-t border-[#E2E8F0]">
        <div className="px-3 py-2">
          <p className="text-xs text-[#64748B] truncate">{user?.emailAddresses[0]?.emailAddress}</p>
          <p className="text-xs font-medium text-[#0F172A] truncate">{role ?? "—"}</p>
        </div>
      </div>
    </aside>
  );
}
