import { createServer } from "@/lib/supabase/server";
import { JOGO_SELECT, Jogo, Modalidade } from "@/lib/types";
import { Bracket } from "@/components/bracket";
export const revalidate = 30;
export const metadata = { title: "Chaveamentos" };
export default async function Chaveamentos() {
  const sb = await createServer();
  const [{ data: jogosData }, { data: modsData }] = await Promise.all([sb.from("jogos").select(JOGO_SELECT).neq("fase", "classificatoria").order("numero"), sb.from("modalidades").select("*").order("ordem")]);
  const jogos = (jogosData ?? []) as unknown as Jogo[];
  const mods = ((modsData ?? []) as Modalidade[]).filter((m) => jogos.some((j) => j.modalidade_id === m.id));
  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-8">
      <h1 className="font-display text-3xl font-black tracking-tight md:text-4xl">Chaveamentos</h1>
      {mods.length === 0 ? (<p className="card p-8 text-center text-muted">Os chaveamentos são gerados automaticamente após a fase classificatória de cada modalidade.</p>) : (mods.map((m) => (<section key={m.id}><h2 className="mb-4 section-title text-lg font-bold md:text-xl">{m.nome}</h2><Bracket jogos={jogos.filter((j) => j.modalidade_id === m.id)} /></section>)))}
    </div>
  );
}
