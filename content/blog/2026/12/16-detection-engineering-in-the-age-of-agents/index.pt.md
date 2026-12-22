---
title: "Engenharia de detecção na era dos agentes"
date: "2026-12-16"
slug: "detection-engineering-in-the-age-of-agents"
description: "LLMs já conseguem rascunhar regras, escrever os testes delas e fazer a triagem do que disparam. O que isso muda para quem faz engenharia de detecção, e quais etapas precisam continuar humanas."
tags: [detection-engineering, agentic-triage, detection-as-code]
illustration: steps
cover: "./cover.pt.svg"
coverAlt: "Seis etapas em fila, da hipótese ao ajuste: uma luminária azul trabalha em cinco delas, e um carimbo amarelo fica na frente de todas as seis"
featuredImage: "./card.webp"
---

import lifecycle from "./figure-1-lifecycle.pt.svg"

Cada etapa da vida de uma detecção agora tem um LLM capaz de fazer um primeiro rascunho dela. Um agente consegue ler um relatório de ameaça e propor uma caçada, escrever a consulta, gerar os logs de teste, olhar cada alerta que a regra dispara e sugerir como ajustá-la. A conclusão tentadora é que engenharia de detecção vira escrever prompts. Não vira. O trabalho sai de digitar e vai para decidir, e as decisões ficam mais caras, não mais baratas.

<Figure src={lifecycle} n={1} alt="Ciclo de vida de uma detecção em seis etapas, com ajuda de um agente em cinco delas e uma etapa humana em todas as seis" caption="Um agente acelera quase todas as etapas. O que ele não pode é ser dono de nenhuma das aprovações." />

## Rascunho: rápido, plausível e às vezes errado

Dê a um modelo uma hipótese ("password spraying contra a VPN a partir de proxies residenciais") e ele escreve, em segundos, uma consulta que parece certa. O modo de falha não é a sintaxe. É uma consulta que roda, não retorna nada e passa na revisão porque ninguém percebe que o campo se chama `src_ip` nos seus dados e `source.ip` na cabeça do modelo.

Três coisas resolvem quase tudo:

- **Dê o seu schema, não o da internet.** Coloque no contexto o dicionário de dados de cada fonte: nomes de campos, tipos, valores de exemplo e as manias ("`user` é minúsculo, menos no conector legado"). Um modelo que conhece os seus campos erra em silêncio muito menos.
- **Faça o rascunho carregar a intenção.** Peça a consulta junto com os campos `intent` e `triage` do [formato de regra de detecção como código](/pt/blog/detection-as-code-from-scratch/). Uma intenção errada é mais fácil de notar do que uma cláusula `where` errada.
- **Rode antes que alguém leia.** O rascunho passa pelo mesmo lint e pelos mesmos testes de fixture que qualquer regra. Quem revisa nunca deveria ser o primeiro a descobrir que a consulta retorna zero linhas com dados reais.

A revisão em si não fica mais curta. Ela muda de formato: menos "esse KQL é válido?" e mais "é esse o comportamento que queremos pegar, e a gente agiria em cima dele?".

## Testes: o maior ganho silencioso

Fixtures escritas à mão são a parte mais fraca da maioria dos pipelines de detecção. A pessoa digita um verdadeiro positivo óbvio e um falso positivo óbvio e segue em frente. É aqui que os agentes pagam o que custam.

**Casos benignos a partir de telemetria real.** Aponte um agente para uma semana de logs de produção da fonte de dados da regra e peça os dez eventos que chegam mais perto de casar sem ser maliciosos. Eles viram fixtures de falso positivo, e são exatamente os casos que vão acordar alguém às 3 da manhã se a regra estiver frouxa demais.

**Casos evasivos de propósito.** Depois peça o contrário: reescreva o verdadeiro positivo do jeito que um atacante faria para escapar exatamente dessa consulta, mudando maiúsculas, codificação, processo pai ou tempo. Cada variante que a regra deixa passar vira uma fixture com `should_match: true` ou uma lacuna conhecida que você documenta na regra. É teste de mutação para detecções.

```yaml title="tests/identity/mfa_fatigue/evasion.yml"
# Gerado pelo agente de testes, revisado por uma pessoa antes do merge.
- name: denials spread across two devices
  should_match: true      # mesmo usuário, mesmo atacante; a regra tem que disparar
- name: one denial every 3 minutes for an hour
  should_match: false     # abaixo do limite por desenho; lacuna documentada
  gap: slow-drip push spam, covered by the daily baseline rule
```

O trabalho da pessoa é aprovar as fixtures, não escrevê-las. É uma mudança real em onde as horas vão parar.

## Triagem: sua regra agora tem um leitor na velocidade da máquina

Quando um agente dá a [primeira olhada em cada alerta](/pt/blog/anatomy-of-an-agentic-triage-pipeline/), uma regra ruidosa deixa de ser um incômodo e vira uma fonte de vereditos confiantes e errados. Duas consequências práticas:

- **Precisão importa mais do que antes.** Um analista aprende a ignorar uma regra com 5% de precisão. Um agente investiga cada disparo com o mesmo cuidado, gasta orçamento em cada um e às vezes se convence de que achou algo. Regras com precisão ruim deveriam ser corrigidas ou aposentadas antes de ir para a frente de um agente.
- **A regra faz parte do prompt.** A investigação do agente começa pelos campos `intent` e `triage` da regra. Intenção vaga gera investigação vaga. Escrever bem esses campos agora é engenharia de detecção, não documentação.

## Ajuste: o agente propõe, os testes protegem

Agentes são bons em notar que 80% dos alertas de uma regra vêm de um único servidor de backup e propor uma exclusão. Também são capazes de ajustar a regra até ela deixar o ataque passar. A proteção é simples e vale a pena exigir no CI: **uma mudança de ajuste nunca pode fazer uma fixture de verdadeiro positivo deixar de casar.** Se fizer, o build falha e uma pessoa decide se a fixture ou o ajuste está errado.

Todo pull request de ajuste também deveria adicionar, como fixture nova, o evento de falso positivo que o motivou, para que o motivo da exclusão fique ao lado da regra e não perdido numa conversa de chat.

## O que continua humano

Olhando o ciclo inteiro, três decisões não passam para o agente, por melhor que ele fique:

1. **O que detectar.** Escolher ameaças a partir do seu modelo de ameaças, dos seus ativos mais críticos e do que você já viu é uma decisão de risco. Um agente pode sugerir; ele não pode responder pela cobertura.
2. **Que risco aceitar.** Cada supressão, limite e lacuna documentada é alguém dizendo "tudo bem deixar isso passar". Essa frase precisa de um nome ao lado.
3. **Se um veredito está certo.** Analistas revisando os vereditos do agente são a verdade de referência da qual todos os outros números dependem. Sem esse ciclo, nada avisa que o sistema está se desviando.

## Três números para acompanhar

Se agentes fazem parte do seu trabalho de detecção, acompanhe estes números por regra e por mês:

- **Taxa de aceitação de rascunhos:** quantas regras rascunhadas pelo agente entram sem mudança de lógica. Baixa quer dizer que falta algo no contexto (schema, exemplos).
- **Evasões que escapam:** quantos casos evasivos gerados a regra deixa passar. Esse número deveria cair conforme a regra amadurece, não subir.
- **Concordância nos vereditos:** com que frequência analistas concordam com a decisão do agente nos alertas dessa regra. Uma queda é o primeiro sinal de que a regra, os dados ou o agente mudaram.

Nada disso precisa de uma plataforma nova. É o pipeline de detecção como código que você já quer ter, com um agente fazendo o primeiro rascunho em cada etapa e uma pessoa assinando cada aprovação.
