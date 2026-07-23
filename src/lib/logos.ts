// URLs das logos hospedadas no Supabase Storage (bucket público "logos")
import { SUPABASE_URL } from "@/lib/supabase/client";

export const LOGO_BASE = `${SUPABASE_URL}/storage/v1/object/public/logos`;

export const LOGO_JINCLAP = `${LOGO_BASE}/jinclap.webp`;
export const LOGO_ESCOLA = `${LOGO_BASE}/escola.webp`;

export const PATROCINADORES = [
  { nome: "GM Soluções", logo: `${LOGO_BASE}/patro-gm-solucoes.webp` },
  { nome: "G+ Cursos", logo: `${LOGO_BASE}/patro-gmais-cursos.webp` },
  { nome: "Maximus", logo: `${LOGO_BASE}/patro-maximus.webp` },
  { nome: "Manoa Açaí", logo: `${LOGO_BASE}/patro-manoa-acai.webp` },
  { nome: "MC", logo: `${LOGO_BASE}/patro-mc.webp` },
];
