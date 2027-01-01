import type { Metadata } from "next";
import Link from "next/link";
import { ProjectRow } from "@/components/project-row";
import { Ruler } from "@/components/ruler";
import { period } from "@/lib/format";
import { getCurrentYear, getExperiences, getProjects } from "@/lib/queries";

export const metadata: Metadata = { title: "Work" };

const WORDS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];

export default async function Work() {
  const [experiences, projects, now] = await Promise.all([getExperiences(), getProjects(), getCurrentYear()]);
  const jobs = experiences.toSorted((a, b) => a.startYear - b.startYear);
  const first = jobs[0]?.startYear;
  const span = Math.max(now - first, 1);
  const at = (year: number) => (year - first) / span;
  const step = (p: number) => {
    const index = jobs.findLastIndex((j) => at(j.startYear) <= p + 1e-9);
    return jobs.length > 1 ? 22 + (50 * Math.max(index, 0)) / (jobs.length - 1) : 72;
  };
  return (
    <main>
      <div className="col">
        <h1>Platforms, networks and the tools between them.</h1>
        <p className="lead">
          {jobs.length > 0 &&
            `${WORDS[jobs.length] ?? jobs.length} ${jobs.length === 1 ? "team" : "teams"} since ${first}, and a handful of projects I maintain on my own. `}
          There’s also a <Link href="/resume">resume</Link>, or jump to <a href="#experience">experience</a> or{" "}
          <a href="#projects">projects</a>.
        </p>
      </div>
      {jobs.length > 0 && (
        <Ruler
          label={`${jobs.length} jobs from ${first} until now`}
          height={step}
          marks={[1]}
          flag={{ at: 1, text: "Now" }}
          labels={jobs.map((j) => ({ at: at(j.startYear), text: String(j.startYear), detail: j.organization }))}
        />
      )}
      <section className="col" id="experience">
        <h2>Experience</h2>
        {experiences.map((e) => (
          <div className="row job" key={e.id}>
            <h3>{e.organization}</h3>
            <span className="when">{period(e.startYear, e.endYear)}</span>
            <p className="role">{e.role}</p>
            <ul>
              {e.results.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
            <p className="stack">{e.techStack.join(", ")}</p>
          </div>
        ))}
      </section>
      <section className="col" id="projects">
        <h2>Projects</h2>
        {projects.map((p) => (
          <ProjectRow key={p.id} project={p} full />
        ))}
      </section>
    </main>
  );
}
