import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { deleteCertification, saveCertification } from "@/actions/content";
import { DeleteButton, EditForm, Field } from "@/components/studio/edit-form";
import { Loading } from "@/components/studio/loading";
import { getDb } from "@/lib/db";
import { isExpired, isoMonth } from "@/lib/format";
import { parseRecordId } from "@/lib/record-id";
import { requireOwner } from "@/lib/session";

export const metadata: Metadata = { title: "Edit certification" };

async function EditCertification({ params }: PageProps<"/studio/certifications/[id]">) {
  await requireOwner();
  const id = parseRecordId((await params).id);
  const cert = id ? await getDb().certification.findUnique({ where: { id } }) : null;
  if (id && !cert) notFound();
  const position = cert?.position ?? (await getDb().certification.count()) + 1;
  return (
    <EditForm
      key={id}
      title={id ? "Edit certification" : "New certification"}
      submitLabel={id ? undefined : "Create certification"}
      viewHref={id ? "/about#certifications" : undefined}
      action={saveCertification.bind(null, id)}
    >
      <div>
        <Field name="name" label="Name" value={cert?.name} />
        <Field name="issuer" label="Issued by" value={cert?.issuer} />
        <Field name="verifyUrl" label="Verification link" type="url" value={cert?.verifyUrl} />
        <Field name="credentialId" label="Credential ID" value={cert?.credentialId} />
      </div>
      <div>
        <Field name="issuedOn" label="Issued" type="month" value={cert && isoMonth(cert.issuedOn)} help="For example 2025-03." />
        <Field
          name="expiresOn"
          label="Expires"
          type="month"
          value={cert?.expiresOn && isoMonth(cert.expiresOn)}
          help="Leave empty if it doesn’t expire."
        />
        <Field
          name="showInCv"
          label="Show in resume"
          value={(cert?.showInCv ?? true) ? "yes" : "no"}
          options={{ yes: "Yes", no: "No" }}
          help={
            cert && isExpired(cert.expiresOn)
              ? "This has expired, so the resume leaves it out."
              : "Left out of the resume once it expires."
          }
        />
        <Field name="position" label="Order" type="number" value={position} />
        {id && <DeleteButton label="Delete certification" action={deleteCertification.bind(null, id)} />}
      </div>
    </EditForm>
  );
}

export default function Page(props: PageProps<"/studio/certifications/[id]">) {
  return (
    <Suspense fallback={<Loading />}>
      <EditCertification {...props} />
    </Suspense>
  );
}
