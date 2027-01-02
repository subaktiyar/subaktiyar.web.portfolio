import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { deleteEducation, saveEducation } from "@/actions/content";
import { DeleteButton, EditForm, Field } from "@/components/studio/edit-form";
import { Loading } from "@/components/studio/loading";
import { getDb } from "@/lib/db";
import { period } from "@/lib/format";
import { parseRecordId } from "@/lib/record-id";
import { requireOwner } from "@/lib/session";

export const metadata: Metadata = { title: "Edit school" };

async function EditEducation({ params }: PageProps<"/studio/education/[id]">) {
  await requireOwner();
  const id = parseRecordId((await params).id);
  const school = id ? await getDb().education.findUnique({ where: { id } }) : null;
  if (id && !school) notFound();
  const position = school?.position ?? (await getDb().education.count()) + 1;
  return (
    <EditForm
      key={id}
      title={id ? "Edit school" : "New school"}
      submitLabel={id ? undefined : "Create school"}
      viewHref={id ? "/about#education" : undefined}
      action={saveEducation.bind(null, id)}
    >
      <div>
        <Field name="school" label="School" value={school?.school} />
        <Field name="degree" label="Degree" value={school?.degree} help="For example B.Sc. in Informatics Engineering." />
      </div>
      <div>
        <Field
          name="period"
          label="Period"
          value={school && period(school.startYear, school.endYear)}
          help="For example 2017 – 2021."
        />
        <Field name="position" label="Order" type="number" value={position} />
        {id && <DeleteButton label="Delete school" action={deleteEducation.bind(null, id)} />}
      </div>
    </EditForm>
  );
}

export default function Page(props: PageProps<"/studio/education/[id]">) {
  return (
    <Suspense fallback={<Loading />}>
      <EditEducation {...props} />
    </Suspense>
  );
}
