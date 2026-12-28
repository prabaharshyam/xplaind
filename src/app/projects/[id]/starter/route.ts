// CP-2: a flagship capstone's starter kit as a .zip, made once at build time.
import { acceptanceFor, getProject, getProjects } from "@/lib/content";
import { starterFiles } from "@/lib/projects/starter";
import { zip } from "@/lib/projects/zip";
import { siteUrl } from "@/lib/site";

export function generateStaticParams() {
  return getProjects()
    .filter((p) => acceptanceFor(p.id).length)
    .map((p) => ({ id: p.id }));
}

export async function GET(_: Request, { params }: RouteContext<"/projects/[id]/starter">) {
  const p = getProject((await params).id);
  const acceptance = p ? acceptanceFor(p.id) : [];
  if (!p || !acceptance.length) return new Response("Not found", { status: 404 });
  const files = starterFiles(p, acceptance, siteUrl()).map((f) => ({ ...f, path: `${p.id}/${f.path}` }));
  return new Response(new Uint8Array(zip(files)), {
    headers: { "Content-Type": "application/zip", "Content-Disposition": `attachment; filename="${p.id}-starter.zip"` },
  });
}
