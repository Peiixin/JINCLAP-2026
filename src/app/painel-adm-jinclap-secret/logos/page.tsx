"use client";
import { useMemo, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { LOGO_BASE } from "@/lib/logos";
import { ImagePlus, CheckCircle2, XCircle, Loader2 } from "lucide-react";

type Item = { nome: string; status: "enviando" | "ok" | "erro"; msg?: string };

// Mapa: nome original do arquivo (condensado) -> slug final no Storage
const chave = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "");
const MAPA: Record<string, string> = {
  ajax9ajpg: "ajax-9a",
  arsenal6ajpg: "arsenal-6a",
  barca2ajpg: "barca-2a",
  bocajrs2cjpg: "boca-jrs-2c",
  chelsea9bjpg: "chelsea-9b",
  inter1ajpg: "inter-1a",
  jhonnesfc1bjpg: "jhonnes-fc-1b",
  juventus1cjpg: "juventus-1c",
  juventus7ajpg: "juventus-7a",
  liverpool8ajpg: "liverpool-8a",
  napoli3jpg: "napoli-3a",
  porto8bjpg: "porto-8b",
  psg7bjpg: "psg-7b",
  selecaodo99apng: "selecao-do-9-9a",
  spider6bjpg: "spider-6b",
  stars2bjpg: "stars-2b",
  logoescolajpeg: "escola",
  logojinclapjpeg: "jinclap",
  logomcprontapage0001jpg: "patro-mc",
  logotipogcursosjpeg: "patro-gmais-cursos",
  logotipogmsolucoespagestojpg0001jpg: "patro-gm-solucoes",
  logotipomanoaacaijpeg: "patro-manoa-acai",
  logotipomaximusjpg: "patro-maximus",
};

function slugDe(nomeArquivo: string): string {
  const k = chave(nomeArquivo);
  if (MAPA[k]) return MAPA[k];
  const base = nomeArquivo.replace(/\.[^.]+$/, "");
  return (
    base.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
      .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "logo"
  );
}

// Redimensiona para no máx. 720px e converte para WEBP no próprio navegador
async function converter(f: File): Promise<Blob> {
  const MAX = 720;
  let bmp: ImageBitmap;
  if (f.size > 2_000_000) {
    bmp = await createImageBitmap(f, { resizeWidth: MAX, resizeQuality: "high" });
  } else {
    bmp = await createImageBitmap(f);
    if (Math.max(bmp.width, bmp.height) > MAX) {
      const s = MAX / Math.max(bmp.width, bmp.height);
      const b2 = await createImageBitmap(bmp, {
        resizeWidth: Math.round(bmp.width * s),
        resizeHeight: Math.round(bmp.height * s),
        resizeQuality: "high",
      });
      bmp.close();
      bmp = b2;
    }
  }
  const canvas = document.createElement("canvas");
  canvas.width = bmp.width;
  canvas.height = bmp.height;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bmp, 0, 0);
  bmp.close();
  return new Promise((res, rej) =>
    canvas.toBlob((b) => (b ? res(b) : rej(new Error("Falha ao converter a imagem"))), "image/webp", 0.82)
  );
}

export default function AdminLogos() {
  const sb = useMemo(() => createClient(), []);
  const inputRef = useRef<HTMLInputElement>(null);
  const [itens, setItens] = useState<Item[]>([]);
  const [ocupado, setOcupado] = useState(false);

  async function enviar(files: FileList | null) {
    if (!files || files.length === 0) return;
    setOcupado(true);
    const lista = Array.from(files);
    setItens((prev) => [...prev, ...lista.map((f) => ({ nome: f.name, status: "enviando" as const }))]);
    for (const f of lista) {
      const marcar = (status: Item["status"], msg?: string) =>
        setItens((prev) => prev.map((i) => (i.nome === f.name ? { ...i, status, msg } : i)));
      try {
        const blob = await converter(f);
        const nome = `${slugDe(f.name)}.webp`;
        const { error } = await sb.storage.from("logos").upload(nome, blob, {
          upsert: true,
          cacheControl: "31536000",
          contentType: "image/webp",
        });
        if (error) marcar("erro", error.message);
        else marcar("ok", nome);
      } catch (e) {
        marcar("erro", e instanceof Error ? e.message : "Erro ao processar");
      }
    }
    setOcupado(false);
    if (inputRef.current) inputRef.current.value = "";
  }

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-black tracking-tight md:text-3xl">Logos</h1>
      <p className="text-sm text-muted">
        Envie aqui as logos (times, escola, JINCLAP, patrocinadores). As imagens são otimizadas
        automaticamente e ficam hospedadas no armazenamento do site. Enviar de novo com o mesmo
        nome substitui a anterior.
      </p>

      <label
        className={`card flex cursor-pointer flex-col items-center justify-center gap-3 border-2 border-dashed border-line p-10 text-center transition-colors duration-200 hover:border-accent/60 ${ocupado ? "pointer-events-none opacity-60" : ""}`}
      >
        <ImagePlus size={32} className="text-accent" />
        <span className="font-semibold">Clique para escolher as imagens</span>
        <span className="text-xs text-muted">PNG, JPG ou WEBP · pode selecionar várias de uma vez</span>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          data-testid="input-logos"
          onChange={(e) => enviar(e.target.files)}
        />
      </label>

      {itens.length > 0 && (
        <div className="card divide-y divide-line">
          {itens.map((i) => (
            <div key={i.nome} className="flex items-center gap-3 px-4 py-3 text-sm">
              {i.status === "enviando" && <Loader2 size={16} className="shrink-0 animate-spin text-muted" />}
              {i.status === "ok" && <CheckCircle2 size={16} className="shrink-0 text-green-400" />}
              {i.status === "erro" && <XCircle size={16} className="shrink-0 text-red-400" />}
              <span className="min-w-0 flex-1 truncate">{i.nome}</span>
              {i.status === "ok" && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={`${LOGO_BASE}/${i.msg}?v=${Date.now()}`}
                  alt=""
                  className="h-8 w-8 rounded-full border border-line bg-white object-cover"
                />
              )}
              {i.status === "erro" && <span className="max-w-[40%] truncate text-xs text-red-400">{i.msg}</span>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
