"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { JOGO_SELECT, Jogo, Equipe, Participante, Modalidade } from "@/lib/types";
import { JogoCard } from "@/components/jogo-card";
import { Search, User, Shield, Trophy } from "lucide-react";
export default function Pesquisa() {
  const sb = useMemo(() => createClient(), []);
  const [q, setQ] = useState("");
  const [participantes, setParticipantes] = useState<Participante[]>([]);
  const [equipes, setEquipes] = useState<Equipe[]>([]);
  const [modalidades, setModalidades] = useState<Modalidade[]>([]);
  const [jogos, setJogos] = useState<Jogo[]>([]);
  const [buscando, setBuscando] = useState(false);
  useEffect(() => {
    const termo = q.trim();
    if (termo.length < 2) { setParticipantes([]); setEquipes([]); setModalidades([]); setJogos([]); return; }
    setBuscando(true);
    const t = setTimeout(async () => {
      const like = `%${termo}%`;
      const [p, e, m] = await Promise.all([sb.from("participantes").select("*").or(`nome.ilike.${like},turma.ilike.${like}`).limit(12), sb.from("equipes").select("*").or(`nome.ilike.${like},turma.ilike.${like}`).limit(12), sb.from("modalidades").select("*").ilike("nome", like).limit(12)]);
      const parts = (p.data ?? []) as Participante[]; const eqs = (e.data ?? []) as Equipe[]; const mods = (m.data ?? []) as Modalidade[];
      setParticipantes(parts); setEquipes(eqs); setModalidades(mods);
      const filtros: string[] = [];
      for (const x of parts) filtros.push(`participante_a_id.eq.${x.id}`, `participante_b_id.eq.${x.id}`);
      for (const x of eqs) filtros.push(`equipe_a_id.eq.${x.id}`, `equipe_b_id.eq.${x.id}`);
      let js: Jogo[] = [];
      if (filtros.length > 0) { const r = await sb.from("jogos").select(JOGO_SELECT).or(filtros.join(",")).order("data").order("horario").limit(30); js = (r.data ?? []) as unknown as Jogo[]; }
      if (parts.length > 0) {
        const ei = await sb.from("equipe_integrantes").select("equipe_id").in("participante_id", parts.map((x) => x.id));
        const ids = [...new Set((ei.data ?? []).map((x) => x.equipe_id))];
        if (ids.length > 0) { const r2 = await sb.from("jogos").select(JOGO_SELECT).or(ids.flatMap((id) => [`equipe_a_id.eq.${id}`, `equipe_b_id.eq.${id}`]).join(",")).order("data").order("horario").limit(30); const extras = (r2.data ?? []) as unknown as Jogo[]; const vistos = new Set(js.map((j) => j.id)); js = [...js, ...extras.filter((j) => !vistos.has(j.id))]; }
      }
      setJogos(js); setBuscando(false);
    }, 300);
    return () => clearTimeout(t);
  }, [q, sb]);
  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="mb-2 font-display text-3xl font-black tracking-tight md:text-4xl">Pesquisa</h1><p className="mb-6 text-muted">Busque por nome do aluno, equipe, turma ou modalidade.</p>
      <div className="relative mb-8"><Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" size={20} /><input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ex.: João Silva, 3º A, Futsal..." className="!pl-12 !py-4 !text-base" /></div>
      {buscando && <p className="text-sm text-muted">Pesquisando…</p>}
      {participantes.length > 0 && (<section className="mb-8"><h2 className="mb-3 flex items-center gap-2 font-bold"><User size={18} className="text-accent" /> Alunos</h2><div className="grid grid-cols-2 gap-2 md:grid-cols-3">{participantes.map((p) => (<Link key={p.id} href={`/participantes/${p.id}`} className="card p-3 text-sm card-hover"><p className="truncate font-semibold">{p.nome}</p><p className="text-xs text-muted">{p.turma}</p></Link>))}</div></section>)}
      {equipes.length > 0 && (<section className="mb-8"><h2 className="mb-3 flex items-center gap-2 font-bold"><Shield size={18} className="text-accent" /> Equipes</h2><div className="grid grid-cols-2 gap-2 md:grid-cols-3">{equipes.map((e) => (<Link key={e.id} href={`/equipes/${e.id}`} className="card p-3 text-sm card-hover"><p className="truncate font-semibold">{e.nome}</p><p className="text-xs text-muted">{e.turma}</p></Link>))}</div></section>)}
      {modalidades.length > 0 && (<section className="mb-8"><h2 className="mb-3 flex items-center gap-2 font-bold"><Trophy size={18} className="text-yellow-400" /> Modalidades</h2><div className="grid grid-cols-2 gap-2 md:grid-cols-3">{modalidades.map((m) => (<Link key={m.id} href={`/modalidades/${m.slug}`} className="card p-3 text-sm card-hover"><p className="truncate font-semibold">{m.nome}</p></Link>))}</div></section>)}
      {jogos.length > 0 && (<section><h2 className="mb-3 font-bold">Jogos relacionados</h2><div className="grid gap-4 md:grid-cols-2">{jogos.map((j) => <JogoCard key={j.id} j={j} />)}</div></section>)}
      {q.trim().length >= 2 && !buscando && participantes.length + equipes.length + modalidades.length + jogos.length === 0 && (<p className="card p-8 text-center text-muted">Nada encontrado para “{q}”.</p>)}
    </div>
  );
}
