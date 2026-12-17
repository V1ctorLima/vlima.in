---
title: "Um atlas de ataques à cadeia de suprimentos, em notebooks"
date: "2026-12-17"
updated: "2026-12-17"
slug: "supply-chain-attack-atlas"
description: "Reunir centenas de ataques públicos à cadeia de suprimentos de software, descrever cada um como uma sequência de passos e procurar os padrões que uma detecção conseguiria pegar."
status: exploring
area: research
order: 2
tags: [research, supply-chain, threat-hunting]
---

## Por quê

Ataques à cadeia de suprimentos são documentados um de cada vez: um pacote malicioso aqui, uma conta de mantenedor sequestrada ali. Depois de ler vários, eles começam a rimar. Quero colocá-los lado a lado e checar se as rimas são reais, com dados e gráficos em vez de impressões.

## O que eu construiria

1. **Um dataset.** Incidentes públicos e relatos de pacotes maliciosos (por exemplo o repositório [OpenSSF malicious packages](https://github.com/ossf/malicious-packages) e o [OSV](https://osv.dev/)), cada um normalizado nos mesmos campos: ecossistema, ponto de entrada, técnica, payload, tempo até a detecção.
2. **Cadeias, não rótulos.** Cada incidente escrito como uma lista ordenada de passos mapeados no [MITRE ATT&CK](https://attack.mitre.org/), para comparar dois ataques pela forma.
3. **Notebooks.** Um por pergunta, com o código e os gráficos abertos: quais pontos de entrada dominam, quanto tempo pacotes maliciosos ficam no ar, quais passos se repetem entre ecossistemas.
4. **Detecções.** Para cada padrão que se confirmar, uma regra ou uma caçada que o teria pegado, testada contra o dataset.

## Perguntas que quero responder

| Pergunta | Por que importa para quem defende |
|---|---|
| Qual ponto de entrada é mais comum em cada ecossistema? | Diz onde colocar o primeiro controle |
| Quanto tempo um pacote malicioso fica no ar até ser removido? | Define a janela em que a detecção precisa funcionar |
| Quais passos se repetem entre npm, PyPI e outros? | São as detecções mais baratas de escrever uma vez só |

## O que ainda não sei

- O quanto os relatos públicos são consistentes, e quanta limpeza isso exige.
- Onde fica a linha entre um ataque à cadeia de suprimentos e um comprometimento comum.
