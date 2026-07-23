import { notFound } from "next/navigation";
import Link from "next/link";
import { createServer } from "@/lib/supabase/server";
import { JOGO_SELECT, Jogo, Participante, Modalidade, Equipe } from "@/lib/types";
import { JogoCard } from "@/components/jogo-card";
export const revalidate = 30;
export default async function ParticipantePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const sb = await createServer();
  const { data: p } = await sb.from("participantes").select("*").eq("id", id).single<Participante>();
  if (!p) notFound();
  const [{ data: mods }, { data: equipesData }] = await Promise.all([sb.from("participante_modalidades").select("modalidade:modalidades(*)").eq("participante_id", id), sb.from("equipe_integrantes").select("capitao, equipe:equipes(*)").eq("participante_id", id)]);
  const equipes = ((equipesData ?? []) as unknown as { capitao: boolean; equipe: Equipe | null }[]).filter((e) => e.equipe);
  const eqIds = equipes.map((e) => e.equipe!.id);
  const filtros = [`participante_a_id.eq.${id}`, `participante_b_id.eq.${id}`, ...eqIds.flatMap((eid) => [`equipe_a_id.eq.${eid}`, `equipe_b_id.eq.${eid}`])];
  const { data: jogosData } = await sb.from("jogos").select(JOGO_SELECT).or(filtros.join(",")).order("data").order("horario");
  const jogos = (jogosData ?? []) as unknown as Jogo[];
  const modalidades = [...((mods ?? []) as unknown as { modalidade: Modalidade | null }[]).filter((m) => m.modalidade).map((m) => m.modalidade!.nome), ...new Set(jogos.filter((j) => j.equipe_a_id || j.equipe_b_id).map((j) => j.modalidade?.nome).filter(Boolean) as string[])];
  const modsUnicas = [...new Set(modalidades)];
  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-8">
      <div className="card p-6"><h1 className="font-display text-3xl font-black tracking-tight md:text-4xl">{p.nome}</h1><p className="text-muted">{p.turma}</p>{modsUnicas.length > 0 && (<div className="mt-3 flex flex-wrap gap-2">{modsUnicas.map((m) => (<span key={m} className="badge border border-line bg-card-2">{m}</span>))}</div>)}</div>
      {equipes.length > 0 && (<section><h2 className="mb-3 section-title text-lg font-bold md:text-xl">Equipes</h2><div className="grid grid-cols-2 gap-2 md:grid-cols-4">{equipes.map((e) => (<Link key={e.equipe!.id} href={`/equipes/${e.equipe!.id}`} className="card px-3 py-2 text-sm card-hover"><p className="truncate font-semibold">{e.equipe!.nome}{e.capitao ? " ©" : ""}</p><p className="text-xs text-muted">{e.equipe!.turma}</p></Link>))}</div></section>)}
      <section><h2 className="mb-4 section-title text-lg font-bold md:text-xl">Jogos e resultados</h2>{jogos.length === 0 ? (<p className="card p-6 text-sm text-muted">Sem jogos cadastrados ainda.</p>) : (<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{jogos.map((j) => <JogoCard key={j.id} j={j} />)}</div>)}</section>
    </div>
  );
}
