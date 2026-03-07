"use client";

import useSWR from "swr";
import Link from "next/link";
import { Plus } from "lucide-react";
import { useAuthStore } from "@/lib/auth-store";
import { AppHeader } from "@/components/layout/app-header";
import { ProjectCard } from "@/components/projects/project-card";
import { projectsService } from "@/lib/services/projects.service";
import { Button } from "@/components/ui/button";

export default function ProjectsPage() {
  const user = useAuthStore((s) => s.user);
  const { data: projects = [], isLoading, mutate } = useSWR("projects", projectsService.list);

  return (
    <>
      <AppHeader title="Projects" user={user} />
      <main className="flex-1 overflow-y-auto p-8">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-lg font-semibold">All Projects</h2>
          {(user?.role === "ADMIN" || user?.role === "MANAGER") && (
            <Link href="/dashboard/projects/new">
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                New Project
              </Button>
            </Link>
          )}
        </div>
        {isLoading ? (
          <p className="text-muted-foreground">Loading projects…</p>
        ) : projects.length === 0 ? (
          <p className="text-muted-foreground">No projects yet.</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((p) => (
              <ProjectCard key={p.id} project={p} />
            ))}
          </div>
        )}
      </main>
    </>
  );
}
