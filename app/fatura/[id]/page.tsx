import { notFound } from "next/navigation";
import { PRODUTO_POR_ID, EMPRESA_POR_ID } from "@/data/portfolio";
import { HTS_POR_CODIGO } from "@/data/hts";
import { fmtUSD } from "@/lib/custos";
import Acoes from "./Acoes";

export default function Fatura({ params, searchParams }: { params: { id: string }; searchParams: { fob?: string; inc?: string } }) {
  const p = PRODUTO_POR_ID[params.id];
  if (!p) notFound();
  const e = EMPRESA_POR_ID[p.empresaId];
  const h = HTS_POR_CODIGO[p.hts];
  const fob = Number(searchParams.fob) || p.fobUSD;
  const inc = ["FOB", "CIF", "DDP"].includes(searchParams.inc ?? "") ? searchParams.inc : "FOB";
  const hoje = new Date();
  const numero = `NR-${hoje.getFullYear()}${String(hoje.getMonth() + 1).padStart(2, "0")}-${p.id.slice(0, 4).toUpperCase()}`;
  const total = fob * p.lote;

  return (
    <main className="wrap" style={{ padding: "24px 20px 40px" }}>
      <div className="noprint" style={{ marginBottom: 14 }}>
        <p className="notice">RASCUNHO para revisão do despachante. Não é documento oficial; campos entre colchetes devem ser preenchidos.</p>
        <Acoes numero={numero} produto={p.nome} total={fmtUSD(total)} />
      </div>
      <section className="card" style={{ marginBottom: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 16 }}>
          <div><h1 style={{ margin: 0, fontSize: 24 }}>COMMERCIAL INVOICE — DRAFT</h1><p className="muted" style={{ margin: "4px 0 0" }}>No. {numero} · Date: {hoje.toLocaleDateString("en-US")}</p></div>
          <div style={{ textAlign: "right", fontSize: 13 }}><b>Incoterm:</b> {inc} [named place]<br /><b>Country of origin:</b> Brazil<br /><b>Currency:</b> USD</div>
        </div>
        <div className="grid2" style={{ marginTop: 16, fontSize: 14 }}>
          <div><b>Exporter / Seller</b><br />{e.nome}<br />{e.cidade}, Brazil<br />CNPJ {e.cnpj}</div>
          <div><b>Importer / Buyer</b><br />[IMPORTER NAME]<br />[ADDRESS, USA]<br />[IRS/EIN]</div>
        </div>
        <table style={{ marginTop: 16 }}>
          <thead><tr><th>Description</th><th>HTSUS</th><th className="num">Qty</th><th className="num">Unit price</th><th className="num">Amount</th></tr></thead>
          <tbody>
            <tr><td>{p.nome}<br /><span className="muted">{h.descricaoEN}</span></td><td><span className="mono">{p.hts}</span>*</td><td className="num">{p.lote.toLocaleString("en-US")} {p.unidade === "par" ? "pairs" : p.unidade === "kg" ? "kg" : "units"}</td><td className="num">{fmtUSD(fob)}</td><td className="num">{fmtUSD(total)}</td></tr>
            <tr><td colSpan={4} style={{ textAlign: "right" }}><b>Total {inc}</b></td><td className="num"><b>{fmtUSD(total)}</b></td></tr>
          </tbody>
        </table>
        <p className="muted">* Proposed classification — to be confirmed by a licensed customs broker. Section 301 (Brazil) and other Chapter 99 lines to be declared by the importer of record as applicable.</p>
      </section>
      <section className="card">
        <h1 style={{ margin: 0, fontSize: 22 }}>PACKING LIST — DRAFT</h1>
        <table style={{ marginTop: 12 }}>
          <thead><tr><th>Description</th><th className="num">Qty</th><th className="num">Net weight (kg)</th><th className="num">Gross weight (kg)</th><th>Packages</th></tr></thead>
          <tbody><tr><td>{p.nome}</td><td className="num">{p.lote.toLocaleString("en-US")}</td><td className="num">{(p.pesoKg * p.lote).toLocaleString("en-US")}</td><td className="num">[GROSS]</td><td>[No. AND TYPE OF PACKAGES]</td></tr></tbody>
        </table>
      </section>
    </main>
  );
}
