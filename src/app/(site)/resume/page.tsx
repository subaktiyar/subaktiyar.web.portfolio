import type { Metadata } from "next";
import { ResumeActions } from "@/components/resume-actions";
import { getResume, resumeMarkdown } from "@/lib/resume";

export async function generateMetadata(): Promise<Metadata> {
  // Judul ini juga menjadi nama file saat pengunjung menyimpan hasil cetak
  return { title: { absolute: `${(await getResume()).name} - Resume` } };
}

/** Alamat dan nomor halaman saat dicetak. Diberi nama supaya halaman lain tidak ikut memakainya. */
const pageFooter = (address: string) => `.resume{page:resume}
@page resume{
  @bottom-left{content:${JSON.stringify(address).replace(/</g, "")};font:8pt Arial,Helvetica,sans-serif}
  @bottom-right{content:"Page " counter(page) " of " counter(pages);font:8pt Arial,Helvetica,sans-serif}
}`;

export default async function ResumePage() {
  const r = await getResume();
  return (
    <main className="resume">
      <style dangerouslySetInnerHTML={{ __html: pageFooter(r.address) }} />
      <div className="col">
        <h1>{r.name}</h1>
        {r.role && <p className="lead">{r.role}</p>}
        <p className="contact">
          <span>{r.city}</span>
          <a href={`mailto:${r.email}`}>{r.email}</a>
          {r.phone && <span>{r.phone}</span>}
          {r.links.map((l) => (
            <a key={l.label} href={l.url}>
              <span className="screen">{l.label}</span>
              <span className="paper">{l.url}</span>
            </a>
          ))}
        </p>
        <ResumeActions markdown={resumeMarkdown(r)} />
      </div>
      {r.summary && (
        <section className="col">
          <h2>Summary</h2>
          <p>{r.summary}</p>
        </section>
      )}
      <section className="col">
        <h2>Experience</h2>
        {r.experience.map((e) => (
          <div className="row job" key={e.title + e.period}>
            <h3>{e.title}</h3>
            <span className="when">{e.period}</span>
            <ul>
              {e.results.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
            {e.tech && <p className="stack">Technologies: {e.tech}</p>}
          </div>
        ))}
      </section>
      {r.projects.length > 0 && (
        <section className="col">
          <h2>Projects</h2>
          {r.projects.map((p) => (
            <div className="row job" key={p.title}>
              <h3>{p.title}</h3>
              <span className="when">{p.period}</span>
              <p>{p.summary}</p>
              {p.tech && <p className="stack">Technologies: {p.tech}</p>}
            </div>
          ))}
        </section>
      )}
      <section className="col">
        <h2>Skills</h2>
        {r.skills.map((s) => (
          <p key={s}>{s}</p>
        ))}
      </section>
      {r.education.length > 0 && (
        <section className="col">
          <h2>Education</h2>
          {r.education.map((e) => (
            <div className="row job" key={e.title + e.period}>
              <h3>{e.title}</h3>
              <span className="when">{e.period}</span>
            </div>
          ))}
        </section>
      )}
      {r.certifications.length > 0 && (
        <section className="col">
          <h2>Certifications</h2>
          {r.certifications.map((c) => (
            <div className="row job" key={c.title + c.period}>
              <h3>{c.title}</h3>
              <span className="when">{c.period}</span>
              {c.credentialId && <p className="stack">Credential ID: {c.credentialId}</p>}
              {c.url && (
                <p className="stack">
                  <a className="screen" href={c.url}>
                    Verify
                  </a>
                  <span className="paper">{c.url}</span>
                </p>
              )}
            </div>
          ))}
        </section>
      )}
    </main>
  );
}
