import type { Metadata } from "next";
import Image from "next/image";
import { Ruler } from "@/components/ruler";
import { monthRange, paragraphs, period } from "@/lib/format";
import { getCertifications, getEducations, getProfile, getSkillGroups } from "@/lib/queries";
import { mediaUrl } from "@/lib/storage";

export const metadata: Metadata = { title: "About" };

// Jalur kereta Gambir–Bandung: [km, meter di atas laut]. Angka perkiraan.
const ROUTE = [[0, 16], [27, 19], [63, 16], [84, 46], [103, 84], [152, 695], [159, 752], [166, 709]];
const LENGTH = 166;

function altitude(p: number) {
  const km = p * LENGTH;
  const next = Math.max(1, ROUTE.findIndex(([k]) => k >= km));
  const [[k0, a0], [k1, a1]] = [ROUTE[next - 1], ROUTE[next]];
  const t = (km - k0) / (k1 - k0);
  return 6 + ((a0 + (a1 - a0) * t * t * (3 - 2 * t)) / 752) * 88;
}

export default async function About() {
  const [profile, skills, educations, certifications] = await Promise.all([
    getProfile(),
    getSkillGroups(),
    getEducations(),
    getCertifications(),
  ]);
  return (
    <main>
      <div className="col">
        <h1>
          I’m {profile.fullName}.<br />
          Most people online
          <br />
          call me {profile.displayName}.
        </h1>
        <p className="lead">
          On slow weekends I take the morning train across Java. This is the climb from Jakarta to Bandung.
        </p>
      </div>
      <Ruler
        label="Elevation of the railway from Gambir to Bandung"
        height={altitude}
        marks={[1]}
        labels={[
          { at: 0, text: "Gambir, 16 m" },
          { at: 103 / LENGTH, text: "Purwakarta, 84 m", wideOnly: true },
          { at: 1, text: "Bandung, 709 m" },
        ]}
      />
      <section className="col prose">
        {profile.photo?.width && profile.photo.height && (
          <Image
            className="photo"
            src={mediaUrl(profile.photo.storageKey)}
            width={profile.photo.width}
            height={profile.photo.height}
            alt={profile.photo.alt || profile.fullName}
            sizes="280px"
          />
        )}
        {paragraphs(profile.about).map((text, i) => (
          <p key={i}>{text}</p>
        ))}
      </section>
      {skills.length > 0 && (
        <section className="col">
          <h2>Tools I reach for</h2>
          {skills.map((s) => (
            <div className="row" key={s.id}>
              <h3>{s.name}</h3>
              <p>{s.items.join(", ")}</p>
            </div>
          ))}
        </section>
      )}
      {educations.length > 0 && (
        <section className="col" id="education">
          <h2>Education</h2>
          {educations.map((e) => (
            <div className="row" key={e.id}>
              <h3>{e.school}</h3>
              <span className="when">{period(e.startYear, e.endYear)}</span>
              {e.degree && <p>{e.degree}</p>}
            </div>
          ))}
        </section>
      )}
      {certifications.length > 0 && (
        <section className="col" id="certifications">
          <h2>Certifications</h2>
          {certifications.map((c) => (
            <div className="row" key={c.id}>
              <h3>{c.verifyUrl ? <a href={c.verifyUrl}>{c.name}</a> : c.name}</h3>
              <span className="when">{monthRange(c.issuedOn, c.expiresOn)}</span>
              <p>{c.issuer}</p>
            </div>
          ))}
        </section>
      )}
    </main>
  );
}
