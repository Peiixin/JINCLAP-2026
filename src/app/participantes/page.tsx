import Link from "next/link";
import { createServer } from "@/lib/supabase/server";
import { Participante } from "@/lib/types";
export const revalidate = 60;
export const metadata = { title: "Participantes" };
export default async function Participantes() {
  const sb = await createServer();
  const { data } = await sb.from("participantes").select("*").order("nome");
  const parts = (data ?? []) as Participante[];
  return (<div className="mx-auto max-w-7xl px-4 py-8"><h1 className="mb-6 font-display text-3xl font-black tracking-tight md:text-4xl">Participantes</h1>{parts.length === 0 ? (<p className="card p-8 text-center text-muted">Os participantes serão divulgados em breve.</p>) : (<div className="grid grid-cols-2 gap-2 md:grid-cols-3 lg:grid-cols-4">{parts.map((p) => (<Link key={p.id} href={`/participantes/${p.id}`} className="card px-4 py-3 text-sm card-hover"><p className="truncate font-semibold">{p.nome}</p><p className="text-xs text-muted">{p.turma}</p></Link>))}</div>)}</div>);
}
