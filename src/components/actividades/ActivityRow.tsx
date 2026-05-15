"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight, Plus } from "lucide-react";
import { ActivityStatusBadge } from "./ActivityStatusBadge";
import { TaskRow } from "./TaskRow";
import type { ActivityStatus } from "@/types";

type User = { id: string; name: string };

type Task = {
  id: string;
  name: string;
  status: string;
  dueDate: string | null;
  assignedTo: { id: string; name: string } | null;
};

type Activity = {
  id: string;
  name: string;
  description: string | null;
  status: ActivityStatus;
  progressPercent: number;
  dueDate: string | null;
  assignedTo: { id: string; name: string } | null;
  tasks: Task[];
};

type Props = {
  activity: Activity;
  users: User[];
  onUpdate: () => void;
};

export function ActivityRow({ activity, onUpdate }: Props) {
  const [expanded, setExpanded] = useState(false);
  const [progress, setProgress] = useState(activity.progressPercent);
  const [saving, setSaving] = useState(false);
  const [newTaskName, setNewTaskName] = useState("");
  const [addingTask, setAddingTask] = useState(false);

  const saveProgress = async (value: number) => {
    setSaving(true);
    await fetch(`/api/actividades/${activity.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ progressPercent: value }),
    });
    setSaving(false);
    onUpdate();
  };

  const addTask = async () => {
    const name = newTaskName.trim();
    if (!name) return;
    setAddingTask(true);
    await fetch(`/api/actividades/${activity.id}/tareas`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    setNewTaskName("");
    setAddingTask(false);
    onUpdate();
  };

  const completedTasks = activity.tasks.filter((t) => t.status === "COMPLETED").length;

  return (
    <div className="bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-3 p-4">
        <button
          onClick={() => setExpanded(!expanded)}
          className="text-[#64748B] hover:text-[#0F172A] shrink-0"
        >
          {expanded
            ? <ChevronDown className="w-4 h-4" />
            : <ChevronRight className="w-4 h-4" />}
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5 flex-wrap">
            <span className="font-medium text-[#0F172A] text-sm">{activity.name}</span>
            <ActivityStatusBadge status={activity.status} />
          </div>
          {activity.assignedTo && (
            <p className="text-xs text-[#64748B]">{activity.assignedTo.name}</p>
          )}
        </div>

        {/* Progress slider */}
        <div className="flex items-center gap-2 shrink-0">
          <input
            type="range"
            min={0}
            max={100}
            step={5}
            value={progress}
            onChange={(e) => setProgress(Number(e.target.value))}
            onMouseUp={() => saveProgress(progress)}
            onTouchEnd={() => saveProgress(progress)}
            className="w-24 accent-[#1E40AF]"
          />
          <span className={`text-sm font-bold w-10 text-right tabular-nums ${saving ? "text-[#94A3B8]" : "text-[#1E40AF]"}`}>
            {progress}%
          </span>
        </div>

        {/* Task count */}
        {activity.tasks.length > 0 && (
          <span className="text-xs text-[#64748B] shrink-0 hidden sm:block">
            {completedTasks}/{activity.tasks.length} tareas
          </span>
        )}
      </div>

      {/* Progress bar */}
      <div className="h-1 bg-[#E2E8F0]">
        <div
          className="h-full bg-[#1E40AF] transition-all duration-200"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Expanded: tasks */}
      {expanded && (
        <div className="border-t border-[#E2E8F0] bg-[#F8FAFC]">
          {activity.tasks.length === 0 ? (
            <p className="text-xs text-[#64748B] px-10 py-3">Sin tareas.</p>
          ) : (
            <div className="divide-y divide-[#E2E8F0]">
              {activity.tasks.map((t) => (
                <TaskRow key={t.id} task={t} onUpdate={onUpdate} />
              ))}
            </div>
          )}

          {/* Add task inline */}
          <div className="flex items-center gap-2 px-10 py-2 border-t border-[#E2E8F0]">
            <input
              type="text"
              placeholder="Nueva tarea..."
              value={newTaskName}
              onChange={(e) => setNewTaskName(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") addTask(); }}
              disabled={addingTask}
              className="flex-1 text-xs border border-[#E2E8F0] rounded px-2 py-1.5 focus:outline-none focus:border-[#1E40AF] bg-white disabled:opacity-50"
            />
            <button
              onClick={addTask}
              disabled={addingTask || !newTaskName.trim()}
              className="text-xs text-[#1E40AF] hover:underline disabled:opacity-40 flex items-center gap-1 shrink-0"
            >
              <Plus className="w-3 h-3" /> Agregar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
