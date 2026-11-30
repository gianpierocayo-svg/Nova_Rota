import { HTS, HTS_POR_CODIGO } from "@/data/hts";
import type { LinhaHTS } from "./types";

/**
 * Classificação proposta (NÃO definitiva): ranqueia linhas do catálogo HTS por termos coincidentes.
 * Com ANTHROPIC_API_KEY, um LLM reordena o top 5 e escreve a justificativa — mas só pode escolher
 * códigos que existem no catálogo (recuperação primeiro, geração depois).
 * A pessoa sempre confirma, e um despachante licenciado valida antes do uso real.
 */

export interface Candidato {
  codigo: string;
  descricaoPT: string;
  descricaoEN: string;
  confianca: "alta" | "média" | "baixa";
  score: number;
  termos: string[];
  justificativa: string;
}

const norm = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

const tokens = (s: string) => norm(s).split(/[^a-z0-9%-]+/).filter((t) => t.length > 2);

export function classificarPorRegras(texto: string, n = 3): Candidato[] {
  const tk = new Set(tokens(texto));
  const tem = (t: string) => tk.has(t) || [...tk].some((x) => x.startsWith(t.slice(0, 5)) && t.length >= 5);
  const pontuados = HTS.map((h) => {
    const termos = h.palavras.filter((p) => p.split(" ").every((w) => tem(norm(w))));
    // termos discriminantes (ex.: "feminino", "sintético") pesam mais que termos genéricos
    const freq = (p: string) => HTS.filter((o) => o.palavras.includes(p)).length;
    const score = termos.reduce((s, t) => s + 1 / freq(t), 0);
    return { h, termos, score };
  })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);
  const max = pontuados[0]?.score ?? 1;
  return pontuados.slice(0, n).map(({ h, termos, score }) => candidato(h, termos, score / max, score));
}

function candidato(h: LinhaHTS, termos: string[], rel: number, score: number): Candidato {
  const confianca = rel >= 0.99 && termos.length >= 3 ? "alta" : rel >= 0.7 ? "média" : "baixa";
  return {
    codigo: h.codigo,
    descricaoPT: h.descricaoPT,
    descricaoEN: h.descricaoEN,
    confianca,
    score: Math.round(score * 100) / 100,
    termos,
    justificativa: `Coincide com: ${termos.join(", ")}. Texto oficial: “${h.descricaoEN}”.`,
  };
}

export async function classificar(texto: string): Promise<{ candidatos: Candidato[]; fonte: "regras" | "regras+llm" }> {
  const base = classificarPorRegras(texto, 5);
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key || base.length === 0) return { candidatos: base.slice(0, 3), fonte: "regras" };
  const lista = base.map((c) => `${c.codigo}: ${c.descricaoEN}`).join("\n");
  const prompt = `Você classifica produtos brasileiros no HTSUS dos EUA. Escolha até 3 códigos SOMENTE desta lista, do mais provável ao menos provável, e justifique em 1 frase em português cada um, citando o texto oficial.
Lista:\n${lista}\n\nProduto: """${texto.slice(0, 800)}"""
Responda só JSON: [{"codigo":"...","justificativa":"..."}]`;
  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({ model: process.env.NOVA_ROTA_MODEL ?? "claude-sonnet-5-5", max_tokens: 500, messages: [{ role: "user", content: prompt }] }),
    });
    if (!res.ok) throw new Error(String(res.status));
    const data = (await res.json()) as { content?: { type: string; text?: string }[] };
    const txt = data.content?.find((c) => c.type === "text")?.text ?? "[]";
    const arr = JSON.parse(txt.slice(txt.indexOf("["), txt.lastIndexOf("]") + 1)) as { codigo: string; justificativa: string }[];
    const out = arr
      .filter((x) => HTS_POR_CODIGO[x.codigo] && base.some((b) => b.codigo === x.codigo)) // nunca inventa código
      .slice(0, 3)
      .map((x) => ({ ...base.find((b) => b.codigo === x.codigo)!, justificativa: x.justificativa }));
    return out.length ? { candidatos: out, fonte: "regras+llm" } : { candidatos: base.slice(0, 3), fonte: "regras" };
  } catch {
    return { candidatos: base.slice(0, 3), fonte: "regras" };
  }
}
