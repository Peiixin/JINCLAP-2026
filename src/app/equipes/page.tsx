import Link from "next/link";
import Image from "next/image";
import { createServer } from "@/lib/supabase/server";
import { Equipe } from "@/lib/types";
import { Shield } from "lucide-react";
export const revalidate = 60;
export const metadata = { title: "Equipes" };
export default async function Equipes() {
  const sb = await createServer();
  const { data } = await sb.from("equipes").select("*").order("turma").order("nome");
  const equipes = (data ?? []) as Equipe[];
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="mb-6 font-display text-3xl font-black tracking-tight md:text-4xl">Equipes</h1>
      {equipes.length === 0 ? (<p className="card p-8 text-center text-muted">As equipes serão divulgadas em breve.</p>) : (<div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">{equipes.map((e) => (<Link key={e.id} href={`/equipes/${e.id}`} className="card p-4 card-hover"><div className={`mb-3 flex h-14 w-14 items-center justify-center overflow-hidden rounded-xl ${e.logo_url ? "bg-white shadow-md" : "bg-card-2"}`}>{e.logo_url ? (<Image src={e.logo_url} alt={e.nome} width={56} height={56} className="h-full w-full object-cover" />) : (<Shield className="text-muted" />)}</div><p className="truncate font-bold">{e.nome}</p><p className="text-xs text-muted">{e.turma}</p>{e.slogan && <p className="mt-1 truncate text-xs italic text-muted">“{e.slogan}”</p>}</Link>))}</div>)}
    </div>
  );
}
