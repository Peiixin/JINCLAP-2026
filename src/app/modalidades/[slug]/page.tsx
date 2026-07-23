import { notFound } from "next/navigation";
import { createServer } from "@/lib/supabase/server";
import { JOGO_SELECT, Jogo, Modalidade } from "@/lib/types";
import { JogoCard } from "@/components/jogo-card";
import { Bracket } from "@/components/bracket";
import { TabelaClassificacao } from "@/components/tabela-classificacao";
import { calcularClassificacao } from "@/lib/classificacao";
export const revalidate = 30;
export default async function ModalidadePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const sb = await createServer();
  const { data: mod } = await sb.from("modalidades").select("*").eq("slug", slug).single<Modalidade>();
  if (!mod) notFound();
  const [{ data: jogosData }, { data: equipesMod }, { data: partsMod }] = await Promise.all([
    sb.from("jogos").select(JOGO_SELECT).eq("modalidade_id", mod.id).order("data").order("horario"),
    sb.from("equipe_modalidades").select("grupo, equipe:equipes(*)").eq("modalidade_id", mod.id),
    sb.from("participante_modalidades").select("grupo, participante:participantes(*)").eq("modalidade_id", mod.id),
  ]);
  const jogos = (jogosData ?? []) as unknown as Jogo[];
  const grupos = [...new Set(jogos.filter((j) => j.grupo).map((j) => j.grupo!))].sort();
  const classificatorios = jogos.filter((j) => j.fase === "classificatoria");
  const mata = jogos.filter((j) => j.fase !== "classificatoria");
  type Inscrito = { grupo: string | null; nome: string; turma: string; id: string };
  const inscritos: Inscrito[] = [
    ...((equipesMod ?? []) as unknown as { grupo: string | null; equipe: { id: string; nome: string; turma: string } | null }[]).filter((e) => e.equipe).map((e) => ({ grupo: e.grupo, ...e.equipe! })),
    ...((partsMod ?? []) as unknown as { grupo: string | null; participante: { id: string; nome: string; turma: string } | null }[]).filter((p) => p.participante).map((p) => ({ grupo: p.grupo, ...p.participante! })),
  ];
  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-8">
      <div><p className="text-sm font-semibold uppercase tracking-widest text-accent">{mod.tipo === "individual" ? "Modalidade individual" : "Modalidade coletiva"}</p><h1 className="font-display text-3xl font-black tracking-tight md:text-4xl">{mod.nome}</h1></div>
      {inscritos.length > 0 && (<section><h2 className="mb-4 section-title text-lg font-bold md:text-xl">Participantes</h2><div className="grid grid-cols-2 gap-2 md:grid-cols-4">{inscritos.map((i) => (<div key={i.id} className="card px-3 py-2 text-sm"><p className="truncate font-semibold">{i.nome}</p><p className="text-xs text-muted">{i.turma}{i.grupo ? ` · Grupo ${i.grupo}` : ""}</p></div>))}</div></section>)}
      {grupos.length > 0 && (<section><h2 className="mb-4 section-title text-lg font-bold md:text-xl">Classificação</h2><div className="grid gap-4 lg:grid-cols-2">{grupos.map((g) => (<TabelaClassificacao key={g} titulo={`Grupo ${g}`} linhas={calcularClassificacao(classificatorios.filter((j) => j.grupo === g))} />))}</div></section>)}
      {grupos.length === 0 && classificatorios.length > 0 && (<section><h2 className="mb-4 section-title text-lg font-bold md:text-xl">Classificação</h2><TabelaClassificacao linhas={calcularClassificacao(classificatorios)} /></section>)}
      {mata.length > 0 && (<section><h2 className="mb-4 section-title text-lg font-bold md:text-xl">Chaveamento</h2><Bracket jogos={mata} /></section>)}
      <section><h2 className="mb-4 section-title text-lg font-bold md:text-xl">Calendário e resultados</h2>{jogos.length === 0 ? (<p className="card p-6 text-sm text-muted">Os jogos desta modalidade ainda serão divulgados.</p>) : (<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{jogos.map((j) => <JogoCard key={j.id} j={j} />)}</div>)}</section>
    </div>
  );
}
