import { Skeleton } from "@/components/ui/skeleton";

export default function ProyectosLoading() {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <Skeleton className="h-7 w-32 mb-2" />
          <Skeleton className="h-4 w-24" />
        </div>
        <Skeleton className="h-9 w-36" />
      </div>

      <div className="bg-white rounded-lg border border-[#E2E8F0] overflow-hidden">
        {/* Table header */}
        <div className="flex gap-4 px-4 py-3 bg-[#F8FAFC] border-b border-[#E2E8F0]">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-3 w-40" />
          <Skeleton className="h-3 w-32" />
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-3 w-16" />
        </div>
        {/* Rows */}
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 px-4 py-3 border-b border-[#E2E8F0] last:border-b-0">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-3 w-48 flex-1" />
            <Skeleton className="h-3 w-28" />
            <Skeleton className="h-5 w-20 rounded-full" />
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-3 w-16" />
          </div>
        ))}
      </div>
    </div>
  );
}
