import type { SupabaseClient } from "@supabase/supabase-js";
import { JOGO_SELECT, Jogo } from "./types";
import { calcularClassificacao } from "./classificacao";
export async function salvarPlacar(sb: SupabaseClient, jogoId: string, placarA: number, placarB: number, status: "em_andamento" | "finalizado" = "finalizado") {
  const vencedor = placarA > placarB ? "A" : placarB > placarA ? "B" : "empate";
  const { error } = await sb.from("jogos").update({ placar_a: placarA, placar_b: placarB, status, vencedor }).eq("id", jogoId);
  if (error) throw error;
  if (status !== "finalizado") return;
  const { data: jogoData } = await sb.from("jogos").select(JOGO_SELECT).eq("id", jogoId).single();
  const jogo = jogoData as unknown as Jogo | null;
  if (!jogo) return;
  if (vencedor !== "empate") {
    const ladoVencedor = vencedor === "A" ? { equipe: jogo.equipe_a_id, participante: jogo.participante_a_id } : { equipe: jogo.equipe_b_id, participante: jogo.participante_b_id };
    const { data: dependentes } = await sb.from("jogos").select("id, origem_a_jogo_id, origem_b_jogo_id").or(`origem_a_jogo_id.eq.${jogoId},origem_b_jogo_id.eq.${jogoId}`);
    for (const d of dependentes ?? []) {
      const patch: Record<string, string | null> = {};
      if (d.origem_a_jogo_id === jogoId) { patch.equipe_a_id = ladoVencedor.equipe; patch.participante_a_id = ladoVencedor.participante; }
      if (d.origem_b_jogo_id === jogoId) { patch.equipe_b_id = ladoVencedor.equipe; patch.participante_b_id = ladoVencedor.participante; }
      await sb.from("jogos").update(patch).eq("id", d.id);
    }
  }
  const { data: todosData } = await sb.from("jogos").select(JOGO_SELECT).eq("modalidade_id", jogo.modalidade_id);
  const todos = (todosData ?? []) as unknown as Jogo[];
  const classificatorios = todos.filter((j) => j.fase === "classificatoria");
  const grupos = [...new Set(classificatorios.filter((j) => j.grupo).map((j) => j.grupo!))];
  const posicoes = new Map<string, { equipe: string | null; participante: string | null }>();
  for (const g of grupos) {
    const doGrupo = classificatorios.filter((j) => j.grupo === g);
    const terminou = doGrupo.length > 0 && doGrupo.every((j) => ["finalizado", "cancelado"].includes(j.status));
    if (!terminou) continue;
    const tabela = calcularClassificacao(doGrupo.filter((j) => j.status === "finalizado"));
    tabela.forEach((linha, i) => {
      const ehEquipe = doGrupo.some((j) => j.equipe_a?.id === linha.id || j.equipe_b?.id === linha.id);
      posicoes.set(`${i + 1}º grupo ${g}`.toLowerCase(), { equipe: ehEquipe ? linha.id : null, participante: ehEquipe ? null : linha.id });
    });
  }
  if (posicoes.size > 0) {
    for (const j of todos.filter((x) => x.fase !== "classificatoria")) {
      const patch: Record<string, string | null> = {};
      const oa = j.origem_a?.toLowerCase().trim(); const ob = j.origem_b?.toLowerCase().trim();
      if (oa && !j.equipe_a_id && !j.participante_a_id && posicoes.has(oa)) { const p = posicoes.get(oa)!; patch.equipe_a_id = p.equipe; patch.participante_a_id = p.participante; }
      if (ob && !j.equipe_b_id && !j.participante_b_id && posicoes.has(ob)) { const p = posicoes.get(ob)!; patch.equipe_b_id = p.equipe; patch.participante_b_id = p.participante; }
      if (Object.keys(patch).length > 0) await sb.from("jogos").update(patch).eq("id", j.id);
    }
  }
}
