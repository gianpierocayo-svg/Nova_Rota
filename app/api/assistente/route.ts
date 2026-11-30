import { NextResponse } from "next/server";
import { analisar, contextoParaModelo, respostaLocal, type Cenario } from "@/lib/decisao";

// Assistente do Nova Rota.
// Qualquer provedor compatível com a API de chat da OpenAI (Groq, OpenRouter, Cerebras...):
//   LLM_API_KEY  (obrigatória para usar modelo)  LLM_BASE_URL (padrão: Groq)  LLM_MODEL (padrão: llama-3.3-70b-versatile)
// Sem chave, ou se o provedor falhar, responde com regras determinísticas. O servidor recalcula os
// números a partir do cenário: o modelo nunca recebe nem devolve um número que o motor não calculou.

type Msg = { role: "user" | "assistant"; content: string };

const janela = new Map<string, number[]>(); // limite simples por IP (por instância)
const LIMITE = 20, JANELA_MS = 10 * 60 * 1000;

function permitido(ip: string) {
  const agora = Date.now();
  const recentes = (janela.get(ip) ?? []).filter((t) => agora - t < JANELA_MS);
  if (recentes.length >= LIMITE) return false;
  recentes.push(agora);
  janela.set(ip, recentes);
  return true;
}

const SISTEMA = `Você é o assistente do Nova Rota, copiloto de exportação Brasil→EUA para pequenas empresas.
Responda em português do Brasil, em até 110 palavras, linguagem simples, sem jargão desnecessário.
Use SOMENTE os números do CONTEXTO (calculados por um motor de regras com fontes). Nunca invente alíquotas, códigos, datas ou valores; se a pergunta exigir algo que não está no contexto, diga que o Nova Rota não tem esse dado e sugira confirmar com o despachante.
Quando falar de preço, compare as opções repassar, dividir e absorver com margem e aumento para o comprador. Não decida pelo usuário: mostre o trade-off.
Camadas "a verificar" ou sem verificação em fonte primária devem ser apontadas como pendentes. Classificação HTSUS é uma proposta a confirmar com despachante licenciado. Nada é assessoria jurídica.`;

export async function POST(req: Request) {
  const ip = (req.headers.get("x-forwarded-for") ?? "local").split(",")[0].trim();
  if (!permitido(ip)) return NextResponse.json({ resposta: "Muitas perguntas seguidas. Tente de novo em alguns minutos.", fonte: "limite" }, { status: 429 });

  let corpo: { produtoId?: string; cenario?: Cenario; mensagens?: Msg[] };
  try { corpo = await req.json(); } catch { return NextResponse.json({ erro: "JSON inválido" }, { status: 400 }); }
  const a = analisar(String(corpo.produtoId ?? ""), corpo.cenario ?? {});
  if (!a) return NextResponse.json({ erro: "Produto não encontrado" }, { status: 404 });

  const mensagens = (Array.isArray(corpo.mensagens) ? corpo.mensagens : [])
    .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .slice(-6)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 600) }));
  const ultima = [...mensagens].reverse().find((m) => m.role === "user")?.content ?? "";
  if (!ultima.trim()) return NextResponse.json({ erro: "Pergunta vazia" }, { status: 400 });

  const local = () => NextResponse.json({ resposta: respostaLocal(ultima, a), fonte: "regras" });
  const key = process.env.LLM_API_KEY;
  if (!key) return local();

  const base = (process.env.LLM_BASE_URL ?? "https://api.groq.com/openai/v1").replace(/\/$/, "");
  const modelo = process.env.LLM_MODEL ?? "llama-3.3-70b-versatile";
  try {
    const r = await fetch(`${base}/chat/completions`, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: modelo,
        temperature: 0.2,
        max_tokens: 350,
        messages: [
          { role: "system", content: SISTEMA },
          { role: "system", content: "CONTEXTO (JSON):\n" + JSON.stringify(contextoParaModelo(a)) },
          ...mensagens,
        ],
      }),
      signal: AbortSignal.timeout(15000),
    });
    if (!r.ok) return local();
    const j = await r.json();
    const texto: string | undefined = j?.choices?.[0]?.message?.content;
    if (!texto?.trim()) return local();
    return NextResponse.json({ resposta: texto.trim(), fonte: "modelo", modelo });
  } catch {
    return local();
  }
}
