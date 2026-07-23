import Link from "next/link";
import { createServer } from "@/lib/supabase/server";
import { Modalidade } from "@/lib/types";
import { Users, User } from "lucide-react";
export const revalidate = 60;
export const metadata = { title: "Modalidades" };
export default async function Modalidades() {
  const sb = await createServer();
  const { data } = await sb.from("modalidades").select("*").order("ordem");
  const mods = (data ?? []) as Modalidade[];
  const individuais = mods.filter((m) => m.tipo === "individual"); const coletivas = mods.filter((m) => m.tipo === "coletiva");
  const Grid = ({ itens }: { itens: Modalidade[] }) => (<div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">{itens.map((m) => (<Link key={m.id} href={`/modalidades/${m.slug}`} className="card card-hover p-4 transition-colors"><p className="font-bold">{m.nome}</p><p className="mt-1 text-xs text-muted">{m.tipo === "individual" ? "Individual" : "Coletiva"}</p></Link>))}</div>);
  return (<div className="mx-auto max-w-7xl space-y-10 px-4 py-8"><h1 className="font-display text-3xl font-black tracking-tight md:text-4xl">Modalidades</h1><section><h2 className="mb-4 section-title text-lg font-bold md:text-xl"><Users size={20} className="text-accent" /> Coletivas</h2><Grid itens={coletivas} /></section><section><h2 className="mb-4 section-title text-lg font-bold md:text-xl"><User size={20} className="text-accent" /> Individuais</h2><Grid itens={individuais} /></section></div>);
}
