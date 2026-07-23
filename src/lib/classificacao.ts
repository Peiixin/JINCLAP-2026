import type { Jogo } from "./types";
export type Linha = { id: string; nome: string; turma: string | null; logo_url?: string | null; pontos: number; jogos: number; vitorias: number; empates: number; derrotas: number; gp: number; gc: number; sg: number; };
function chaveLado(j: Jogo, lado: "A" | "B") {
  if (lado === "A")
    return j.equipe_a ? { id: j.equipe_a.id, nome: j.equipe_a.nome, turma: j.equipe_a.turma, logo_url: j.equipe_a.logo_url } : j.participante_a ? { id: j.participante_a.id, nome: j.participante_a.nome, turma: j.participante_a.turma } : null;
  return j.equipe_b ? { id: j.equipe_b.id, nome: j.equipe_b.nome, turma: j.equipe_b.turma, logo_url: j.equipe_b.logo_url } : j.participante_b ? { id: j.participante_b.id, nome: j.participante_b.nome, turma: j.participante_b.turma } : null;
}
export function calcularClassificacao(jogos: Jogo[]): Linha[] {
  const mapa = new Map<string, Linha>();
  const pega = (info: { id: string; nome: string; turma: string | null; logo_url?: string | null }) => {
    if (!mapa.has(info.id)) mapa.set(info.id, { ...info, pontos: 0, jogos: 0, vitorias: 0, empates: 0, derrotas: 0, gp: 0, gc: 0, sg: 0 });
    return mapa.get(info.id)!;
  };
  for (const j of jogos) {
    const a = chaveLado(j, "A"); const b = chaveLado(j, "B");
    if (a) pega(a); if (b) pega(b);
    if (j.status !== "finalizado" || j.placar_a == null || j.placar_b == null || !a || !b) continue;
    const la = pega(a); const lb = pega(b);
    la.jogos++; lb.jogos++;
    la.gp += j.placar_a; la.gc += j.placar_b; lb.gp += j.placar_b; lb.gc += j.placar_a;
    if (j.placar_a > j.placar_b) { la.vitorias++; la.pontos += 3; lb.derrotas++; }
    else if (j.placar_b > j.placar_a) { lb.vitorias++; lb.pontos += 3; la.derrotas++; }
    else { la.empates++; lb.empates++; la.pontos++; lb.pontos++; }
  }
  for (const l of mapa.values()) l.sg = l.gp - l.gc;
  return [...mapa.values()].sort((x, y) => y.pontos - x.pontos || y.vitorias - x.vitorias || y.sg - x.sg || y.gp - x.gp || x.nome.localeCompare(y.nome));
}
export type MedalhaTurma = { turma: string; ouro: number; prata: number; pontos: number; titulos: string[]; };
export function rankingTurmas(finais: Jogo[]): MedalhaTurma[] {
  const mapa = new Map<string, MedalhaTurma>();
  const pega = (turma: string) => { if (!mapa.has(turma)) mapa.set(turma, { turma, ouro: 0, prata: 0, pontos: 0, titulos: [] }); return mapa.get(turma)!; };
  for (const j of finais) {
    if (j.fase !== "final" || j.status !== "finalizado" || j.placar_a == null || j.placar_b == null) continue;
    const ta = j.equipe_a?.turma ?? j.participante_a?.turma; const tb = j.equipe_b?.turma ?? j.participante_b?.turma;
    if (!ta || !tb) continue;
    const [campea, vice] = j.placar_a >= j.placar_b ? [ta, tb] : [tb, ta];
    const c = pega(campea); c.ouro++; c.pontos += 100; if (j.modalidade) c.titulos.push(j.modalidade.nome);
    const v = pega(vice); v.prata++; v.pontos += 60;
  }
  return [...mapa.values()].sort((x, y) => y.pontos - x.pontos || y.ouro - x.ouro || x.turma.localeCompare(y.turma));
}
