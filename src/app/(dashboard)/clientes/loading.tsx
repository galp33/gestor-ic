import { Skeleton } from "@/components/ui/skeleton";

export default function ClientesLoading() {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <Skeleton className="h-7 w-28 mb-2" />
          <Skeleton className="h-4 w-20" />
        </div>
        <Skeleton className="h-9 w-36" />
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="bg-white rounded-lg border border-[#E2E8F0] p-4">
            <div className="flex items-start justify-between mb-3">
              <Skeleton className="w-9 h-9 rounded-lg" />
              <Skeleton className="h-5 w-20 rounded-full" />
            </div>
            <Skeleton className="h-5 w-40 mb-1" />
            <Skeleton className="h-3 w-24 mb-3" />
            <div className="space-y-1.5">
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-28" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
