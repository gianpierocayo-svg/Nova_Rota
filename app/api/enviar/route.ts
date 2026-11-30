import { NextResponse } from "next/server";

// E-mail ao despachante via Resend. Sem RESEND_API_KEY: modo simulado.
export async function POST(req: Request) {
  const { email, numero, produto, total, url } = (await req.json()) as Record<string, string>;
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email ?? "")) return NextResponse.json({ ok: false }, { status: 400 });
  const html = `<p>Olá! Segue rascunho de fatura comercial <b>${numero}</b> (${produto}, total ${total}) gerado pelo Nova Rota para sua revisão.</p>
<p><a href="${url}">Abrir rascunho</a></p><p>Classificação HTSUS proposta, a confirmar.</p>`;
  const key = process.env.RESEND_API_KEY;
  if (!key) return NextResponse.json({ ok: true, simulado: true });
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: process.env.RESEND_FROM ?? "Nova Rota <onboarding@resend.dev>", to: [email], subject: `Rascunho de fatura ${numero}`, html }),
  });
  return NextResponse.json({ ok: r.ok, simulado: false }, { status: r.ok ? 200 : 502 });
}
