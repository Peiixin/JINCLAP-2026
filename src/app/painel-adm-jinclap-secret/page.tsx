import { createServer } from "@/lib/supabase/server";
import { JOGO_SELECT, Jogo } from "@/lib/types";
import { JogoCard } from "@/components/jogo-card";
export const dynamic = "force-dynamic";
export default async function Dashboard() {
  const sb = await createServer();
  const hoje = new Date().toISOString().slice(0, 10);
  const [total, jHoje, andamento, finalizados, equipes, participantes, proximos, ultimos] = await Promise.all([
    sb.from("jogos").select("id", { count: "exact", head: true }),
    sb.from("jogos").select("id", { count: "exact", head: true }).eq("data", hoje),
    sb.from("jogos").select("id", { count: "exact", head: true }).eq("status", "em_andamento"),
    sb.from("jogos").select("id", { count: "exact", head: true }).eq("status", "finalizado"),
    sb.from("equipes").select("id", { count: "exact", head: true }),
    sb.from("participantes").select("id", { count: "exact", head: true }),
    sb.from("jogos").select(JOGO_SELECT).eq("status", "agendado").gte("data", hoje).order("data").order("horario").limit(4),
    sb.from("jogos").select(JOGO_SELECT).eq("status", "finalizado").order("data", { ascending: false }).limit(4),
  ]);
  const cards = [{ rotulo: "Total de jogos", valor: total.count ?? 0 },{ rotulo: "Jogos hoje", valor: jHoje.count ?? 0 },{ rotulo: "Em andamento", valor: andamento.count ?? 0 },{ rotulo: "Finalizados", valor: finalizados.count ?? 0 },{ rotulo: "Equipes", valor: equipes.count ?? 0 },{ rotulo: "Participantes", valor: participantes.count ?? 0 }];
  return (<div className="space-y-8"><h1 className="font-display text-2xl font-black">Dashboard</h1><div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">{cards.map((c) => (<div key={c.rotulo} className="card p-4 text-center"><p className="glow-text font-display text-3xl font-black text-accent">{c.valor}</p><p className="mt-1 text-xs text-muted">{c.rotulo}</p></div>))}</div><section><h2 className="section-title mb-3 text-lg font-bold">Próximos confrontos</h2><div className="grid gap-3 md:grid-cols-2">{((proximos.data ?? []) as unknown as Jogo[]).map((j) => <JogoCard key={j.id} j={j} />)}</div></section><section><h2 className="section-title mb-3 text-lg font-bold">Últimos resultados</h2><div className="grid gap-3 md:grid-cols-2">{((ultimos.data ?? []) as unknown as Jogo[]).map((j) => <JogoCard key={j.id} j={j} />)}</div></section></div>);
}
