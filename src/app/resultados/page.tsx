import { createServer } from "@/lib/supabase/server";
import { JOGO_SELECT, Jogo, ladoNome, ladoTurma } from "@/lib/types";
import { JogoCard } from "@/components/jogo-card";
import { Trophy } from "lucide-react";
export const revalidate = 30;
export const metadata = { title: "Resultados" };
export default async function Resultados() {
  const sb = await createServer();
  const { data } = await sb.from("jogos").select(JOGO_SELECT).eq("status", "finalizado").order("data", { ascending: false }).order("horario", { ascending: false });
  const jogos = (data ?? []) as unknown as Jogo[];
  const finais = jogos.filter((j) => j.fase === "final" && j.placar_a != null && j.placar_b != null);
  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-8">
      <h1 className="font-display text-3xl font-black tracking-tight md:text-4xl">Resultados</h1>
      {finais.length > 0 && (<section><h2 className="mb-4 section-title text-lg font-bold md:text-xl"><Trophy size={20} className="text-yellow-400" /> Campeões</h2><div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{finais.map((j) => { const ladoCampeao = j.placar_a! >= j.placar_b! ? "A" : "B"; const ladoVice = ladoCampeao === "A" ? "B" : "A"; return (<div key={j.id} className="card border-yellow-400/30 p-4"><p className="mb-2 text-xs font-semibold text-accent">{j.modalidade?.nome}</p><p className="text-lg font-bold text-yellow-400">🏆 {ladoNome(j, ladoCampeao)}</p><p className="text-xs text-muted">{ladoTurma(j, ladoCampeao)}</p><p className="mt-2 text-sm text-muted">🥈 Vice: {ladoNome(j, ladoVice)} · {j.placar_a} × {j.placar_b}</p></div>); })}</div></section>)}
      <section><h2 className="mb-4 section-title text-lg font-bold md:text-xl">Jogos finalizados</h2>{jogos.length === 0 ? (<p className="card p-8 text-center text-muted">Ainda não há resultados lançados.</p>) : (<div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{jogos.map((j) => <JogoCard key={j.id} j={j} />)}</div>)}</section>
    </div>
  );
}
