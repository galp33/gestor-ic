import { UserButton } from "@clerk/nextjs";

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <header className="h-16 bg-white border-b border-[#E2E8F0] flex items-center justify-between px-6">
        <div className="flex items-center gap-2">
          <span className="text-lg font-bold text-[#1E40AF]">GestorIC</span>
          <span className="text-sm text-[#64748B] font-normal">· Portal de seguimiento</span>
        </div>
        <UserButton />
      </header>
      <main className="max-w-4xl mx-auto px-4 py-8">{children}</main>
    </div>
  );
}
