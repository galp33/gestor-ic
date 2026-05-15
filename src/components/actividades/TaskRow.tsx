"use client";

import { useState } from "react";

type Task = {
  id: string;
  name: string;
  status: string;
  dueDate: string | null;
  assignedTo: { id: string; name: string } | null;
};

type Props = {
  task: Task;
  onUpdate: () => void;
};

export function TaskRow({ task, onUpdate }: Props) {
  const [completed, setCompleted] = useState(task.status === "COMPLETED");
  const [saving, setSaving] = useState(false);

  const toggle = async () => {
    setSaving(true);
    const next = completed ? "PENDING" : "COMPLETED";
    setCompleted(!completed);
    await fetch(`/api/tareas/${task.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    setSaving(false);
    onUpdate();
  };

  return (
    <div className="flex items-center gap-3 px-10 py-2 hover:bg-white transition-colors">
      <input
        type="checkbox"
        checked={completed}
        onChange={toggle}
        disabled={saving}
        className="w-3.5 h-3.5 accent-[#1E40AF] cursor-pointer shrink-0"
      />
      <span className={`text-xs flex-1 ${completed ? "line-through text-[#94A3B8]" : "text-[#0F172A]"}`}>
        {task.name}
      </span>
      {task.assignedTo && (
        <span className="text-[10px] text-[#64748B] shrink-0">{task.assignedTo.name}</span>
      )}
      {task.dueDate && (
        <span className="text-[10px] text-[#64748B] shrink-0">
          {new Date(task.dueDate).toLocaleDateString("es-AR")}
        </span>
      )}
    </div>
  );
}
