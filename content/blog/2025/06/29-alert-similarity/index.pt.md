---
title: "Encontrando alertas duplicados com MinHash e LSH"
date: "2025-06-29"
slug: "finding-duplicate-alerts-with-minhash"
description: "Um jeito determinístico e explicável de reduzir milhares de alertas quase idênticos a um punhado de histórias, sem LLM e sem GPU."
tags: [detection-engineering, machine-learning, soc]
illustration: signal
cover: "./cover.pt.svg"
coverAlt: "3.000 cartões de alerta num monte solto, depois os mesmos cartões em 201 grupos, 12 pilhas altas e 189 sobras, e por fim em 12 pilhas com um cartão amarelo no topo"
featuredImage: "./card.webp"
---

import pipeline from "./figure-1-pipeline.pt.svg"
import error from "./figure-2-error.pt.svg"
import queue from "./figure-3-queue.pt.svg"

A maioria das filas de alertas não tem 3.000 problemas. Tem uma dúzia de problemas contados 3.000 vezes, cada vez com outro hostname, endereço IP ou ID de processo. Antes de colocar um agente, ou uma pessoa, na frente dessa fila, vale agrupar o que obviamente é a mesma coisa. MinHash e locality-sensitive hashing (LSH) fazem isso de forma barata, determinística e de um jeito que dá para explicar para um auditor.

> [!NOTE]
> Este artigo não é sobre embeddings nem LLMs. Tudo aqui é hashing clássico e determinístico, que roda num notebook.

<Figure src={pipeline} n={1} alt="Pipeline: alerta, normalizar, shingles, MinHash, LSH, grupos" caption="O método inteiro cabe em seis passos, e só o último é algo que um analista chega a ver." />

## O problema: o contexto se perde entre turnos

Quando a mesma história chega como centenas de alertas, três coisas dão errado. Analistas fecham a mesma coisa de novo e de novo. O único alerta do lote que é diferente de verdade é fechado junto com o resto. E quando o turno muda, o conhecimento de que "isso tudo é a mesma coisa" vai embora com a pessoa que percebeu.

O que queremos é uma função que diga: *estes alertas descrevem a mesma coisa*, rápida o bastante para rodar em cada alerta que chega, e simples o bastante para qualquer pessoa conferir por que dois alertas foram agrupados.

## Similaridade de Jaccard, e por que a estimamos

Transforme cada alerta num conjunto de pedaços curtos de texto e compare os conjuntos. A similaridade de Jaccard de dois conjuntos é o tamanho do que eles compartilham dividido pelo tamanho de tudo que contêm:

```text
J(A, B) = |A ∩ B| / |A ∪ B|
```

Calcular isso exatamente para cada par funciona com 100 alertas e é inviável com 100.000: o número de pares cresce com o quadrado da fila. O MinHash troca cada conjunto por uma assinatura curta (128 inteiros é o padrão comum) cuja taxa de concordância *estima* a similaridade de Jaccard. O LSH então divide a assinatura em faixas e coloca os alertas em baldes, para que você só compare alertas que já dividem um balde.

O MinHash tem história: foi usado primeiro no AltaVista para achar páginas web quase duplicadas. Texto de alerta é um problema bem mais fácil do que a web.

## Passo 1: normalizar antes do hash

Este é o passo que a maioria dos textos pula, e ele importa mais do que qualquer parâmetro. Dois alertas sobre o mesmo comando PowerShell codificado diferem no host, no usuário, no ID do processo e no blob em base64. Para uma comparação de conjuntos, isso parece diferença real.

```python title="normalise.py"
import re

NORMALISERS = [
    (re.compile(r"\b\d{1,3}(?:\.\d{1,3}){3}\b"), "<ip>"),
    (re.compile(r"\b0x[0-9a-f]+\b", re.I), "<hex>"),
    (re.compile(r"\b[0-9a-f]{5,}\b", re.I), "<id>"),
    (re.compile(r"\b\d+\b"), "<n>"),
]

def normalise(text: str) -> str:
    text = text.lower()
    for pattern, token in NORMALISERS:
        text = pattern.sub(token, text)
    return text
```

Guarde os valores originais. Normalizar serve para agrupar; o analista ainda precisa ver quais hosts e usuários estão no grupo.

## Passo 2: shingles e assinatura

Um shingle é uma sequência curta de palavras consecutivas. Pares de palavras funcionam bem para texto de alerta: mantêm alguma ordem ("failed MFA" não é "MFA failed") sem deixar cada alerta único.

```python title="signature.py"
from datasketch import MinHash

def shingles(text: str, k: int = 2) -> set[str]:
    tokens = text.split()
    return {" ".join(tokens[i:i + k]) for i in range(len(tokens) - k + 1)}

def signature(text: str, num_perm: int = 128) -> MinHash:
    m = MinHash(num_perm=num_perm, seed=1)
    for s in shingles(normalise(text)):
        m.update(s.encode())
    return m
```

Qual deve ser o tamanho da assinatura? Medi o erro da estimativa contra o valor exato de Jaccard em 400 pares de alertas:

<Figure src={error} n={2} alt="Gráfico de linha: o erro da estimativa cai conforme num_perm cresce" caption="O erro médio cai de cerca de 0,04 com 16 permutações para cerca de 0,01 com 256. Com 128, nove em cada dez pares ficam a menos de 0,06 do valor real." />

Para agrupar, um erro de alguns centésimos não muda nenhuma decisão, então 128 é um padrão sensato. Vá para 256 só se usar um limite apertado.

## Passo 3: baldes com LSH e agrupamento

```python title="group.py"
from datasketch import MinHashLSH

lsh = MinHashLSH(threshold=0.5, num_perm=128)
parent = {}

def find(x):
    while parent.setdefault(x, x) != x:
        parent[x] = parent[parent[x]]
        x = parent[x]
    return x

for alert_id, text in incoming_alerts():
    sig = signature(text)
    for other in lsh.query(sig):          # só alertas num balde em comum
        parent[find(alert_id)] = find(other)
    lsh.insert(alert_id, sig)
```

Cada alerta novo entra num grupo existente ou começa um novo, em tempo praticamente constante. O union-find mantém os grupos consistentes quando um alerta liga dois deles.

## O que isso faz com uma fila

Para mostrar o efeito sem usar dado real nenhum, gerei uma fila sintética de 3.000 alertas a partir de 12 histórias de ataque: PowerShell codificado, viagem impossível, MFA fatigue, buckets S3 públicos, acesso ao LSASS e assim por diante, cada um com hosts, usuários, IPs e IDs aleatórios. O experimento está no repositório do blog (`scripts/figures/minhash_experiment.py`), então os números abaixo são reproduzíveis.

<Figure src={queue} n={3} alt="Gráfico de barras: 3.000 alertas viram 201 grupos, ou 12 com normalização" caption="Sem normalizar, o MinHash encontra 201 grupos. Com normalização, a fila se reduz às 12 histórias que ela realmente contém." />

Dois resultados importam. É a normalização que transforma "menos alertas" em "os grupos certos". E nas duas rodadas nenhum grupo misturou duas histórias, que é a propriedade de que você precisa antes de deixar o agrupamento mudar o que os analistas veem.

Filas reais são mais bagunçadas do que uma sintética, então trate "de 3.000 para 12" como a forma do efeito, não como uma promessa.

## Onde isso se encaixa

- **Antes de um agente.** Uma etapa de triagem com agente é a parte cara do pipeline. Investigar um representante por grupo e depois aplicar o veredito ao grupo, com uma checagem por amostragem, corta custo e deixa os vereditos consistentes.
- **Entre turnos.** Um ID de grupo é uma referência em que dá para escrever uma nota, para o próximo turno herdar o contexto.
- **Como sinal de detecção.** Um grupo que cresce de repente, ou um grupo novo que aparece para uma regra que estava quieta, muitas vezes é mais interessante do que qualquer alerta individual dentro dele.

## Limites

- O MinHash compara *palavras*, não *significado*. Dois alertas que descrevem a mesma atividade com vocabulário diferente não vão se agrupar. É aí que embeddings pagam o que custam.
- Os normalizadores codificam o seu julgamento. Trocar um nome de usuário por `<user>` quer dizer "o mesmo comportamento por usuários diferentes é a mesma história", o que nem sempre é verdade. Decida por regra.
- Escolha o limite com pares rotulados da sua própria fila, não de um post de blog.

O atrativo é que toda decisão de agrupamento pode ser explicada numa frase: *estes alertas compartilham a maior parte dos seus pares de palavras normalizados*. Num SOC que está prestes a entregar mais decisões a agentes, barato e explicável é um bom ponto de partida.
