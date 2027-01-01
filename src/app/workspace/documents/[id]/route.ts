import { workspaceIdentity } from "../../../../lib/workspace/session";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const identity = await workspaceIdentity();
  if (!identity || !["admin","client"].includes(identity.access ?? "")) return new Response(null,{status:404});
  const { id } = await params;
  if (!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id)) return new Response(null,{status:404});
  const { data, error } = await identity.db.from("documents").select("object_name").eq("id",id).single();
  if (error || !data) return new Response(null,{status:404});
  const { data: file, error: storageError } = await identity.db.storage.from("workspace-documents").download(data.object_name);
  if (storageError || !file) return new Response(null,{status:404});
  const extension = data.object_name.split(".").at(-1);
  return new Response(file.stream(),{headers:{
    "Content-Type":"application/octet-stream",
    "Content-Disposition":`attachment; filename="bodrock-document.${extension}"`,
    "Cache-Control":"private, no-store",
    "X-Content-Type-Options":"nosniff",
  }});
}
