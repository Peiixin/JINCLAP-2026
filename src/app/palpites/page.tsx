"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import { JOGO_SELECT, Jogo, ladoNome, ladoTurma, fmtData, fmtHora } from "@/lib/types";
import { EntrarGoogle, SairBtn } from "@/components/auth-google";
import { SectionTitle } from "@/components/ui/section-title";
import { Vote, Clock, MapPin, CheckCircle2, Users } from "lucide-react";

type Contagem = Record<string, { a: number; b: number }>;
type MeuVoto = Record<string, "A" | "B">;

// só faz sentido palpitar quando os dois lados já são times/pessoas de verdade
function ladosDefinidos(j: Jogo) {
  const a = j.equipe_a || j.participante_a;
  const b = j.equipe_b || j.participante_b;
  return Boolean(a && b);
}

export default function Palpites() {
  const sb = useMemo(() => createClient(), []);
  const [user, setUser] = useState<User | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [jogos, setJogos] = useState<Jogo[]>([]);
  const [contagem, setContagem] = useState<Contagem>({});
  const [meusVotos, setMeusVotos] = useState<MeuVoto>({});
  const [salvando, setSalvando] = useState<string | null>(null);

  const carregarContagem = useCallback(async () => {
    const { data } = await sb.rpc("palpites_contagem");
    const mapa: Contagem = {};
    for (const r of (data ?? []) as { jogo_id: string; votos_a: number; votos_b: number }[]) {
      mapa[r.jogo_id] = { a: Number(r.votos_a), b: Number(r.votos_b) };
    }
    setContagem(mapa);
  }, [sb]);

  const carregarMeusVotos = useCallback(async (uid: string | null) => {
    if (!uid) { setMeusVotos({}); return; }
    const { data } = await sb.from("palpites").select("jogo_id, lado").eq("user_id", uid);
    const mapa: MeuVoto = {};
    for (const r of (data ?? []) as { jogo_id: string; lado: "A" | "B" }[]) mapa[r.jogo_id] = r.lado;
    setMeusVotos(mapa);
  }, [sb]);

  useEffect(() => {
    (async () => {
      const { data: { user: u } } = await sb.auth.getUser();
      setUser(u);
      const { data } = await sb.from("jogos").select(JOGO_SELECT)
        .eq("status", "agendado").order("data").order("horario");
      const lista = ((data ?? []) as unknown as Jogo[]).filter(ladosDefinidos);
      setJogos(lista);
      await Promise.all([carregarContagem(), carregarMeusVotos(u?.id ?? null)]);
      setCarregando(false);
    })();
  }, [sb, carregarContagem, carregarMeusVotos]);

  async function votar(jogo: Jogo, lado: "A" | "B") {
    if (!user) return;
    if (meusVotos[jogo.id] === lado) return;
    setSalvando(jogo.id);
    const { error } = await sb.from("palpites").upsert(
      { jogo_id: jogo.id, user_id: user.id, lado },
      { onConflict: "jogo_id,user_id" }
    );
    if (!error) {
      setMeusVotos((prev) => ({ ...prev, [jogo.id]: lado }));
      await carregarContagem();
    }
    setSalvando(null);
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-8">
      <div>
        <h1 className="font-display text-3xl font-black tracking-tight md:text-4xl">Palpites da torcida</h1>
        <p className="mt-2 max-w-2xl text-muted">
          Vote em quem você acha que vai ganhar cada jogo. A barra mostra o que a torcida toda está palpitando.
          Cada conta Google vale um voto por jogo, e o palpite fecha quando a partida começa.
        </p>
      </div>

      {/* barra de login */}
      {!carregando && (
        user ? (
          <div className="card flex flex-wrap items-center justify-between gap-3 p-4">
            <p className="flex items-center gap-2 text-sm">
              <CheckCircle2 size={16} className="text-green-400" />
              Você está logado como <span className="font-semibold">{user.email}</span>
            </p>
            <SairBtn />
          </div>
        ) : (
          <div className="card flex flex-col items-center gap-4 p-6 text-center">
            <Vote size={30} className="text-accent" />
            <div>
              <p className="font-display text-lg font-bold">Entre para palpitar</p>
              <p className="mt-1 text-sm text-muted">Você pode ver os palpites da torcida sem login. Para votar, entre com sua conta Google.</p>
            </div>
            <EntrarGoogle next="/palpites" />
          </div>
        )
      )}

      {carregando ? (
        <p className="card p-8 text-center text-muted">Carregando jogos…</p>
      ) : jogos.length === 0 ? (
        <p className="card p-8 text-center text-muted">Não há jogos abertos para palpite no momento. Volte quando os próximos jogos forem agendados!</p>
      ) : (
        <section className="space-y-4">
          <SectionTitle>
            <Vote size={19} className="text-accent" /> Jogos abertos para palpite
          </SectionTitle>
          <div className="grid gap-4 md:grid-cols-2">
            {jogos.map((j) => (
              <PalpiteCard
                key={j.id}
                j={j}
                votos={contagem[j.id] ?? { a: 0, b: 0 }}
                meuVoto={meusVotos[j.id] ?? null}
                logado={Boolean(user)}
                salvando={salvando === j.id}
                onVotar={votar}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function PalpiteCard({
  j, votos, meuVoto, logado, salvando, onVotar,
}: {
  j: Jogo;
  votos: { a: number; b: number };
  meuVoto: "A" | "B" | null;
  logado: boolean;
  salvando: boolean;
  onVotar: (j: Jogo, lado: "A" | "B") => void;
}) {
  const total = votos.a + votos.b;
  const pct = (n: number) => (total === 0 ? 0 : Math.round((n / total) * 100));
  const pa = pct(votos.a);
  const pb = total === 0 ? 0 : 100 - pa;

  const Lado = ({ lado }: { lado: "A" | "B" }) => {
    const nome = ladoNome(j, lado);
    const turma = ladoTurma(j, lado);
    const logo = lado === "A" ? j.equipe_a?.logo_url : j.equipe_b?.logo_url;
    const votado = meuVoto === lado;
    const p = lado === "A" ? pa : pb;
    return (
      <button
        onClick={() => onVotar(j, lado)}
        disabled={!logado || salvando}
        aria-pressed={votado}
        aria-label={`Palpitar ${nome}`}
        className={`group relative w-full overflow-hidden rounded-xl border p-3 text-left transition-all duration-200 ${
          votado ? "border-accent bg-accent/10 shadow-[0_0_16px_#ff5a3640]" : "border-line bg-card-2/50"
        } ${logado ? "hover:border-accent/60" : "cursor-default"} disabled:cursor-not-allowed`}
      >
        {/* barra de fundo com a porcentagem */}
        <span
          aria-hidden
          className={`absolute inset-y-0 left-0 -z-0 transition-all duration-500 ${votado ? "bg-accent/20" : "bg-primary/15"}`}
          style={{ width: `${p}%` }}
        />
        <span className="relative z-10 flex items-center justify-between gap-2">
          <span className="flex min-w-0 items-center gap-2.5">
            {logo && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logo} alt="" aria-hidden className="h-8 w-8 shrink-0 rounded-full border border-line bg-white object-cover" />
            )}
            <span className="min-w-0">
              <span className={`block truncate text-sm font-semibold ${votado ? "text-accent" : ""}`}>{nome}</span>
              {turma && <span className="block text-xs text-muted">{turma}</span>}
            </span>
          </span>
          <span className={`shrink-0 font-display text-lg font-extrabold tabular-nums ${votado ? "text-accent" : "text-muted"}`}>
            {p}%
          </span>
        </span>
        {votado && (
          <span className="relative z-10 mt-1.5 flex items-center gap-1 text-[0.7rem] font-bold uppercase tracking-wide text-accent">
            <CheckCircle2 size={12} /> Seu palpite
          </span>
        )}
      </button>
    );
  };

  return (
    <div className="card card-hover p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="truncate text-xs font-bold uppercase tracking-wide text-accent">
          {j.modalidade?.nome}
          {j.numero != null && <span className="font-medium normal-case text-muted"> · Jogo {j.numero}</span>}
        </span>
        <span className="badge border border-line bg-card-2">Agendado</span>
      </div>

      <div className="space-y-2.5">
        <Lado lado="A" />
        <div className="text-center text-[0.7rem] font-bold uppercase tracking-widest text-muted">versus</div>
        <Lado lado="B" />
      </div>

      <div className="mt-3.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-line pt-2.5 text-xs text-muted">
        <span className="flex items-center gap-1"><Users size={12} /> {total} {total === 1 ? "palpite" : "palpites"}</span>
        <span className="flex items-center gap-1"><Clock size={12} /> {fmtData(j.data)} · {fmtHora(j.horario)}</span>
        {j.local && <span className="flex items-center gap-1"><MapPin size={12} /> {j.local}</span>}
      </div>

      {!logado && (
        <p className="mt-2 text-center text-[0.7rem] text-muted">Entre com o Google acima para registrar seu palpite.</p>
      )}
    </div>
  );
}
