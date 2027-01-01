import type { Project } from "@prisma/client";
import Link from "next/link";
import { period } from "@/lib/format";

export function ProjectRow({ project, full = false }: { project: Project; full?: boolean }) {
  return (
    <div className="row">
      <h3>
        <Link href={`/work/${project.slug}`}>{project.title}</Link>
      </h3>
      <span className="when">{period(project.startYear, project.endYear)}</span>
      <p>{project.summary}</p>
      {full && project.techStack.length > 0 && <p className="stack">{project.techStack.join(", ")}</p>}
    </div>
  );
}
