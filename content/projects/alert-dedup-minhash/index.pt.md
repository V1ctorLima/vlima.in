---
title: "Alertas duplicados com MinHash"
date: "2026-12-17"
updated: "2026-12-17"
slug: "alert-dedup-minhash"
description: "Um experimento reproduzível que agrupa alertas quase duplicados com MinHash e LSH, numa fila sintética que você mesmo gera."
cover: "./cover.pt.svg"
coverAlt: "Um monte solto de cartões de alerta passa por uma máquina branca numa esteira e sai em doze pilhas arrumadas com topo amarelo"
highlight: medium
status: released
kind: security
repo: "https://github.com/V1ctorLima/vlima.in/blob/main/scripts/figures/minhash_experiment.py"
posts: [finding-duplicate-alerts-with-minhash]
ideas: []
order: 3
tags: [minhash, alert-triage, python]
---

import overview from "./figure-1-overview.pt.svg"

## O que é

Um script Python que monta uma fila sintética de alertas (sem dados reais) e mede o quanto o MinHash chega perto da similaridade de Jaccard exata e quantos grupos o LSH encontra, com e sem normalizar os valores das entidades. Os números e gráficos do post saem dele.

<Figure src={overview} n={1} alt="Painel: 3.000 alertas viram 12 grupos; gráfico de barras de brutos, MinHash e normalizados" caption="A mesma fila contada de três jeitos: bruta, agrupada e agrupada após normalizar." />

## Como rodar

```bash title="terminal"
pip install datasketch
python3 scripts/figures/minhash_experiment.py
```

## Status

Publicado junto com o post. Um próximo passo seria uma biblioteca pequena com as regras de normalização, para ficar na frente de uma fila de verdade.
