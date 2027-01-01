import type { Metadata } from "next";
import { headers } from "next/headers";
import { Suspense } from "react";
import { saveProfile } from "@/actions/content";
import { EditForm, Field } from "@/components/studio/edit-form";
import { PasskeyList } from "@/components/studio/passkeys";
import { auth } from "@/lib/auth";
import { ImageUpload } from "@/components/studio/image-upload";
import { Loading } from "@/components/studio/loading";
import { db } from "@/lib/db";
import { period } from "@/lib/format";
import { requireOwner } from "@/lib/session";
import { storageReady } from "@/lib/storage";
import { studioImage } from "@/lib/studio-image";

export const metadata: Metadata = { title: "Profile" };

async function Profile() {
  await requireOwner();
  const [p, skills, passkeys] = await Promise.all([
    db.profile.findUniqueOrThrow({ where: { id: 1 }, include: { photo: true } }),
    db.skillGroup.findMany({ orderBy: { position: "asc" } }),
    auth.api.listPasskeys({ headers: await headers() }),
  ]);
  return (
    <EditForm title="Profile" viewHref="/about" action={saveProfile}>
      <div>
        <Field name="headline" label="Headline" value={p.headline} />
        <Field name="intro" label="Introduction" value={p.intro} rows={3} help="Shown under the headline on Home." />
        <Field name="about" label="About" value={p.about} rows={9} help="Leave an empty line between paragraphs." />
        <Field
          name="skills"
          label="Skills"
          value={skills.map((s) => `${s.name}: ${s.items.join(", ")}`).join("\n")}
          rows={4}
          help="One group per line, like Web: TypeScript, React."
        />
        <Field name="cvSummary" label="Resume summary" value={p.cvSummary} rows={3} />
        <Field name="educationSchool" label="School" value={p.educationSchool} />
        <div className="pair">
          <Field name="educationDegree" label="Degree" value={p.educationDegree} />
          <Field
            name="educationPeriod"
            label="Years"
            value={p.educationStartYear && period(p.educationStartYear, p.educationEndYear)}
          />
          <Field name="website" label="Website" type="url" value={p.website} />
          <Field name="githubUrl" label="GitHub" type="url" value={p.githubUrl} />
          <Field name="linkedinUrl" label="LinkedIn" type="url" value={p.linkedinUrl} />
          <Field name="xUrl" label="X" type="url" value={p.xUrl} />
        </div>
      </div>
      <div>
        <Field name="displayName" label="Display name" value={p.displayName} />
        <Field name="fullName" label="Full name" value={p.fullName} />
        <Field name="availability" label="Availability" value={p.availability} />
        <Field name="city" label="City" value={p.city} />
        <Field name="email" label="Email" type="email" value={p.email} />
        <Field name="phone" label="Phone" value={p.phone} help="Shown on the resume. Leave empty to hide it." />
        <ImageUpload
          name="photo"
          label="Photo"
          textLabel="Describe the photo"
          images={p.photo ? [studioImage(p.photo)] : []}
          enabled={storageReady}
        />
        <PasskeyList keys={passkeys.map(({ id, name }) => ({ id, name }))} />
      </div>
    </EditForm>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <Profile />
    </Suspense>
  );
}
