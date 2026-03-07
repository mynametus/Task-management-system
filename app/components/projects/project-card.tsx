"use client";

import Link from "next/link";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import type { Project } from "@/types";

interface ProjectCardProps {
  project: Project;
}

export function ProjectCard({ project }: ProjectCardProps) {
  const taskCount = project._count?.tasks ?? 0;
  const memberCount = project._count?.members ?? 0;

  return (
    <Link href={`/dashboard/projects/${project.id}`}>
      <Card className="transition-shadow hover:shadow-md">
        <CardHeader className="pb-2">
          <h3 className="font-semibold leading-none tracking-tight line-clamp-1">
            {project.name}
          </h3>
        </CardHeader>
        <CardContent className="pt-0">
          <p className="text-sm text-muted-foreground line-clamp-2">
            {project.description || "No description"}
          </p>
          <div className="mt-3 flex gap-4 text-xs text-muted-foreground">
            <span>{taskCount} tasks</span>
            <span>{memberCount} members</span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
