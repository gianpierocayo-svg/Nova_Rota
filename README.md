# Nova Rota: copiloto de exportação Brasil → EUA

**Trilha 07 · Logística & automação · Hack Brasil 2026** · Demo: https://nova-rota-sandy.vercel.app/

Desde 22/07/2026, a maioria dos produtos do Brasil paga **25% adicionais** nos EUA (Seção 301, HTSUS 9903.05.01). Desde 24/07/2026, parte deles paga mais **12,5%** (Seção 301 de trabalho forçado), até **37,5%** em calçados, móveis, máquinas e confecções. Uma pequena exportadora não sabe, sem ajuda especializada, quanto o comprador vai pagar nem quanto de margem lhe resta.

O **Nova Rota** responde, produto a produto:

1. **Classificação proposta**: o texto do produto vira até 3 códigos HTSUS com justificativa e confiança. A pessoa confirma.
2. **Pilha tarifária com fonte e data**: alíquota base + camadas adicionais, cada uma com fonte, vigência e status (*aplica*, *isento*, *a verificar*). Camadas não confirmadas em fonte primária aparecem como faixa, nunca como certeza.
3. **O que fazer com o seu preço**: três caminhos lado a lado, **repassar, dividir ou absorver** a tarifa, com o que o comprador paga, a margem que sobra e o lucro por lote. Por baixo: custo posto, margem por Incoterm e FOB para manter o preço de antes.
4. **Rascunho de fatura comercial e packing list**: imprimível em PDF e enviado ao despachante pelo e-mail da própria empresa (mensagem pronta, sem servidor de e-mail).
5. **Assistente**: tira dúvidas sobre o produto e o cenário em linguagem simples. O servidor recalcula os números com o motor de regras e o modelo só explica; funciona com qualquer modelo aberto em provedor compatível com a API da OpenAI (Groq, OpenRouter, Cerebras…) e, sem chave, responde com regras determinísticas.
6. **Vigilância**: cada medida é um dado versionado. O portfólio é recalculado por data, as mudanças são destacadas e avisos novos chegam ao vivo pela API pública do Federal Register.

**Princípio:** o modelo propõe, as regras calculam e a pessoa confirma.

## Evidências

- `npm test`: **27 testes** da pilha tarifária, do modelo de custos e da classificação.
- `npm run eval`: acerto da classificação num conjunto de **20 descrições** escritas pela equipe. Top-1: 19/20; top-3: 20/20. O catálogo do MVP tem 13 linhas HTS, por isso o número é otimista e não generaliza: com o HTS completo, a precisão precisa ser medida de novo.

## Arquitetura

```
Next.js (Vercel)
├─ data/hts.ts            catálogo HTSUS (subconjunto) — base "General" a conferir na USITC
├─ data/medidas.ts        camadas tarifárias versionadas (fonte, vigência, verificação, status por prefixo HTS)
├─ data/portfolio.ts      3 empresas e 7 produtos FICTÍCIOS
├─ lib/classificar.ts     recuperação no catálogo + LLM opcional (só escolhe códigos existentes)
├─ lib/tarifas.ts         pilha tarifária por produto e data
├─ lib/custos.ts          custo posto, margem, FOB para manter o preço (funções puras, testadas)
├─ lib/decisao.ts         repassar / dividir / absorver + contexto do assistente (testado)
├─ app/api/assistente     assistente: motor de regras + modelo aberto opcional, limite por IP
├─ app/api/federal-register   vigilância ao vivo (API pública, sem chave) com fallback
```

Variáveis opcionais:
- Assistente: `LLM_API_KEY`, `LLM_BASE_URL` (padrão `https://api.groq.com/openai/v1`) e `LLM_MODEL` (padrão `openai/gpt-oss-120b`, pesos abertos).
- Justificativa da classificação: `ANTHROPIC_API_KEY` e `NOVA_ROTA_MODEL`.

Sem elas, tudo funciona em modo determinístico.

## Fontes

- USTR, Notice of Action, Section 301 Brazil: [Federal Register 2026-14654](https://www.federalregister.gov/d/2026-14654). 25%, HTSUS 9903.05.01, em vigor desde 22/07/2026.
- MDIC, alcance das medidas (Agência Gov, 24/07/2026): 12,5% de trabalho forçado e 37,5% acumulado. **Pendente de conferência em fonte primária.**
- HTS da USITC: alíquotas base (conferir cada código antes do uso real).

## Limites

Rascunho fundamentado. **Não** apresenta declarações à alfândega, **não** substitui o despachante licenciado e **não** é assessoria jurídica. Não sugere subfaturar, reclassificar sem base nem desviar cargas. Valor aduaneiro = FOB (premissa a confirmar). Demo apenas com dados fictícios.

## Rodar

```bash
npm install && npm test && npm run dev
```

## Identidade visual

- Cores: Petróleo `#0F292E` (primária), Turquesa Rota `#0D9488` (acento), Lima `#84CC16` (margem / favorável), fundo `#F8FAFC`.
- Tipografia: Archivo 800/500 (marca e títulos), Inter (interface), IBM Plex Mono (códigos HTSUS e decomposição de impostos), servidas localmente via `@fontsource`.
- Logo e ícone em `public/brand/` e `app/icon.svg`.

## Licença

MIT. Dados de empresas e produtos da demo são fictícios.
