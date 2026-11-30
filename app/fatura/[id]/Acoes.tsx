"use client";
import { useEffect, useState } from "react";

// Envio pelo próprio e-mail do usuário (mailto): sem servidor de e-mail, sem chave,
// e a mensagem sai da conta da empresa, que é quem o despachante conhece.
export default function Acoes({ numero, produto, total }: { numero: string; produto: string; total: string }) {
  const [email, setEmail] = useState("");
  const [url, setUrl] = useState("");
  const [aberto, setAberto] = useState(false);
  useEffect(() => setUrl(window.location.href), []);

  const assunto = `Rascunho de fatura comercial ${numero} — revisão`;
  const corpo = [
    "Olá,",
    "",
    `Segue o rascunho da fatura comercial ${numero} (${produto}, total ${total}) para sua revisão:`,
    url,
    "",
    "A classificação HTSUS é uma proposta e precisa da sua confirmação. Os campos entre colchetes ainda devem ser preenchidos.",
    "Para anexar em PDF, abra o link e use \"Salvar como PDF\".",
    "",
    "Obrigado.",
  ].join("\n");
  const href = `mailto:${encodeURIComponent(email.trim())}?subject=${encodeURIComponent(assunto)}&body=${encodeURIComponent(corpo)}`;

  return (
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
      <button className="btn" onClick={() => window.print()}>Salvar como PDF</button>
      <input style={{ maxWidth: 280 }} type="email" value={email} onChange={(e) => setEmail(e.target.value)}
        placeholder="E-mail do despachante" aria-label="E-mail do despachante" />
      <a className="btn sec" href={href} onClick={() => setAberto(true)}>Enviar ao despachante</a>
      {aberto && <span className="muted">Abrimos o seu e-mail com a mensagem pronta. Revise e envie de lá.</span>}
    </div>
  );
}
