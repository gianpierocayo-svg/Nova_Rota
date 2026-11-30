"use client";
import { useState } from "react";

export default function Acoes({ numero, produto, total }: { numero: string; produto: string; total: string }) {
  const [email, setEmail] = useState("despachante.teste@example.com");
  const [msg, setMsg] = useState<string | null>(null);
  async function enviar() {
    const r = await fetch("/api/enviar", { method: "POST", body: JSON.stringify({ email, numero, produto, total, url: window.location.href }) });
    const j = await r.json();
    setMsg(j.ok ? (j.simulado ? "Envio simulado (configure RESEND_API_KEY para enviar de verdade)." : "Rascunho enviado ao despachante.") : "Não foi possível enviar.");
  }
  return (
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
      <button className="btn" onClick={() => window.print()}>Salvar como PDF</button>
      <input style={{ maxWidth: 280 }} value={email} onChange={(e) => setEmail(e.target.value)} aria-label="E-mail do despachante" />
      <button className="btn sec" onClick={enviar}>Enviar ao despachante</button>
      {msg && <span className="muted">{msg}</span>}
    </div>
  );
}
