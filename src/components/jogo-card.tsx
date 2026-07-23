import { Jogo, FASES, STATUS, ladoNome, ladoTurma, fmtData, fmtHora } from "@/lib/types";
import { MapPin, Clock } from "lucide-react";

const statusCor: Record<string, string> = {
  agendado: "bg-card-2 text-muted border border-line",
  em_andamento: "bg-accent/15 text-accent border border-accent/40",
  finalizado: "bg-primary/15 text-accent border border-primary/40",
  adiado: "bg-yellow-500/15 text-yellow-400 border border-yellow-500/30",
  cancelado: "bg-red-500/15 text-red-400 border border-red-500/30",
};

function Lado({ j, lado }: { j: Jogo; lado: "A" | "B" }) {
  const nome = ladoNome(j, lado);
  const turma = ladoTurma(j, lado);
  const logo = lado === "A" ? j.equipe_a?.logo_url : j.equipe_b?.logo_url;
  const placar = lado === "A" ? j.placar_a : j.placar_b;
  const venceu =
    j.status === "finalizado" &&
    j.placar_a != null &&
    j.placar_b != null &&
    ((lado === "A" && j.placar_a > j.placar_b) || (lado === "B" && j.placar_b > j.placar_a));
  const mostraPlacar = (j.status === "finalizado" || j.status === "em_andamento") && placar != null;
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-2.5">
        {logo && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logo} alt="" aria-hidden className="h-8 w-8 shrink-0 rounded-full border border-line bg-white object-cover" />
        )}
        <div className="min-w-0">
          <p className={`truncate text-sm font-semibold ${venceu ? "text-accent" : ""}`}>{nome}</p>
          {turma && <p className="text-xs text-muted">{turma}</p>}
        </div>
      </div>
      {mostraPlacar && (
        <span className={venceu ? "placar-chip" : "inline-flex min-w-[2.1rem] items-center justify-center rounded-[0.65rem] bg-card-2 px-2 py-0.5 font-bold tabular-nums text-muted"}>
          {placar}
        </span>
      )}
    </div>
  );
}

export function JogoCard({ j }: { j: Jogo }) {
  return (
    <div className="card card-hover p-4 md:p-5">
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="truncate text-xs font-bold uppercase tracking-wide text-accent">
          {j.modalidade?.nome}
          {j.numero != null && <span className="font-medium normal-case text-muted"> · Jogo {j.numero}</span>}
        </span>
        <span className={`badge ${statusCor[j.status]}`}>
          {j.status === "em_andamento" && <span className="live-dot h-1.5 w-1.5 rounded-full bg-accent" />}
          {STATUS[j.status]}
        </span>
      </div>
      <div className="space-y-2.5">
        <Lado j={j} lado="A" />
        <Lado j={j} lado="B" />
      </div>
      <div className="mt-3.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-line pt-2.5 text-xs text-muted">
        <span className="badge border border-line bg-card-2">{FASES[j.fase]}{j.grupo ? ` · Grupo ${j.grupo}` : ""}</span>
        <span className="flex items-center gap-1"><Clock size={12} /> {fmtData(j.data)} · {fmtHora(j.horario)}</span>
        {j.local && <span className="flex items-center gap-1"><MapPin size={12} /> {j.local}</span>}
      </div>
    </div>
  );
}
