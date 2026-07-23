export type Modalidade = { id: string; nome: string; slug: string; tipo: "individual" | "coletiva"; nivel: string | null; icone: string | null; ordem: number; };
export type Equipe = { id: string; nome: string; turma: string; slogan: string | null; logo_url: string | null; };
export type Participante = { id: string; nome: string; turma: string; foto_url: string | null; };
export type Fase = "classificatoria" | "rodada_1" | "rodada_2" | "rodada_3" | "oitavas" | "quartas" | "semifinal" | "final" | "terceiro_lugar";
export type Status = "agendado" | "em_andamento" | "finalizado" | "adiado" | "cancelado";
export type Jogo = {
  id: string; numero: number | null; modalidade_id: string; fase: Fase;
  grupo: "A" | "B" | "C" | "D" | null; data: string | null; horario: string | null; local: string | null; responsavel: string | null; status: Status;
  equipe_a_id: string | null; equipe_b_id: string | null; participante_a_id: string | null; participante_b_id: string | null;
  origem_a: string | null; origem_b: string | null; origem_a_jogo_id: string | null; origem_b_jogo_id: string | null;
  placar_a: number | null; placar_b: number | null; vencedor: "A" | "B" | "empate" | null; observacao: string | null;
  modalidade?: Modalidade; equipe_a?: Equipe | null; equipe_b?: Equipe | null; participante_a?: Participante | null; participante_b?: Participante | null;
};
export type Aviso = { id: string; titulo: string; mensagem: string; tipo: "geral" | "horario" | "local" | "suspensao" | "urgente"; fixado: boolean; publicado: boolean; created_at: string; };
export const JOGO_SELECT = `*,
  modalidade:modalidades(*),
  equipe_a:equipes!jogos_equipe_a_id_fkey(*),
  equipe_b:equipes!jogos_equipe_b_id_fkey(*),
  participante_a:participantes!jogos_participante_a_id_fkey(*),
  participante_b:participantes!jogos_participante_b_id_fkey(*)`;
export const FASES: Record<Fase, string> = {
  classificatoria: "Classificatória", rodada_1: "Rodada 1", rodada_2: "Rodada 2", rodada_3: "Rodada 3",
  oitavas: "Oitavas", quartas: "Quartas", semifinal: "Semifinal", final: "Final", terceiro_lugar: "3º Lugar",
};
export const STATUS: Record<Status, string> = { agendado: "Agendado", em_andamento: "Ao vivo", finalizado: "Finalizado", adiado: "Adiado", cancelado: "Cancelado" };
export function ladoNome(j: Jogo, lado: "A" | "B"): string {
  if (lado === "A") return j.equipe_a?.nome ?? j.participante_a?.nome ?? j.origem_a ?? "A definir";
  return j.equipe_b?.nome ?? j.participante_b?.nome ?? j.origem_b ?? "A definir";
}
export function ladoTurma(j: Jogo, lado: "A" | "B"): string | null {
  if (lado === "A") return j.equipe_a?.turma ?? j.participante_a?.turma ?? null;
  return j.equipe_b?.turma ?? j.participante_b?.turma ?? null;
}
export function fmtData(d: string | null): string {
  if (!d) return "Data a definir";
  const [y, m, day] = d.split("-").map(Number);
  return new Date(y, m - 1, day).toLocaleDateString("pt-BR", { weekday: "short", day: "2-digit", month: "2-digit" });
}
export function fmtHora(h: string | null): string { if (!h) return "--:--"; return h.slice(0, 5); }
