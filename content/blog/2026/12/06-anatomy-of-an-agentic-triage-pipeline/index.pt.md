---
title: "Anatomia de um pipeline de triagem com agentes"
date: "2026-12-06"
slug: "anatomy-of-an-agentic-triage-pipeline"
description: "Uma arquitetura de referência para colocar um agente de LLM na frente da sua fila de alertas: o que ele lê, o que ele pode tocar, quem confere o trabalho dele e como ele melhora."
tags: [agentic-triage, architecture, soc]
illustration: layers
cover: "./cover.pt.svg"
coverAlt: "Uma bancada em miniatura: cartões de alerta passam por uma máquina e uma esteira, uma luminária azul lê um deles e um carimbo amarelo decide o que acontece com o veredito"
featuredImage: "./card.webp"
---

import architecture from "./figure-1-architecture.pt.svg"
import routing from "./figure-2-routing.pt.svg"

Um agente que faz triagem de alertas não é um chatbot com acesso ao SIEM. É um sistema de produção com entradas, permissões, saídas e modos de falha, e precisa do mesmo cuidado de desenho que qualquer outro. Este artigo é a arquitetura de referência à qual eu sempre volto. Os próximos aprofundam cada parte.

<Figure src={architecture} n={1} alt="Arquitetura: detecções, roteador, agente de triagem com ferramentas e contexto, veredito, revisão, ações, ciclo de feedback" caption="Três zonas. Código determinístico decide o que o agente vê e o que acontece com o veredito dele; o agente só investiga." />

A propriedade mais importante desse desenho aparece nas cores: o agente é uma caixa azul no meio. Tudo que decide *se* ele roda e *o que acontece* com a saída dele é código determinístico ou uma pessoa.

## O roteador: decidir o que o agente vê

Nem todo alerta merece o tempo de um agente. O roteador fica entre as detecções e o agente e faz antes três coisas baratas:

- **Deduplica.** Alertas quase idênticos são agrupados (por exemplo [com MinHash](/pt/blog/finding-duplicate-alerts-with-minhash/)) e o agente investiga um representante por grupo.
- **Enriquece.** Dono do ativo, papel do usuário, criticidade, listas do que é conhecido e legítimo. Consultas determinísticas são mais rápidas, mais baratas e mais confiáveis do que pedir ao agente para encontrar isso.
- **Aplica regras fixas.** Alguns alertas sempre vão direto para uma pessoa (qualquer coisa que toque segredos de produção, por exemplo). Alguns são sempre fechados (um scanner conhecido). Escreva isso como regra, não como instrução num prompt.

## O agente: investigar, não agir

O agente recebe um alerta, um objetivo ("decida se isto é malicioso, benigno ou precisa de uma pessoa, e mostre a evidência") e duas coisas para trabalhar.

**Ferramentas.** Funções pequenas, tipadas e somente leitura: rodar esta consulta no SIEM, pegar a árvore de processos no EDR, ver os logins recentes deste usuário, checar este hash na inteligência de ameaças. Cada ferramenta tem um schema estreito e um limite de tempo e de linhas. O agente não recebe um console de consulta livre.

**Contexto.** Os runbooks da regra que disparou, os últimos vereditos em alertas parecidos e as notas que os analistas deixaram neles. O contexto é buscado por alerta, não enfiado num prompt gigante.

> [!IMPORTANT]
> Somente leitura por padrão. Um agente que consegue isolar uma máquina é um agente que pode ser convencido a isolar a máquina errada. Ações ficam depois da etapa de revisão.

A investigação é um ciclo: planejar, chamar uma ferramenta, ler o resultado, decidir o próximo passo. Limite esse ciclo, em passos e em custo, e trate o limite atingido como um sinal ("este aqui precisa de uma pessoa"), não como um erro.

## O veredito: estruturado, com evidência

A saída do agente não é prosa. É um registro:

```json title="verdict.json"
{
  "alert_group": "grp_7f3a",
  "verdict": "benign",
  "confidence": 0.86,
  "summary": "Encoded PowerShell from the patch-management agent on a managed workstation.",
  "evidence": [
    {"tool": "edr.process_tree", "finding": "parent is the patch agent, signed"},
    {"tool": "siem.query", "finding": "same command on 214 hosts in the last 7 days"}
  ],
  "open_questions": [],
  "steps": 4
}
```

A estrutura faz três trabalhos. A etapa de revisão consegue rotear a partir dela. Analistas conferem a evidência em vez de reler uma história. E cada registro é um caso de teste futuro.

## A revisão: rotear por risco e confiança

Quem olha um veredito deveria depender de duas coisas ao mesmo tempo: o tamanho do estrago se o agente estiver errado, e o quanto ele está seguro.

<Figure src={routing} n={2} alt="Matriz 2x2: impacto se estiver errado contra confiança do agente decide quem revisa um veredito" caption="Só o canto inferior direito fecha sem uma pessoa, e mesmo ali cada fechamento é registrado e amostrado." />

Só a confiança não basta: um agente confiante pode estar confiantemente errado sobre um admin de domínio. Só o impacto também não basta: mandar todo alerta de alto impacto para uma pessoa, mesmo com evidência esmagadora, reconstrói a fila que você queria diminuir. Comece com a linha de cima grande e o canto inferior direito pequeno, e mova a linha conforme os dados de avaliação justificarem.

## O ciclo de feedback: cada revisão é um caso de teste

Quando um analista aprova ou corrige um veredito, essa decisão é o dado mais valioso que o sistema produz. Guarde-a junto com o alerta, a evidência do agente e a correção. Com o tempo isso vira um conjunto de avaliação, e toda mudança em prompts, ferramentas ou modelos roda contra ele antes de ir para produção.

Sem esse ciclo você não consegue responder a única pergunta que importa: *o agente continua certo?* Modelos mudam, detecções mudam, atacantes mudam. Um agente de triagem sem avaliação é um sistema que se degrada em silêncio.

## Checklist de desenho

- [ ] Roteador determinístico na frente do agente: deduplicar, enriquecer, regras fixas.
- [ ] Ferramentas tipadas, somente leitura e com limite de tempo e de linhas.
- [ ] Contexto buscado por alerta, com runbooks e vereditos anteriores.
- [ ] Limites de passos e de custo; atingir um limite manda para uma pessoa.
- [ ] Vereditos são registros estruturados com evidência.
- [ ] O roteamento da revisão usa impacto *e* confiança.
- [ ] Ações só acontecem depois da revisão.
- [ ] Todo veredito revisado entra num conjunto de avaliação.
- [ ] Toda chamada de ferramenta e todo veredito ficam registrados e pesquisáveis.

O próximo artigo olha para as pessoas nesse desenho: [os papéis novos que surgem em volta de um agente de triagem](/pt/blog/new-roles-for-the-agentic-soc/).
