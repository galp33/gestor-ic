import { Skeleton } from "@/components/ui/skeleton";

export default function PortalProjectLoading() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-4 w-36" />

      {/* Header card */}
      <div className="bg-white rounded-lg border border-[#E2E8F0] p-5">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <Skeleton className="h-3 w-24 mb-1.5" />
            <Skeleton className="h-6 w-56" />
          </div>
          <Skeleton className="h-5 w-24 rounded-full" />
        </div>
        <div className="flex gap-6 mb-4">
          <Skeleton className="h-3 w-36" />
          <Skeleton className="h-3 w-40" />
        </div>
        <div className="flex items-center justify-between mb-2">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-5 w-12" />
        </div>
        <Skeleton className="h-3 w-full rounded-full" />
        <Skeleton className="h-3 w-24 mt-1" />
      </div>

      {/* Activities card */}
      <div className="bg-white rounded-lg border border-[#E2E8F0] overflow-hidden">
        <div className="px-5 py-3 border-b border-[#E2E8F0] bg-[#F8FAFC]">
          <Skeleton className="h-3 w-24" />
        </div>
        <div className="divide-y divide-[#E2E8F0]">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="px-5 py-4">
              <div className="flex items-center justify-between mb-2">
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-4 w-10" />
              </div>
              <Skeleton className="h-1.5 w-full rounded-full" />
              <Skeleton className="h-3 w-32 mt-1" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
