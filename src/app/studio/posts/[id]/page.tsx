import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { deletePost, savePost } from "@/actions/content";
import { DeleteButton, EditForm, Field } from "@/components/studio/edit-form";
import { ImageUpload } from "@/components/studio/image-upload";
import { Loading } from "@/components/studio/loading";
import { getDb } from "@/lib/db";
import { isoDate, jakartaToday } from "@/lib/format";
import { TAGS } from "@/lib/forms";
import { parseRecordId } from "@/lib/record-id";
import { requireOwner } from "@/lib/session";
import { storageReady } from "@/lib/storage";
import { studioImage } from "@/lib/studio-image";

export const metadata: Metadata = { title: "Edit post" };

async function EditPost({ params }: PageProps<"/studio/posts/[id]">) {
  await requireOwner();
  const id = parseRecordId((await params).id);
  const post = id ? await getDb().post.findUnique({ where: { id }, include: { cover: true } }) : null;
  if (id && !post) notFound();
  return (
    <EditForm
      key={id}
      title={id ? "Edit post" : "New post"}
      submitLabel={id ? undefined : "Create post"}
      viewHref={post?.publishedOn && post.publishedOn <= jakartaToday() ? `/blog/${post.slug}` : undefined}
      action={savePost.bind(null, id)}
    >
      <div>
        <Field name="title" label="Title" value={post?.title} />
        <Field name="summary" label="Summary" value={post?.summary} rows={2} />
        <Field name="body" label="Body" value={post?.body} rows={16} help="Leave an empty line between paragraphs." />
      </div>
      <div>
        <Field name="tag" label="Tag" value={post?.tag ?? TAGS[0]} options={Object.fromEntries(TAGS.map((t) => [t, t]))} />
        <Field
          name="publishedOn"
          label="Published"
          type="date"
          value={post?.publishedOn && isoDate(post.publishedOn)}
          help="Leave empty to keep it as a draft. A later date publishes it on that day."
        />
        <Field name="slug" label="Slug" value={post?.slug} help={id ? undefined : "Leave empty to use the title."} />
        <ImageUpload
          name="cover"
          label="Cover image"
          textLabel="Describe the image"
          images={post?.cover ? [studioImage(post.cover)] : []}
          enabled={storageReady}
        />
        {id && <DeleteButton label="Delete post" action={deletePost.bind(null, id)} />}
      </div>
    </EditForm>
  );
}

export default function Page(props: PageProps<"/studio/posts/[id]">) {
  return (
    <Suspense fallback={<Loading />}>
      <EditPost {...props} />
    </Suspense>
  );
}
