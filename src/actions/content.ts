"use server";
import { Prisma } from "@prisma/client";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getDb } from "@/lib/db";
import {
  certificationSchema,
  educationSchema,
  experienceSchema,
  parseForm,
  postSchema,
  profileSchema,
  projectSchema,
  type FormState,
} from "@/lib/forms";
import { requireOwner } from "@/lib/session";

// Action bisa dipanggil langsung lewat HTTP, jadi id dan isi form selalu diperiksa di sini.
const recordId = z.uuid().nullable();

type Images = { id: string; text: string }[];
type Tx = Prisma.TransactionClient;
class ImageMissing extends Error {}

/** Hanya gambar yang sudah selesai diperiksa boleh dipakai */
async function checkImages(tx: Tx, images: Images) {
  const ready = await tx.media.count({ where: { id: { in: images.map((i) => i.id) }, status: "ready" } });
  if (ready !== images.length) throw new ImageMissing();
}

/** Untuk cover dan foto: simpan deskripsinya, lalu kembalikan id atau null */
async function attachImage(tx: Tx, images: Images) {
  await checkImages(tx, images);
  const [image] = images;
  if (!image) return null;
  await tx.media.update({ where: { id: image.id }, data: { alt: image.text } });
  return image.id;
}

/** Menjalankan penyimpanan dan menerjemahkan error yang bisa diperbaiki pemilik */
async function write(run: (tx: Tx) => Promise<unknown>, imageField: string): Promise<FormState> {
  try {
    await getDb().$transaction(run);
    return { saved: Date.now() };
  } catch (error) {
    if (error instanceof ImageMissing) {
      return { errors: { [imageField]: "An image is no longer available. Remove it and upload it again." } };
    }
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002") return { errors: { slug: "Another entry already uses this slug" } };
      if (error.code === "P2025") return { errors: { form: "This entry no longer exists." } };
    }
    console.error(error);
    return { errors: { form: "It couldn’t be saved. Your text is still here, so try again." } };
  }
}

export async function savePost(id: string | null, _: FormState, form: FormData): Promise<FormState> {
  await requireOwner();
  const where = recordId.parse(id);
  const { data, errors } = parseForm(postSchema, form);
  if (errors) return { errors };
  const result = await write(async (tx) => {
    const { cover, ...fields } = data;
    const post = { ...fields, coverMediaId: await attachImage(tx, cover) };
    return where ? tx.post.update({ where: { id: where }, data: post }) : tx.post.create({ data: post });
  }, "cover");
  if (result.errors) return result;
  updateTag("posts");
  if (!where) redirect("/studio");
  return result;
}

export async function deletePost(id: string) {
  await requireOwner();
  await getDb().post.deleteMany({ where: { id: z.uuid().parse(id) } });
  updateTag("posts");
  redirect("/studio");
}

export async function saveProject(id: string | null, _: FormState, form: FormData): Promise<FormState> {
  await requireOwner();
  const where = recordId.parse(id);
  const { data, errors } = parseForm(projectSchema, form);
  if (errors) return { errors };
  const result = await write(async (tx) => {
    const { screenshots, ...fields } = data;
    await checkImages(tx, screenshots);
    const { id: projectId } = where
      ? await tx.project.update({ where: { id: where }, data: fields })
      : await tx.project.create({ data: fields });
    await tx.projectScreenshot.deleteMany({ where: { projectId } });
    await tx.projectScreenshot.createMany({
      data: screenshots.map(({ id, text }, i) => ({ projectId, mediaId: id, caption: text, position: i + 1 })),
    });
  }, "screenshots");
  if (result.errors) return result;
  updateTag("projects");
  if (!where) redirect("/studio/projects");
  return result;
}

export async function deleteProject(id: string) {
  await requireOwner();
  await getDb().project.deleteMany({ where: { id: z.uuid().parse(id) } });
  updateTag("projects");
  redirect("/studio/projects");
}

export async function saveExperience(id: string | null, _: FormState, form: FormData): Promise<FormState> {
  await requireOwner();
  const where = recordId.parse(id);
  const { data, errors } = parseForm(experienceSchema, form);
  if (errors) return { errors };
  const result = await write(
    (tx) => (where ? tx.experience.update({ where: { id: where }, data }) : tx.experience.create({ data })),
    "form",
  );
  if (result.errors) return result;
  updateTag("experiences");
  if (!where) redirect("/studio/experience");
  return result;
}

export async function deleteExperience(id: string) {
  await requireOwner();
  await getDb().experience.deleteMany({ where: { id: z.uuid().parse(id) } });
  updateTag("experiences");
  redirect("/studio/experience");
}

export async function saveEducation(id: string | null, _: FormState, form: FormData): Promise<FormState> {
  await requireOwner();
  const where = recordId.parse(id);
  const { data, errors } = parseForm(educationSchema, form);
  if (errors) return { errors };
  const result = await write(
    (tx) => (where ? tx.education.update({ where: { id: where }, data }) : tx.education.create({ data })),
    "form",
  );
  if (result.errors) return result;
  updateTag("educations");
  if (!where) redirect("/studio/education");
  return result;
}

export async function deleteEducation(id: string) {
  await requireOwner();
  await getDb().education.deleteMany({ where: { id: z.uuid().parse(id) } });
  updateTag("educations");
  redirect("/studio/education");
}

export async function saveCertification(id: string | null, _: FormState, form: FormData): Promise<FormState> {
  await requireOwner();
  const where = recordId.parse(id);
  const { data, errors } = parseForm(certificationSchema, form);
  if (errors) return { errors };
  const result = await write(
    (tx) => (where ? tx.certification.update({ where: { id: where }, data }) : tx.certification.create({ data })),
    "form",
  );
  if (result.errors) return result;
  updateTag("certifications");
  if (!where) redirect("/studio/certifications");
  return result;
}

export async function deleteCertification(id: string) {
  await requireOwner();
  await getDb().certification.deleteMany({ where: { id: z.uuid().parse(id) } });
  updateTag("certifications");
  redirect("/studio/certifications");
}

export async function saveProfile(_: FormState, form: FormData): Promise<FormState> {
  await requireOwner();
  const { data, errors } = parseForm(profileSchema, form);
  if (errors) return { errors };
  const result = await write(async (tx) => {
    const photoMediaId = await attachImage(tx, data.photo);
    await tx.profile.update({ where: { id: 1 }, data: { ...data.profile, photoMediaId } });
    await tx.skillGroup.deleteMany();
    await tx.skillGroup.createMany({ data: data.skills });
  }, "photo");
  if (!result.errors) updateTag("profile");
  return result;
}
