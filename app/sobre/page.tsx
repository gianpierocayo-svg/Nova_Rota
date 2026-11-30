import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Nova Rota — o que é e para quem",
  description: "Copiloto de exportação Brasil→EUA para pequenas empresas: da tarifa à decisão de preço, antes de fechar o pedido.",
};

const ETAPAS = [
  { t: "Classificar", d: "O texto do produto vira até 3 códigos HTSUS com justificativa. A pessoa escolhe e o despachante confirma." },
  { t: "Montar a pilha tarifária", d: "Alíquota base e cada camada adicional (Seção 301 Brasil, trabalho forçado, propostas), com fonte, vigência e status." },
  { t: "Decidir o preço", d: "Quanto o comprador passa a pagar e o que acontece com a margem ao repassar, dividir ou absorver a tarifa." },
  { t: "Gerar documentos", d: "Rascunho de fatura comercial e packing list, enviado ao despachante pelo e-mail da própria empresa." },
  { t: "Vigiar as regras", d: "Avisos do Federal Register ao vivo; quando uma medida muda, o portfólio é recalculado." },
];

export default function Sobre() {
  return (
    <main className="wrap sobre" style={{ paddingBottom: 56 }}>
      <section className="hero">
        <h1>Nova Rota: do tarifaço à decisão de preço, antes de fechar o pedido.</h1>
        <p>
          Desde julho de 2026, produtos brasileiros pagam até 37,5% de tarifa adicional para entrar nos EUA. Grandes
          exportadoras têm equipes de comércio exterior para refazer preço e documentos a cada mudança. As pequenas, não.
          O Nova Rota é o copiloto que faz esse trabalho com elas.
        </p>
      </section>

      <div className="grid2" style={{ marginTop: 24 }}>
        <section className="card">
          <h2>Para quem</h2>
          <p>
            Micro e pequenas empresas brasileiras que vendem ou querem vender para os Estados Unidos, como fábricas de
            calçados, móveis, confecção e alimentos, e os despachantes aduaneiros que as atendem.
          </p>
          <p className="muted">
            Segundo o MDIC, 3.651 das 9.554 empresas que exportaram para os EUA em 2024 eram micro, pequenas ou MEI.
          </p>
        </section>
        <section className="card">
          <h2>O problema</h2>
          <p>
            Consultar a tarifa já é possível de graça, por exemplo no painel da ApexBrasil. O que falta é a pergunta
            seguinte: com essa tarifa, a que preço eu vendo, quem paga a diferença e quanto eu ainda ganho?
          </p>
        </section>
      </div>

      <section className="card" style={{ marginTop: 18 }}>
        <h2>O que o Nova Rota faz</h2>
        <ol className="etapas">
          {ETAPAS.map((e) => (
            <li key={e.t}><b>{e.t}.</b> {e.d}</li>
          ))}
        </ol>
      </section>

      <div className="grid2" style={{ marginTop: 18 }}>
        <section className="card">
          <h2>Como funciona</h2>
          <p><b>O modelo propõe, as regras calculam, a pessoa confirma.</b></p>
          <p>
            Todas as contas saem de um motor de regras determinístico, com 27 testes automatizados. Cada camada tarifária
            é um dado versionado com fonte (USTR, Federal Register, HTS da USITC) e data de verificação; o que ainda não foi
            conferido em fonte primária aparece como faixa, nunca como certeza.
          </p>
          <p>
            O assistente usa um modelo de pesos abertos (gpt-oss-120b, via Groq) apenas para explicar, em linguagem simples,
            os números que o motor já calculou. Sem chave de modelo, responde pelas próprias regras.
          </p>
        </section>
        <section className="card">
          <h2>Limites</h2>
          <ul className="etapas">
            <li>A classificação HTSUS é uma proposta: quem confirma é um despachante licenciado.</li>
            <li>Alíquotas base e premissas (valor aduaneiro = FOB, taxas MPF/HMF, câmbio) estão à vista e são editáveis.</li>
            <li>As empresas e os produtos da demo são fictícios.</li>
            <li>Não é assessoria jurídica nem aduaneira.</li>
          </ul>
        </section>
      </div>

      <section className="card" style={{ marginTop: 18 }}>
        <h2>Experimente</h2>
        <p>Sem cadastro. Comece pelo portfólio ou abra direto o simulador de um produto.</p>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <Link className="btn" href="/">Abrir o portfólio</Link>
          <Link className="btn sec" href="/produto/sapato-social?assistente=1">Simular um produto com o assistente</Link>
          <a className="btn sec" href="https://github.com/gianpierocayo-svg/Nova_Rota" target="_blank" rel="noreferrer">Ver o código no GitHub</a>
        </div>
        <p className="muted" style={{ marginTop: 14 }}>Equipe NOVA · Hack Brasil 2026 · Trilha Logística &amp; automação</p>
      </section>
    </main>
  );
}
