import { describe, it, expect } from "vitest";
import { analisar, respostaLocal, contextoParaModelo } from "@/lib/decisao";

describe("camada de decisão", () => {
  const a = analisar("sapato-social")!;
  const [rep, div, abs] = a.opcoes;

  it("três caminhos para produto afetado", () => {
    expect(a.opcoes.map((o) => o.id)).toEqual(["repassar", "dividir", "absorver"]);
  });
  it("repassar mantém o FOB e a margem de hoje", () => {
    expect(rep.fobUSD).toBe(a.p.fobUSD);
    expect(rep.margemPct).toBeCloseTo(a.hoje.margemExportadorPct, 6);
  });
  it("absorver devolve o comprador ao custo de antes", () => {
    expect(abs.custoComprador).toBeCloseTo(a.antes.custoPostoComprador, 6);
    expect(Math.abs(abs.aumentoCompradorPct)).toBeLessThan(1e-6);
  });
  it("dividir fica entre os dois extremos", () => {
    expect(div.margemPct).toBeLessThan(rep.margemPct);
    expect(div.margemPct).toBeGreaterThan(abs.margemPct);
    expect(div.custoComprador).toBeLessThan(rep.custoComprador);
    expect(div.custoComprador).toBeGreaterThan(abs.custoComprador);
  });
  it("produto isento não recebe opções", () => {
    expect(analisar("cafe-torrado")!.opcoes).toHaveLength(0);
  });
  it("tarifa hipotética aumenta o que o comprador paga ao repassar", () => {
    const b = analisar("sapato-social", { extraPct: 10 })!;
    expect(b.opcoes[0].custoComprador).toBeGreaterThan(rep.custoComprador);
  });
  it("produto inexistente devolve null", () => {
    expect(analisar("nao-existe")).toBeNull();
  });
});

describe("assistente sem modelo", () => {
  const a = analisar("sapato-social")!;
  it("pergunta de preço compara as três opções", () => {
    const r = respostaLocal("Repassar, dividir ou absorver?", a);
    expect(r).toMatch(/Repassar/);
    expect(r).toMatch(/absorver/);
  });
  it("pergunta sobre despachante lista o código e camadas pendentes", () => {
    const r = respostaLocal("O que devo confirmar com o despachante?", a);
    expect(r).toContain("6403.99.60");
    expect(r).toMatch(/fonte primária/);
  });
  it("mel orgânico aponta a camada a verificar", () => {
    const r = respostaLocal("o que confirmar?", analisar("mel-organico")!);
    expect(r).toMatch(/pode não se aplicar/);
  });
  it("contexto do modelo traz fontes e não traz dados pessoais", () => {
    const c = contextoParaModelo(a);
    expect(c.camadas.every((x) => x.fonte.length > 0)).toBe(true);
    expect(JSON.stringify(c)).not.toMatch(/cnpj/i);
  });
});
