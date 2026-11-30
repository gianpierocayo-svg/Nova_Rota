import { NextResponse } from "next/server";

// Vigilância: busca avisos recentes no Federal Register (API pública, sem chave).
// Fallback: último aviso conhecido, para a demo nunca ficar vazia.
const FALLBACK = [
  {
    title: "Notice of Action in the Section 301 Investigation of Brazil's Acts, Policies, and Practices",
    publication_date: "2026-07-20",
    html_url: "https://www.federalregister.gov/d/2026-14654",
    agency: "Office of the United States Trade Representative",
    type: "Notice",
  },
];

export const revalidate = 3600;

export async function GET() {
  const q = new URLSearchParams({
    "conditions[term]": "Brazil \"section 301\"",
    order: "newest",
    per_page: "8",
    "fields[]": "title",
  });
  q.append("fields[]", "publication_date");
  q.append("fields[]", "html_url");
  q.append("fields[]", "type");
  q.append("fields[]", "agencies");
  try {
    const res = await fetch(`https://www.federalregister.gov/api/v1/documents.json?${q}`, { next: { revalidate: 3600 } });
    if (!res.ok) throw new Error(String(res.status));
    const j = (await res.json()) as { results?: { title: string; publication_date: string; html_url: string; type: string; agencies?: { name: string }[] }[] };
    const itens = (j.results ?? []).map((r) => ({ title: r.title, publication_date: r.publication_date, html_url: r.html_url, type: r.type, agency: r.agencies?.[0]?.name ?? "" }));
    return NextResponse.json({ ao_vivo: true, itens: itens.length ? itens : FALLBACK, consultadoEm: new Date().toISOString() });
  } catch {
    return NextResponse.json({ ao_vivo: false, itens: FALLBACK, consultadoEm: new Date().toISOString() });
  }
}
