import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { deleteExperience, saveExperience } from "@/actions/content";
import { DeleteButton, EditForm, Field } from "@/components/studio/edit-form";
import { Loading } from "@/components/studio/loading";
import { getDb } from "@/lib/db";
import { period } from "@/lib/format";
import { parseRecordId } from "@/lib/record-id";
import { requireOwner } from "@/lib/session";

export const metadata: Metadata = { title: "Edit role" };

async function EditExperience({ params }: PageProps<"/studio/experience/[id]">) {
  await requireOwner();
  const id = parseRecordId((await params).id);
  const job = id ? await getDb().experience.findUnique({ where: { id } }) : null;
  if (id && !job) notFound();
  const position = job?.position ?? (await getDb().experience.count()) + 1;
  return (
    <EditForm
      key={id}
      title={id ? "Edit role" : "New role"}
      submitLabel={id ? undefined : "Create role"}
      viewHref={id ? "/work#experience" : undefined}
      action={saveExperience.bind(null, id)}
    >
      <div>
        <Field name="role" label="Role" value={job?.role} />
        <Field name="organization" label="Organization" value={job?.organization} />
        <Field name="results" label="What you did" value={job?.results.join("\n")} rows={8} help="One result per line." />
        <Field name="techStack" label="Tech stack" value={job?.techStack.join(", ")} help="Separate each one with a comma." />
      </div>
      <div>
        <Field name="period" label="Period" value={job && period(job.startYear, job.endYear)} help="For example 2024 – now." />
        <Field name="position" label="Order" type="number" value={position} />
        {id && <DeleteButton label="Delete role" action={deleteExperience.bind(null, id)} />}
      </div>
    </EditForm>
  );
}

export default function Page(props: PageProps<"/studio/experience/[id]">) {
  return (
    <Suspense fallback={<Loading />}>
      <EditExperience {...props} />
    </Suspense>
  );
}
