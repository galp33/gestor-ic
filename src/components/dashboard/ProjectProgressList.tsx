import Link from "next/link";

type Project = {
  id: string;
  code: string;
  name: string;
  progress: number;
};

type Props = {
  projects: Project[];
};

export function ProjectProgressList({ projects }: Props) {
  if (projects.length === 0) {
    return (
      <p className="text-sm text-[#64748B] py-4 text-center">Sin proyectos en ejecución.</p>
    );
  }

  return (
    <div className="space-y-3">
      {projects.map((p) => (
        <div key={p.id}>
          <div className="flex items-center justify-between mb-1">
            <Link
              href={`/proyectos/${p.id}`}
              className="text-sm font-medium text-[#0F172A] hover:text-[#1E40AF] truncate max-w-[70%]"
            >
              {p.name}
            </Link>
            <span className="text-sm font-bold tabular-nums text-[#1E40AF] shrink-0 ml-2">
              {p.progress}%
            </span>
          </div>
          <div className="w-full h-1.5 bg-[#E2E8F0] rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all"
              style={{
                width: `${p.progress}%`,
                backgroundColor:
                  p.progress >= 80 ? "#16A34A" : p.progress >= 40 ? "#1E40AF" : "#F59E0B",
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
