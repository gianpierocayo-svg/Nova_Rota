import { MEDIDAS } from "@/data/medidas";
import { HTS_POR_CODIGO, HTS_FONTE } from "@/data/hts";
import type { Aliquota, Medida, Produto, StatusCamada } from "./types";

export interface CamadaCalculada {
  id: string;
  nome: string;
  pct: number; // adicional ad valorem (0 se não aplica)
  status: StatusCamada | "nao_vigente";
  fonte: { nome: string; url: string };
  verificadoEm: string | null;
  vigenciaDesde?: string;
  proposta?: boolean;
  observacao?: string;
}

export interface Pilha {
  hts: string;
  base: Aliquota;
  baseFonte: string;
  camadas: CamadaCalculada[];
  adicionalMin: number; // só camadas que certamente aplicam
  adicionalMax: number; // inclui camadas "verificar"
}

const limpar = (c: string) => c.replace(/\./g, "");

export function statusDaMedida(m: Medida, p: Pick<Produto, "hts" | "organico">): StatusCamada {
  if (m.condicoes?.organicoIsento && p.organico) {
    // a condição de orgânico só vale onde a medida não define outro status mais específico como "aplica"
    const s = statusPorPrefixo(m, p.hts);
    if (s !== "aplica" || limpar(p.hts).startsWith("0409")) return "isento";
  }
  return statusPorPrefixo(m, p.hts);
}

function statusPorPrefixo(m: Medida, hts: string): StatusCamada {
  const cod = limpar(hts);
  let melhor: { len: number; s: StatusCamada } | null = null;
  for (const [prefixo, s] of Object.entries(m.status)) {
    if (cod.startsWith(prefixo) && (!melhor || prefixo.length > melhor.len)) melhor = { len: prefixo.length, s };
  }
  return melhor?.s ?? "aplica";
}

export interface OpcoesPilha {
  data?: Date; // data de referência (padrão: agora)
  incluirPropostas?: boolean;
}

export function pilhaTarifaria(p: Pick<Produto, "hts" | "organico">, opcoes: OpcoesPilha = {}): Pilha {
  const data = opcoes.data ?? new Date();
  const linha = HTS_POR_CODIGO[p.hts];
  if (!linha) throw new Error(`HTS desconhecido: ${p.hts}`);
  const camadas: CamadaCalculada[] = MEDIDAS.filter((m) => !m.proposta || opcoes.incluirPropostas).map((m) => {
    const vigente = m.proposta ? !!opcoes.incluirPropostas : data >= new Date(m.vigenciaDesde);
    const status = vigente ? statusDaMedida(m, p) : "nao_vigente";
    return {
      id: m.id,
      nome: m.nome,
      pct: status === "aplica" || status === "verificar" ? m.pct : 0,
      status,
      fonte: m.fonte,
      verificadoEm: m.verificadoEm,
      vigenciaDesde: m.vigenciaDesde,
      proposta: m.proposta,
      observacao: m.observacao,
    };
  });
  const adicionalMin = camadas.filter((c) => c.status === "aplica").reduce((s, c) => s + c.pct, 0);
  const adicionalMax = camadas.filter((c) => c.status === "aplica" || c.status === "verificar").reduce((s, c) => s + c.pct, 0);
  return { hts: p.hts, base: linha.base, baseFonte: HTS_FONTE, camadas, adicionalMin, adicionalMax };
}

export function descreverAliquota(a: Aliquota): string {
  if (a.tipo === "livre") return "Livre (0%)";
  if (a.tipo === "ad_valorem") return `${a.pct.toLocaleString("pt-BR")}%`;
  return `US$ ${a.valorUSD.toLocaleString("pt-BR", { maximumFractionDigits: 4 })}/${a.por}`;
}
