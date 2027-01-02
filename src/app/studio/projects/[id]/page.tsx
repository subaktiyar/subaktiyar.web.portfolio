import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { deleteProject, saveProject } from "@/actions/content";
import { DeleteButton, EditForm, Field } from "@/components/studio/edit-form";
import { ImageUpload } from "@/components/studio/image-upload";
import { Loading } from "@/components/studio/loading";
import { getDb } from "@/lib/db";
import { period } from "@/lib/format";
import { CATEGORIES, MAX_SCREENSHOTS, STATUSES } from "@/lib/forms";
import { parseRecordId } from "@/lib/record-id";
import { requireOwner } from "@/lib/session";
import { storageReady } from "@/lib/storage";
import { studioImage } from "@/lib/studio-image";

export const metadata: Metadata = { title: "Edit project" };

async function EditProject({ params }: PageProps<"/studio/projects/[id]">) {
  await requireOwner();
  const id = parseRecordId((await params).id);
  const project = id ? await getDb().project.findUnique({
        where: { id },
        include: { screenshots: { include: { media: true }, orderBy: [{ position: "asc" }, { id: "asc" }] } },
      }) : null;
  if (id && !project) notFound();
  const position = project?.position ?? (await getDb().project.count()) + 1;
  return (
    <EditForm
      key={id}
      title={id ? "Edit project" : "New project"}
      submitLabel={id ? undefined : "Create project"}
      viewHref={project ? `/work/${project.slug}` : undefined}
      action={saveProject.bind(null, id)}
    >
      <div>
        <Field name="title" label="Title" value={project?.title} />
        <Field name="summary" label="Summary" value={project?.summary} rows={2} />
        <Field name="details" label="Details" value={project?.details} rows={4} />
        <Field name="techStack" label="Tech stack" value={project?.techStack.join(", ")} help="Separate each one with a comma." />
        <div className="pair">
          <Field name="liveUrl" label="Live URL" type="url" value={project?.liveUrl} />
          <Field name="repoUrl" label="Repo URL" type="url" value={project?.repoUrl} />
        </div>
      </div>
      <div>
        <Field name="category" label="Group" value={project?.category ?? "platform"} options={CATEGORIES} />
        <Field name="status" label="Status" value={project?.status ?? "active"} options={STATUSES} />
        <Field
          name="period"
          label="Period"
          value={project && period(project.startYear, project.endYear)}
          help="For example 2024 – now."
        />
        <Field name="position" label="Order" type="number" value={position} />
        <Field name="showInCv" label="Show in resume" value={project?.showInCv ? "yes" : "no"} options={{ yes: "Yes", no: "No" }} />
        <Field name="slug" label="Slug" value={project?.slug} help={id ? undefined : "Leave empty to use the title."} />
        <ImageUpload
          name="screenshots"
          label="Screenshots"
          textLabel="Caption"
          images={project?.screenshots.map((s) => studioImage(s.media, s.caption)) ?? []}
          max={MAX_SCREENSHOTS}
          enabled={storageReady}
        />
        {id && <DeleteButton label="Delete project" action={deleteProject.bind(null, id)} />}
      </div>
    </EditForm>
  );
}

export default function Page(props: PageProps<"/studio/projects/[id]">) {
  return (
    <Suspense fallback={<Loading />}>
      <EditProject {...props} />
    </Suspense>
  );
}
