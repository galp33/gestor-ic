"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ActivityRow } from "./ActivityRow";
import { ActivityForm } from "./ActivityForm";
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
  projectId: string;
  initialActivities: Activity[];
  users: User[];
};

export function ActivityList({ projectId, initialActivities, users }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const refresh = () => {
    router.refresh();
    setOpen(false);
  };

  return (
    <div>
      <div className="flex justify-end mb-3">
        <Button
          size="sm"
          className="bg-[#1E40AF] hover:bg-[#1e3a8a] gap-1.5"
          onClick={() => setOpen(true)}
        >
          <Plus className="w-3.5 h-3.5" /> Nueva actividad
        </Button>
      </div>

      {initialActivities.length === 0 ? (
        <div className="py-10 text-center text-sm text-[#64748B]">
          Sin actividades todavía.{" "}
          <button
            onClick={() => setOpen(true)}
            className="text-[#1E40AF] hover:underline"
          >
            Crear la primera
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          {initialActivities.map((a) => (
            <ActivityRow
              key={a.id}
              activity={a}
              users={users}
              onUpdate={router.refresh}
            />
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Nueva actividad</DialogTitle>
          </DialogHeader>
          <ActivityForm projectId={projectId} users={users} onSuccess={refresh} />
        </DialogContent>
      </Dialog>
    </div>
  );
}
