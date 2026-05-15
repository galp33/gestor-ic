import { Skeleton } from "@/components/ui/skeleton";

export default function PortalLoading() {
  return (
    <div>
      <div className="mb-8">
        <Skeleton className="h-7 w-40 mb-2" />
        <Skeleton className="h-4 w-52" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="bg-white rounded-lg border border-[#E2E8F0] p-5">
            <div className="flex items-start justify-between mb-3">
              <div>
                <Skeleton className="h-3 w-20 mb-1.5" />
                <Skeleton className="h-5 w-44" />
              </div>
              <Skeleton className="h-5 w-20 rounded-full" />
            </div>
            <div className="mb-2">
              <div className="flex items-center justify-between mb-1">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-4 w-10" />
              </div>
              <Skeleton className="h-2 w-full rounded-full" />
            </div>
            <div className="flex items-center justify-between mt-3">
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-3 w-32" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
