import { describe, expect, it } from "vitest";
import { pilhaTarifaria } from "@/lib/tarifas";
import { calcular, fobParaManterCustoPosto, impostoBase, PREMISSAS_PADRAO } from "@/lib/custos";
import { classificarPorRegras } from "@/lib/classificar";
import { PRODUTO_POR_ID } from "@/data/portfolio";
import { HTS_POR_CODIGO } from "@/data/hts";

const hoje = new Date("2026-11-30T12:00:00-03:00");
const antes = new Date("2026-07-01T12:00:00-03:00");

describe("pilha tarifária", () => {
  it("calçado de couro: 25% + 12,5% hoje (37,5% adicional)", () => {
    const p = pilhaTarifaria(PRODUTO_POR_ID["sapato-social"], { data: hoje });
    expect(p.adicionalMin).toBe(37.5);
  });
  it("antes de 22/07/2026 nenhuma camada adicional vigorava", () => {
    const p = pilhaTarifaria(PRODUTO_POR_ID["sapato-social"], { data: antes });
    expect(p.adicionalMax).toBe(0);
    expect(p.camadas.every((c) => c.status === "nao_vigente")).toBe(true);
  });
  it("entre 22/07 e 24/07 só os 25%", () => {
    const p = pilhaTarifaria(PRODUTO_POR_ID["sapato-social"], { data: new Date("2026-07-23T12:00:00Z") });
    expect(p.adicionalMin).toBe(25);
  });
  it("café torrado: isento das duas camadas", () => {
    const p = pilhaTarifaria(PRODUTO_POR_ID["cafe-torrado"], { data: hoje });
    expect(p.adicionalMax).toBe(0);
  });
  it("mel orgânico: isento dos 25%, camada de 12,5% fica como 'verificar' (faixa 0–12,5%)", () => {
    const p = pilhaTarifaria(PRODUTO_POR_ID["mel-organico"], { data: hoje });
    expect(p.camadas.find((c) => c.id === "s301-brasil")!.status).toBe("isento");
    expect(p.adicionalMin).toBe(0);
    expect(p.adicionalMax).toBe(12.5);
  });
  it("mel convencional: 25% fica 'verificar'", () => {
    const p = pilhaTarifaria({ hts: "0409.00.00", organico: false }, { data: hoje });
    expect(p.camadas.find((c) => c.id === "s301-brasil")!.status).toBe("verificar");
  });
  it("proposta de 25/11 só afeta aeronaves (cap. 88), não o portfólio", () => {
    const p = pilhaTarifaria(PRODUTO_POR_ID["mesa-jantar"], { data: hoje, incluirPropostas: true });
    expect(p.camadas.find((c) => c.id === "proposta-2026-11-25")!.status).toBe("isento");
  });
  it("toda camada tem fonte e o 12,5% está marcado como pendente de verificação", () => {
    const p = pilhaTarifaria(PRODUTO_POR_ID["sapato-social"], { data: hoje });
    expect(p.camadas.every((c) => c.fonte.url.startsWith("https://"))).toBe(true);
    expect(p.camadas.find((c) => c.id === "s301-flip")!.verificadoEm).toBeNull();
  });
});

describe("custo e margem", () => {
  const sapato = PRODUTO_POR_ID["sapato-social"];
  const base = HTS_POR_CODIGO[sapato.hts].base;

  it("imposto específico por kg (mel)", () => {
    expect(impostoBase({ tipo: "especifica", valorUSD: 0.019, por: "kg" }, 10, { pesoKg: 0.5 })).toBeCloseTo(0.0095, 6);
  });
  it("custo posto = FOB + frete + seguro + impostos + taxas", () => {
    const r = calcular(sapato, base, 37.5);
    const esperado = 38 + 1.6 + 0.2 + 38 * 0.085 + 38 * 0.375 + 38 * 0.0047;
    expect(r.custoPostoComprador).toBeCloseTo(esperado, 6);
  });
  it("em FOB a margem do exportador não muda com a tarifa (quem paga é o comprador)", () => {
    expect(calcular(sapato, base, 0).margemExportadorPct).toBeCloseTo(calcular(sapato, base, 37.5).margemExportadorPct, 9);
  });
  it("em DDP o exportador absorve o adicional", () => {
    const sem = calcular(sapato, base, 0, { ...PREMISSAS_PADRAO, incoterm: "DDP" });
    const com = calcular(sapato, base, 37.5, { ...PREMISSAS_PADRAO, incoterm: "DDP" });
    expect(com.lucroUnitUSD).toBeCloseTo(sem.lucroUnitUSD - 38 * 0.375, 6);
  });
  it("FOB para manter o custo posto do comprador cai e reduz a margem", () => {
    const r = fobParaManterCustoPosto(sapato, base, 37.5);
    expect(r.fobNovo).toBeLessThan(38);
    expect(r.margemPct).toBeLessThan(calcular(sapato, base, 0).margemExportadorPct);
    // verificação: com o FOB novo, o custo posto volta ao de antes
    const depois = calcular(sapato, base, 37.5, { ...PREMISSAS_PADRAO, fobUSD: r.fobNovo }).custoPostoComprador;
    expect(depois).toBeCloseTo(calcular(sapato, base, 0).custoPostoComprador, 6);
  });
  it("câmbio mais alto aumenta a margem em reais convertidos", () => {
    const a = calcular(sapato, base, 37.5, { ...PREMISSAS_PADRAO, cambio: 5 });
    const b = calcular(sapato, base, 37.5, { ...PREMISSAS_PADRAO, cambio: 6 });
    expect(b.margemExportadorPct).toBeGreaterThan(a.margemExportadorPct);
  });
});

describe("classificação", () => {
  it("propõe no máximo 3 candidatos, sempre do catálogo", () => {
    const c = classificarPorRegras("sapato de couro masculino");
    expect(c.length).toBeLessThanOrEqual(3);
    expect(c.every((x) => HTS_POR_CODIGO[x.codigo])).toBe(true);
    expect(c[0].codigo).toBe("6403.99.60");
  });
  it("texto sem relação não inventa código", () => {
    expect(classificarPorRegras("serviço de consultoria jurídica")).toHaveLength(0);
  });
});
