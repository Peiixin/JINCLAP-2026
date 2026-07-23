import { createServer } from "@/lib/supabase/server";
import { JOGO_SELECT, Jogo, Modalidade } from "@/lib/types";
import { calcularClassificacao, rankingTurmas } from "@/lib/classificacao";
import { TabelaClassificacao } from "@/components/tabela-classificacao";
import { Medal, Trophy } from "lucide-react";
export const revalidate = 30;
export const metadata = { title: "Classificações" };
export default async function Classificacoes() {
  const sb = await createServer();
  const [{ data: jogosData }, { data: modsData }] = await Promise.all([sb.from("jogos").select(JOGO_SELECT), sb.from("modalidades").select("*").order("ordem")]);
  const jogos = (jogosData ?? []) as unknown as Jogo[];
  const mods = (modsData ?? []) as Modalidade[];
  const ranking = rankingTurmas(jogos.filter((j) => j.fase === "final"));
  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-8">
      <h1 className="font-display text-3xl font-black tracking-tight md:text-4xl">Classificações</h1>
      <section><h2 className="mb-4 section-title text-lg font-bold md:text-xl"><Medal size={20} className="text-accent" /> Ranking geral das turmas</h2>{ranking.length === 0 ? (<p className="card p-6 text-sm text-muted">O ranking geral aparece assim que as primeiras finais forem disputadas. Cada título vale 100 pontos e cada vice, 60.</p>) : (<div className="card overflow-x-auto"><table className="w-full min-w-[28rem] text-sm"><thead><tr className="border-b border-line bg-card-2/60 text-left text-[0.7rem] uppercase tracking-wider text-muted"><th className="px-4 py-2.5">#</th><th className="px-2 py-2.5">Turma</th><th className="px-2 py-2.5 text-center">🥇 Ouro</th><th className="px-2 py-2.5 text-center">🥈 Prata</th><th className="px-2 py-2.5 text-right">Pontos</th></tr></thead><tbody className="divide-y divide-line">{ranking.map((r, i) => (<tr key={r.turma} className="transition-colors duration-200 hover:bg-card-2/50"><td className="px-4 py-2.5 font-bold">{i + 1}</td><td className="px-2 py-2.5"><span className="font-semibold">{r.turma}</span>{r.titulos.length > 0 && (<span className="ml-2 text-xs text-muted"><Trophy size={12} className="mr-1 inline text-yellow-400" />{r.titulos.join(", ")}</span>)}</td><td className="px-2 py-2.5 text-center tabular-nums">{r.ouro}</td><td className="px-2 py-2.5 text-center tabular-nums">{r.prata}</td><td className="px-2 py-2.5 text-right font-extrabold tabular-nums text-accent">{r.pontos}</td></tr>))}</tbody></table></div>)}</section>
      <section className="space-y-6"><h2 className="section-title text-lg font-bold md:text-xl">Por modalidade</h2>{mods.map((m) => { const jm = jogos.filter((j) => j.modalidade_id === m.id && j.fase === "classificatoria"); if (jm.length === 0) return null; const grupos = [...new Set(jm.filter((j) => j.grupo).map((j) => j.grupo!))].sort(); return (<div key={m.id}><h3 className="mb-3 font-bold text-accent">{m.nome}</h3>{grupos.length > 0 ? (<div className="grid gap-4 lg:grid-cols-2">{grupos.map((g) => (<TabelaClassificacao key={g} titulo={`Grupo ${g}`} linhas={calcularClassificacao(jm.filter((j) => j.grupo === g))} />))}</div>) : (<TabelaClassificacao linhas={calcularClassificacao(jm)} />)}</div>); })}</section>
    </div>
  );
}
