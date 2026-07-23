import { createServer } from "@/lib/supabase/server";
import { JOGO_SELECT, Jogo, FASES, STATUS, Modalidade } from "@/lib/types";
import { JogoCard } from "@/components/jogo-card";
export const revalidate = 30;
export const metadata = { title: "Jogos" };
type SP = Promise<Record<string, string | undefined>>;
export default async function Jogos({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const sb = await createServer();
  let q = sb.from("jogos").select(JOGO_SELECT).order("data").order("horario");
  if (sp.data) q = q.eq("data", sp.data);
  if (sp.modalidade) q = q.eq("modalidade_id", sp.modalidade);
  if (sp.fase) q = q.eq("fase", sp.fase);
  if (sp.status) q = q.eq("status", sp.status);
  if (sp.local) q = q.ilike("local", `%${sp.local}%`);
  const [{ data: jogos }, { data: mods }, { data: locais }] = await Promise.all([q, sb.from("modalidades").select("*").order("ordem"), sb.from("jogos").select("local").not("local", "is", null)]);
  let lista = (jogos ?? []) as unknown as Jogo[];
  if (sp.nivel) lista = lista.filter((j) => j.modalidade?.nivel === sp.nivel);
  const niveis = [...new Set(((mods ?? []) as Modalidade[]).map((m) => m.nivel).filter(Boolean))] as string[];
  const locaisUnicos = [...new Set((locais ?? []).map((l) => l.local))].filter(Boolean) as string[];
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="mb-6 font-display text-3xl font-black tracking-tight md:text-4xl">Jogos</h1>
      <form className="card mb-6 grid grid-cols-2 gap-3 p-4 md:grid-cols-6" method="get">
        <input type="date" name="data" defaultValue={sp.data} aria-label="Data" />
        <select name="modalidade" defaultValue={sp.modalidade ?? ""}><option value="">Modalidade</option>{((mods ?? []) as Modalidade[]).map((m) => (<option key={m.id} value={m.id}>{m.nome}</option>))}</select>
        <select name="nivel" defaultValue={sp.nivel ?? ""}><option value="">Nível</option>{niveis.map((n) => <option key={n} value={n}>{n}</option>)}</select>
        <select name="fase" defaultValue={sp.fase ?? ""}><option value="">Fase</option>{Object.entries(FASES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <select name="local" defaultValue={sp.local ?? ""}><option value="">Local</option>{locaisUnicos.map((l) => <option key={l} value={l}>{l}</option>)}</select>
        <select name="status" defaultValue={sp.status ?? ""}><option value="">Status</option>{Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <button className="col-span-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold transition-shadow duration-200 hover:shadow-[0_0_18px_#ff5a3659] md:col-span-6">Filtrar</button>
      </form>
      {lista.length === 0 ? (<p className="card p-8 text-center text-muted">Nenhum jogo encontrado com esses filtros.</p>) : (<div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{lista.map((j) => <JogoCard key={j.id} j={j} />)}</div>)}
    </div>
  );
}
