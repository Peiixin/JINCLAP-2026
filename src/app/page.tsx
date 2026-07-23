import Link from "next/link";
import { createServer } from "@/lib/supabase/server";
import { JOGO_SELECT, Jogo, Aviso } from "@/lib/types";
import { JogoCard } from "@/components/jogo-card";
import { Countdown } from "@/components/countdown";
import { SectionTitle } from "@/components/ui/section-title";
import { rankingTurmas } from "@/lib/classificacao";
import { Search, Megaphone, Medal, ArrowRight, Trophy } from "lucide-react";
import { LOGO_JINCLAP } from "@/lib/logos";

export const revalidate = 30;

const verTodos = (href: string) => (
  <Link href={href} className="text-sm font-medium text-accent transition-colors duration-200 hover:text-txt">
    Ver todos
  </Link>
);

export default async function Home() {
  const sb = await createServer();
  // Mude a data abaixo para testar diferentes dias (ex: "2026-07-25"). Deixe null para usar a data de hoje.
  const dataTeste: string | null = null; 
  const hoje = dataTeste || new Date().toISOString().slice(0, 10);

  const futsalQuery = await sb.from("modalidades").select("id").ilike("nome", "%futsal%");
  const futsalIds = (futsalQuery.data ?? []).map((m) => m.id);

  const [cfg, aoVivo, proximos, ultimos, finais, avisos, futsalJogos] = await Promise.all([
    sb.from("configuracoes").select("*"),
    sb.from("jogos").select(JOGO_SELECT).eq("status", "em_andamento").order("horario"),
    sb.from("jogos").select(JOGO_SELECT).eq("status", "agendado").gte("data", hoje)
      .order("data").order("horario").limit(6),
    sb.from("jogos").select(JOGO_SELECT).eq("status", "finalizado")
      .order("data", { ascending: false }).order("horario", { ascending: false }).limit(6),
    sb.from("jogos").select(JOGO_SELECT).eq("fase", "final").eq("status", "finalizado"),
    sb.from("avisos").select("*").eq("publicado", true)
      .order("fixado", { ascending: false }).order("created_at", { ascending: false }).limit(4),
    futsalIds.length > 0 ? sb.from("jogos").select(JOGO_SELECT).in("modalidade_id", futsalIds).in("status", ["agendado", "em_andamento"]).gte("data", hoje).order("data").order("horario").limit(6) : Promise.resolve({ data: [] }),
  ]);

  console.log("Futsal Query IDs:", futsalIds);
  console.log("Futsal Jogos Count:", futsalJogos?.data?.length);

  const config = Object.fromEntries((cfg.data ?? []).map((c) => [c.chave, c.valor]));
  const ranking = rankingTurmas((finais.data ?? []) as unknown as Jogo[]).slice(0, 5);

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-6 md:px-6 md:py-10">
      <section className="anim-fade-up relative overflow-hidden rounded-3xl border border-line bg-gradient-to-br from-header via-card to-header p-6 sm:p-10 md:p-14">
        <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-primary/25 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -bottom-28 -left-16 h-72 w-72 rounded-full bg-accent/15 blur-3xl" />
        <div className="relative flex flex-col-reverse items-start gap-8 md:flex-row md:items-center md:justify-between">
        <div className="max-w-2xl">
          <p className="mb-2 text-xs font-extrabold uppercase tracking-[0.25em] text-accent sm:text-sm">
            Jogos Interclasses
          </p>
          <h1 className="mb-3 font-display text-4xl font-black tracking-tight sm:text-5xl md:text-6xl">
            JINCLAP{" "}
            <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              2026
            </span>
          </h1>
          <p className="mb-7 max-w-xl text-sm text-muted sm:text-base">
            Cronograma, resultados, classificações e chaveamentos de todas as
            modalidades — tudo em um só lugar, atualizado em tempo real.
          </p>
          {config.data_inicio && <Countdown alvo={config.data_inicio} />}
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/pesquisa" className="btn-primary">
              <Search size={16} /> Pesquisar nome ou jogo
            </Link>
            <Link href="/jogos" className="btn-ghost">
              Ver todos os jogos <ArrowRight size={16} />
            </Link>
          </div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={LOGO_JINCLAP}
          alt="Logo oficial do JINCLAP 2026"
          className="w-44 shrink-0 self-center rounded-2xl shadow-[0_0_40px_#e1261c40] sm:w-56 md:w-72"
        />
        </div>
      </section>

      {(avisos.data ?? []).length > 0 && (
        <section>
          <SectionTitle>
            <Megaphone size={19} className="text-accent" /> Avisos importantes
          </SectionTitle>
          <div className="grid gap-3 md:grid-cols-2">
            {(avisos.data as Aviso[]).map((a) => (
              <div key={a.id} className="card border-l-4 border-l-accent p-4">
                <p className="font-semibold">{a.titulo}</p>
                <p className="mt-1 text-sm text-muted">{a.mensagem}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <section>
        <SectionTitle action={futsalIds.length > 0 ? verTodos("/jogos?modalidade=" + futsalIds[0]) : undefined}>
          <span className="text-xl">🔥</span> Prioridade: Futsal
        </SectionTitle>
        {(!futsalJogos || (futsalJogos.data ?? []).length === 0) ? (
          <p className="card p-6 text-sm text-muted">Nenhum jogo de Futsal encontrado.</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {(futsalJogos.data as unknown as Jogo[]).map((j) => <JogoCard key={j.id} j={j} />)}
          </div>
        )}
      </section>

      {(aoVivo.data ?? []).length > 0 && (
        <section>
          <SectionTitle>
            <span className="live-dot h-2.5 w-2.5 rounded-full bg-accent" /> Acontecendo agora
          </SectionTitle>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {(aoVivo.data as unknown as Jogo[]).map((j) => <JogoCard key={j.id} j={j} />)}
          </div>
        </section>
      )}

      <section>
        <SectionTitle action={verTodos("/jogos")}>Próximos jogos</SectionTitle>
        {(proximos.data ?? []).length === 0 ? (
          <p className="card p-6 text-sm text-muted">Nenhum jogo agendado no momento.</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {(proximos.data as unknown as Jogo[]).map((j) => <JogoCard key={j.id} j={j} />)}
          </div>
        )}
      </section>

      <section>
        <SectionTitle action={verTodos("/resultados")}>Últimos resultados</SectionTitle>
        {(ultimos.data ?? []).length === 0 ? (
          <p className="card p-6 text-sm text-muted">Ainda não há resultados lançados.</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {(ultimos.data as unknown as Jogo[]).map((j) => <JogoCard key={j.id} j={j} />)}
          </div>
        )}
      </section>

      <section>
        <SectionTitle action={verTodos("/classificacoes")}>
          <Medal size={19} className="text-accent" /> Ranking geral das turmas
        </SectionTitle>
        {ranking.length === 0 ? (
          <p className="card p-6 text-sm text-muted">O ranking aparece assim que as primeiras finais forem disputadas.</p>
        ) : (
          <div className="card divide-y divide-line">
            {ranking.map((r, i) => (
              <div key={r.turma} className="flex items-center gap-4 p-4 transition-colors duration-200 hover:bg-card-2/40">
                <span className={`flex h-9 w-9 items-center justify-center rounded-full font-display text-sm font-extrabold ${i === 0 ? "bg-gradient-to-br from-primary to-accent text-white shadow-[0_0_14px_#ff5a3666]" : "bg-card-2 text-muted"}`}>
                  {i + 1}
                </span>
                <p className="flex-1 font-semibold">{r.turma}</p>
                <span className="flex items-center gap-1 text-sm text-muted"><Trophy size={14} className="text-yellow-400" /> {r.ouro}</span>
                <span className="w-16 text-right font-display font-extrabold tabular-nums text-accent">{r.pontos} pts</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
