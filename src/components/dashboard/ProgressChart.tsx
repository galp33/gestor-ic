"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

type Project = {
  id: string;
  code: string;
  name: string;
  progress: number;
};

type Props = {
  projects: Project[];
};

function CustomTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: { payload: Project; value: number }[];
}) {
  if (!active || !payload?.length) return null;
  const { name, progress } = payload[0].payload;
  return (
    <div className="bg-white border border-[#E2E8F0] rounded-lg px-3 py-2 text-xs shadow-sm">
      <p className="font-medium text-[#0F172A] mb-0.5">{name}</p>
      <p className="text-[#1E40AF] font-bold">{progress}% avance</p>
    </div>
  );
}

export function ProgressChart({ projects }: Props) {
  if (projects.length === 0) {
    return (
      <div className="flex items-center justify-center h-48 text-sm text-[#64748B]">
        Sin proyectos en ejecución.
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={projects} margin={{ top: 4, right: 8, left: -20, bottom: 4 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
        <XAxis
          dataKey="code"
          tick={{ fontSize: 11, fill: "#64748B" }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          domain={[0, 100]}
          tick={{ fontSize: 11, fill: "#64748B" }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v) => `${v}%`}
        />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: "#F1F5F9" }} />
        <Bar dataKey="progress" radius={[4, 4, 0, 0]} maxBarSize={48}>
          {projects.map((p) => (
            <Cell
              key={p.id}
              fill={p.progress >= 80 ? "#16A34A" : p.progress >= 40 ? "#1E40AF" : "#F59E0B"}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
