"use client";
import { useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import * as XLSX from "xlsx";
import { FileUp } from "lucide-react";
type Linha = Record<string, string | number | undefined>;
const mapaColunas: Record<string, string> = { data: "data", dia: "data", horario: "horario", hora: "horario", "horário": "horario", modalidade: "modalidade", nivel: "nivel", "nível": "nivel", fase: "fase", jogo: "numero", "numero": "numero", "número": "numero", "nº": "numero", "equipe a": "lado_a", "equipe b": "lado_b", "participante a": "lado_a", "participante b": "lado_b", "time a": "lado_a", "time b": "lado_b", local: "local", responsavel: "responsavel", "responsável": "responsavel", grupo: "grupo" };
const mapaFase: Record<string, string> = { classificatoria: "classificatoria", "classificatória": "classificatoria", grupos: "classificatoria", "todos x todos": "classificatoria", "rodada 1": "rodada_1", "rodada 2": "rodada_2", "rodada 3": "rodada_3", oitavas: "oitavas", quartas: "quartas", semifinal: "semifinal", semi: "semifinal", final: "final", "3º lugar": "terceiro_lugar", "terceiro lugar": "terceiro_lugar" };
function normalizar(l: Linha): Linha { const saida: Linha = {}; for (const [k, v] of Object.entries(l)) { const chave = mapaColunas[k.trim().toLowerCase()]; if (chave && v !== undefined && v !== "") saida[chave] = v; } return saida; }
function detFase(f: string): string { const t = String(f).toLowerCase(); if (t.includes("grupo") || t.includes("todos x todos") || t.includes("classificat")) return "classificatoria"; if (t.includes("semi")) return "semifinal"; if (t.includes("quartas")) return "quartas"; if (t.includes("oitavas")) return "oitavas"; const m = t.match(/rodada\s*(\d)/); if (m) return `rodada_${m[1]}`; if (t.includes("final")) return "final"; return mapaFase[t] ?? "classificatoria"; }
function paraData(v: string | number | undefined): string | null { if (v == null || v === "") return null; if (typeof v === "number") { const d = XLSX.SSF.parse_date_code(v); if (!d) return null; return `${d.y}-${String(d.m).padStart(2, "0")}-${String(d.d).padStart(2, "0")}`; } const s = String(v).trim(); const br = s.match(/^(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?/); if (br) { const ano = br[3] ? (br[3].length === 2 ? `20${br[3]}` : br[3]) : "2026"; return `${ano}-${br[2].padStart(2, "0")}-${br[1].padStart(2, "0")}`; } if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10); return null; }
function paraHora(v: string | number | undefined): string | null { if (v == null || v === "") return null; if (typeof v === "number") { const total = Math.round(v * 24 * 60); return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`; } const m = String(v).trim().match(/(\d{1,2})[:h](\d{2})/i); if (m) return `${m[1].padStart(2, "0")}:${m[2]}`; return null; }
export default function Importar() {
  const sb = useMemo(() => createClient(), []);
  const [log, setLog] = useState<string[]>([]); const [processando, setProcessando] = useState(false);
  async function processar(file: File) {
    setProcessando(true); setLog([`Lendo ${file.name}…`]); const linhasLog: string[] = [];
    try {
      const buf = await file.arrayBuffer(); const wb = XLSX.read(buf); const ws = wb.Sheets[wb.SheetNames[0]]; const linhas = XLSX.utils.sheet_to_json<Linha>(ws, { defval: "" });
      const { data: modsData } = await sb.from("modalidades").select("*"); const mods = modsData ?? [];
      const { data: eqData } = await sb.from("equipes").select("*"); let equipes = eqData ?? [];
      const { data: paData } = await sb.from("participantes").select("*"); let participantes = paData ?? [];
      let inseridos = 0, atualizados = 0, ignorados = 0;
      for (const bruta of linhas) {
        const l = normalizar(bruta); const nomeMod = String(l.modalidade ?? "").trim(); if (!nomeMod) { ignorados++; continue; }
        const nivel = String(l.nivel ?? "").trim();
        const alvo = `${nomeMod}${nivel ? ` ${nivel.toLowerCase().startsWith("n") ? nivel : `Nível ${nivel}`}` : ""}`.toLowerCase();
        const mod = mods.find((m) => m.nome.toLowerCase() === alvo) ?? mods.find((m) => m.nome.toLowerCase() === nomeMod.toLowerCase()) ?? mods.find((m) => m.nome.toLowerCase().startsWith(nomeMod.toLowerCase()));
        if (!mod) { linhasLog.push(`⚠️ Modalidade não encontrada: "${nomeMod}"`); ignorados++; continue; }
        type Lado = { equipe?: string; participante?: string; origem?: string };
        const resolverLado = async (valor: string): Promise<Lado> => {
          const v = valor.trim(); if (!v) return {};
          if (/vencedor|perdedor|[123][ºo]\s+(grupo|colocado|lugar)|colocado/i.test(v)) return { origem: v };
          if (mod.tipo === "coletiva") { let eq = equipes.find((e) => e.nome.toLowerCase() === v.toLowerCase()); if (!eq) { const r = await sb.from("equipes").insert({ nome: v, turma: v }).select().single(); if (r.data) { eq = r.data; equipes = [...equipes, r.data]; linhasLog.push(`+ Equipe criada: ${v}`); } } return eq ? { equipe: eq.id } : {}; }
          let pa = participantes.find((p) => p.nome.toLowerCase() === v.toLowerCase()); if (!pa) { const r = await sb.from("participantes").insert({ nome: v, turma: "—" }).select().single(); if (r.data) { pa = r.data; participantes = [...participantes, r.data]; linhasLog.push(`+ Participante criado: ${v}`); } } return pa ? { participante: pa.id } : {};
        };
        const ladoA = await resolverLado(String(l.lado_a ?? "")); const ladoB = await resolverLado(String(l.lado_b ?? ""));
        const numero = l.numero != null && l.numero !== "" ? Number(l.numero) : null;
        const payload = { numero, modalidade_id: mod.id, fase: detFase(String(l.fase ?? "")), grupo: String(l.grupo ?? "").trim().toUpperCase().replace("GRUPO ", "") || null, data: paraData(l.data), horario: paraHora(l.horario), local: String(l.local ?? "").trim() || null, responsavel: String(l.responsavel ?? "").trim() || null, equipe_a_id: ladoA.equipe ?? null, equipe_b_id: ladoB.equipe ?? null, participante_a_id: ladoA.participante ?? null, participante_b_id: ladoB.participante ?? null, origem_a: ladoA.origem ?? null, origem_b: ladoB.origem ?? null };
        if (numero != null) { const { data: existente } = await sb.from("jogos").select("id").eq("modalidade_id", mod.id).eq("numero", numero).maybeSingle(); if (existente) { await sb.from("jogos").update(payload).eq("id", existente.id); atualizados++; continue; } }
        const r = await sb.from("jogos").insert(payload); if (r.error) { linhasLog.push(`⚠️ Erro: ${r.error.message}`); ignorados++; } else inseridos++;
      }
      linhasLog.push(`✅ Concluído: ${inseridos} inseridos, ${atualizados} atualizados, ${ignorados} ignorados.`);
    } catch (err) { linhasLog.push(`Erro ao processar: ${(err as Error).message}`); }
    setLog((prev) => [...prev, ...linhasLog]); setProcessando(false);
  }
  return (<div className="space-y-6"><h1 className="font-display text-2xl font-black">Importar planilha</h1><div className="card p-6"><p className="mb-4 text-sm text-muted">Envie um arquivo <b>XLSX</b> ou <b>CSV</b>. Colunas reconhecidas: Data, Dia, Horário, Modalidade, Nível, Fase, Jogo (número), Equipe A/B ou Participante A/B, Grupo, Local, Responsável. Jogos com o mesmo número e modalidade são <b>atualizados</b> (sem duplicar); equipes e alunos novos são criados automaticamente.</p><label className="flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-line p-10 text-muted transition-colors duration-200 hover:border-accent hover:text-txt"><FileUp size={32} /><span className="text-sm font-semibold">{processando ? "Processando…" : "Clique para escolher o arquivo"}</span><input type="file" accept=".xlsx,.xls,.csv" className="hidden" disabled={processando} onChange={(e) => e.target.files?.[0] && processar(e.target.files[0])} /></label></div>{log.length > 0 && (<div className="card max-h-80 overflow-y-auto p-4 text-sm">{log.map((l, i) => <p key={i} className="py-0.5">{l}</p>)}</div>)}</div>);
}
