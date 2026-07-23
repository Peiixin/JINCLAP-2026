import { notFound } from "next/navigation";
import Image from "next/image";
import { createServer } from "@/lib/supabase/server";
import { JOGO_SELECT, Jogo, Equipe, Modalidade, Participante } from "@/lib/types";
import { JogoCard } from "@/components/jogo-card";
import { Shield, Crown } from "lucide-react";
export const revalidate = 30;
export default async function EquipePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const sb = await createServer();
  const { data: equipe } = await sb.from("equipes").select("*").eq("id", id).single<Equipe>();
  if (!equipe) notFound();
  const [{ data: jogosData }, { data: mods }, { data: integrantes }] = await Promise.all([
    sb.from("jogos").select(JOGO_SELECT).or(`equipe_a_id.eq.${id},equipe_b_id.eq.${id}`).order("data").order("horario"),
    sb.from("equipe_modalidades").select("grupo, modalidade:modalidades(*)").eq("equipe_id", id),
    sb.from("equipe_integrantes").select("capitao, participante:participantes(*)").eq("equipe_id", id),
  ]);
  const jogos = (jogosData ?? []) as unknown as Jogo[];
  const fin = jogos.filter((j) => j.status === "finalizado" && j.placar_a != null && j.placar_b != null);
  const vit = fin.filter((j) => (j.equipe_a_id === id && j.placar_a! > j.placar_b!) || (j.equipe_b_id === id && j.placar_b! > j.placar_a!)).length;
  const emp = fin.filter((j) => j.placar_a === j.placar_b).length;
  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-8">
      <div className="card flex flex-wrap items-center gap-5 p-6">
        <div className={`flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl ${equipe.logo_url ? "bg-white shadow-md" : "bg-card-2"}`}>{equipe.logo_url ? (<Image src={equipe.logo_url} alt={equipe.nome} width={80} height={80} className="h-full w-full object-cover" />) : (<Shield size={36} className="text-muted" />)}</div>
        <div className="flex-1"><h1 className="font-display text-3xl font-black tracking-tight md:text-4xl">{equipe.nome}</h1><p className="text-muted">{equipe.turma}</p>{equipe.slogan && <p className="mt-1 italic text-accent">“{equipe.slogan}”</p>}</div>
        <div className="flex gap-6 text-center"><div><p className="text-2xl font-black text-accent">{vit}</p><p className="text-xs text-muted">Vitórias</p></div><div><p className="text-2xl font-black">{emp}</p><p className="text-xs text-muted">Empates</p></div><div><p className="text-2xl font-black text-red-400">{fin.length - vit - emp}</p><p className="text-xs text-muted">Derrotas</p></div></div>
      </div>
      {(mods ?? []).length > 0 && (<section><h2 className="mb-3 section-title text-lg font-bold md:text-xl">Modalidades disputadas</h2><div className="flex flex-wrap gap-2">{((mods ?? []) as unknown as { grupo: string | null; modalidade: Modalidade | null }[]).map((m) => m.modalidade ? (<span key={m.modalidade.id} className="badge border border-line bg-card">{m.modalidade.nome}{m.grupo ? ` · Grupo ${m.grupo}` : ""}</span>) : null)}</div></section>)}
      {(integrantes ?? []).length > 0 && (<section><h2 className="mb-3 section-title text-lg font-bold md:text-xl">Integrantes</h2><div className="grid grid-cols-2 gap-2 md:grid-cols-4">{((integrantes ?? []) as unknown as { capitao: boolean; participante: Participante | null }[]).map((i) => i.participante ? (<div key={i.participante.id} className="card flex items-center gap-2 px-3 py-2 text-sm">{i.capitao && <Crown size={14} className="shrink-0 text-yellow-400" />}<div className="min-w-0"><p className="truncate font-semibold">{i.participante.nome}</p><p className="text-xs text-muted">{i.participante.turma}</p></div></div>) : null)}</div></section>)}
      <section><h2 className="mb-4 section-title text-lg font-bold md:text-xl">Jogos</h2>{jogos.length === 0 ? (<p className="card p-6 text-sm text-muted">Sem jogos cadastrados ainda.</p>) : (<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{jogos.map((j) => <JogoCard key={j.id} j={j} />)}</div>)}</section>
    </div>
  );
}
