import { connection } from "next/server";
import { getResume, resumePdf } from "@/lib/resume";

export async function GET() {
  await connection(); // dibuat saat diminta, bukan saat build
  const resume = await getResume();
  const filename = `${resume.name.replace(/[^A-Za-z0-9]+/g, "-")}-Resume.pdf`;
  return new Response(Buffer.from(await resumePdf(resume)), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
