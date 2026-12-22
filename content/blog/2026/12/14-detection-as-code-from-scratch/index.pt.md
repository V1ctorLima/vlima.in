---
title: "Detecção como código do zero, parte 1: o pipeline"
date: "2026-12-14"
slug: "detection-as-code-from-scratch"
description: "Regras no git, testes no CI, deploy por merge: um setup mínimo de detecção como código que dá para montar em uma semana, e por que os agentes tornam isso urgente."
tags: [detection-as-code, detection-engineering, architecture]
illustration: grid
cover: "./cover.pt.svg"
coverAlt: "Cartões de regra numa esteira passam por um carimbo amarelo e três portais brancos, chegam a um servidor, e um medidor os manda de volta ao começo"
featuredImage: "./card.webp"
---

import pipeline from "./figure-1-pipeline.pt.svg"

Detecção como código é tratar detecções do jeito que tratamos software: escritas em arquivos, guardadas em controle de versão, revisadas, testadas automaticamente e publicadas por um pipeline em vez de à mão num console. Nada disso é novo. O que é novo é a pressão: quando um agente investiga cada alerta que suas regras produzem, uma regra ruim não custa mais dez minutos de um analista. Custa um veredito confiante e errado na velocidade da máquina.

Esta primeira parte é o pipeline mínimo. A parte 2 aprofunda os testes com simulação de ataques.

<Figure src={pipeline} n={1} alt="Pipeline: regra, pull request, lint, teste, conversão, deploy, monitoramento, de volta a um pull request" caption="Uma regra faz o mesmo caminho que o código. O ciclo de baixo é o que transforma ajuste em mudança revisada, em vez de edição no console." />

## O repositório

Comece com um repositório e uma estrutura sem graça. Sem graça é bom: qualquer pessoa do time deveria achar uma regra em segundos.

```text title="detections/"
detections/
├── rules/
│   ├── identity/
│   │   └── mfa_fatigue.yml
│   └── endpoint/
│       └── encoded_powershell.yml
├── tests/
│   ├── identity/mfa_fatigue/
│   │   ├── true_positive.jsonl
│   │   └── false_positive.jsonl
│   └── endpoint/encoded_powershell/
├── schema/rule.schema.json
└── tools/
    ├── lint.py
    ├── test.py
    └── deploy.py
```

## O formato da regra

Use [Sigma](https://github.com/SigmaHQ/sigma) se o seu SIEM tiver um bom backend para ele; senão, um formato YAML pequeno e seu, que embrulha consultas nativas, funciona bem. De qualquer jeito, uma regra carrega mais do que a consulta. Ela carrega a intenção de que pessoas e agentes vão precisar depois.

```yaml title="rules/identity/mfa_fatigue.yml"
id: 3c1e9a52-6b0f-4d1e-9a6f-0f6f3f0c2b11
title: MFA fatigue - many push denials for one user
status: stable
severity: high
owner: detection-engineering
attack: [T1621]
query: |
  auth_logs
  | where event == "mfa_push" and result == "denied"
  | summarize denials = count() by user, bin(time, 10m)
  | where denials >= 5
intent: >
  An attacker with a valid password is spamming push requests until the user
  accepts one. Benign when a user's device is misconfigured and retries.
triage:
  - Did any push get approved after the denials?
  - Is the source IP new for this user?
  - Did the user report it?
```

Os campos `intent` e `triage` são o que torna a regra utilizável por um [agente de triagem](/pt/blog/anatomy-of-an-agentic-triage-pipeline/). Também a tornam utilizável pelo analista de plantão às 3 da manhã.

## CI: três etapas

**Lint.** Valide cada regra contra o schema: campos obrigatórios, IDs do ATT&CK válidos, um dono, uma severidade da lista permitida, nenhum ID duplicado. Isso pega a maioria dos erros e roda em segundos.

**Teste.** Toda regra tem pelo menos uma fixture de verdadeiro positivo e uma de falso positivo: algumas linhas de log que devem e não devem casar. O executor de testes roda a consulta contra as fixtures, num motor local ou num workspace de teste, e quebra o build quando a expectativa falha.

```python title="tools/test.py"
def test_rule(rule, engine):
    for case, should_match in [("true_positive", True), ("false_positive", False)]:
        events = load_fixture(rule, case)
        hits = engine.run(rule.query, events)
        assert bool(hits) == should_match, f"{rule.id}: {case} expected match={should_match}"
```

**Conversão.** Se você escreve em Sigma, converta para a linguagem de consulta do seu SIEM no CI e falhe em erros de conversão. Guarde a consulta convertida como artefato do build para quem revisa ver exatamente o que vai rodar.

## Deploy por merge

Fazer merge na `main` publica. Um script pequeno chama a API do SIEM, cria ou atualiza cada regra pelo `id` estável e desativa as regras cujos arquivos foram apagados. Ninguém edita regra de produção no console, e se precisar durante um incidente, o próximo passo é um pull request que faça o git voltar a refletir a realidade.

> [!TIP]
> Deixe o console somente leitura para detecções quando o pipeline estiver funcionando. A divergência entre o git e a produção é o jeito mais comum de detecção como código deixar de ser verdade sem ninguém perceber.

## Monitorar e voltar ao início

Depois do deploy, acompanhe três números por regra: com que frequência ela dispara, que parte dos alertas vira achado real, e se a fonte de dados dela continua chegando. Uma regra cujo volume salta ou cuja precisão cai ganha um pull request de ajuste, com uma fixture nova de falso positivo que registra o motivo.

Esse ciclo, do sinal de produção de volta a uma mudança revisada com teste, é o verdadeiro ganho. É também exatamente para onde as correções dos analistas que revisam vereditos do agente deveriam ir.

## Um plano para a primeira semana

1. Exporte as regras que você já tem para arquivos, mesmo que estejam bagunçadas.
2. Adicione o schema e o linter; corrija o que eles encontrarem.
3. Escreva fixtures para as dez regras mais ruidosas e as dez mais importantes.
4. Configure o CI para rodar lint e testes em todo pull request.
5. Ative o deploy por merge para uma categoria de regras, depois expanda.

A parte 2 troca as fixtures escritas à mão por simulação de ataques, para que os testes provem que a regra dispara na técnica real e não só numa linha de log que alguém digitou.
