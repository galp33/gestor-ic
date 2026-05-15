import { UserButton } from "@clerk/nextjs";
import { AlertBadge } from "./AlertBadge";
import { MobileSidebar } from "./MobileSidebar";

export function Header() {
  return (
    <header className="h-16 bg-white border-b border-[#E2E8F0] flex items-center justify-between px-6 shrink-0">
      <div className="flex items-center gap-3">
        <MobileSidebar />
      </div>
      <div className="flex items-center gap-2">
        <AlertBadge />
        <UserButton />
      </div>
    </header>
  );
}
