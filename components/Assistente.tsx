"use client";
import { useEffect, useRef, useState } from "react";
import type { Cenario } from "@/lib/decisao";

type Msg = { role: "user" | "assistant"; content: string; fonte?: string };

const SUGESTOES = [
  "Repassar, dividir ou absorver: o que muda para mim?",
  "Por que a tarifa ficou tão alta?",
  "O que devo confirmar com o despachante?",
];

export default function Assistente({ produtoId, nomeProduto, cenario }: { produtoId: string; nomeProduto: string; cenario: Cenario }) {
  const [aberto, setAberto] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [texto, setTexto] = useState("");
  const [carregando, setCarregando] = useState(false);
  const fim = useRef<HTMLDivElement>(null);
  const campo = useRef<HTMLInputElement>(null);

  useEffect(() => { if (new URLSearchParams(window.location.search).get("assistente") === "1") setAberto(true); }, []);
  useEffect(() => { fim.current?.scrollIntoView({ block: "end" }); }, [msgs, carregando]);
  useEffect(() => { if (aberto) campo.current?.focus(); }, [aberto]);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setAberto(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, []);

  async function perguntar(q: string) {
    const pergunta = q.trim();
    if (!pergunta || carregando) return;
    const novas: Msg[] = [...msgs, { role: "user", content: pergunta }];
    setMsgs(novas);
    setTexto("");
    setCarregando(true);
    try {
      const r = await fetch("/api/assistente", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ produtoId, cenario, mensagens: novas.map(({ role, content }) => ({ role, content })) }),
      });
      const j = await r.json();
      setMsgs([...novas, { role: "assistant", content: j.resposta ?? "Não consegui responder agora. Tente de novo.", fonte: j.fonte }]);
    } catch {
      setMsgs([...novas, { role: "assistant", content: "Sem conexão com o servidor. Verifique a internet e tente de novo." }]);
    } finally {
      setCarregando(false);
    }
  }

  return (
    <>
      {!aberto && (
        <button className="assist-abrir" onClick={() => setAberto(true)} aria-expanded={aberto} aria-controls="assistente">
          <span className="assist-ponto" aria-hidden="true" />Perguntar ao assistente
        </button>
      )}
      {aberto && (
        <aside id="assistente" className="assist" aria-label="Assistente do Nova Rota">
          <header className="assist-cab">
            <div>
              <b>Assistente Nova Rota</b>
              <small>Explica os números de {nomeProduto.toLowerCase()} com o cenário atual</small>
            </div>
            <button className="assist-fechar" onClick={() => setAberto(false)} aria-label="Fechar assistente">×</button>
          </header>
          <div className="assist-corpo" aria-live="polite">
            {msgs.length === 0 && (
              <div className="assist-vazio">
                <p>Pergunte sobre tarifas, preço ou próximos passos. Os números vêm do motor de regras; o assistente só explica.</p>
                {SUGESTOES.map((s) => (
                  <button key={s} className="assist-sug" onClick={() => perguntar(s)}>{s}</button>
                ))}
              </div>
            )}
            {msgs.map((m, i) => (
              <div key={i} className={`assist-msg ${m.role}`}>
                {m.content}
                {m.role === "assistant" && m.fonte && (
                  <small>{m.fonte === "modelo" ? "Explicado por modelo de linguagem a partir do motor de regras" : m.fonte === "regras" ? "Resposta do motor de regras" : ""}</small>
                )}
              </div>
            ))}
            {carregando && <div className="assist-msg assistant assist-pensando">Calculando…</div>}
            <div ref={fim} />
          </div>
          <form className="assist-form" onSubmit={(e) => { e.preventDefault(); perguntar(texto); }}>
            <input ref={campo} value={texto} onChange={(e) => setTexto(e.target.value)} maxLength={500}
              placeholder="Ex.: quanto meu comprador paga a mais?" aria-label="Sua pergunta" />
            <button className="btn" type="submit" disabled={carregando || !texto.trim()}>Perguntar</button>
          </form>
          <p className="assist-nota">Não substitui o despachante nem assessoria jurídica.</p>
        </aside>
      )}
    </>
  );
}
