"""
Builds every figure used by the posts, in the house style (see docs/FIGURES.md).

Usage: python3 scripts/figures/build.py
Each figure is written next to the post that uses it, as figure-N-name.svg.
Numbers for charts come from files in this folder (for example
minhash_results.json, produced by minhash_experiment.py), never typed by hand.
"""
import json
from pathlib import Path

from figkit import (
    COBALT, INK, LINE, MARKER, MUTED, RED, SOFT,
    Canvas, Plot,
)
from projects import COVERS, project_figures

ROOT = Path(__file__).resolve().parents[2]
BLOG = ROOT / "content" / "blog"
HERE = Path(__file__).resolve().parent

POSTS = {
    "minhash": BLOG / "2025/06/29-alert-similarity",
    "why": BLOG / "2026/12/02-why-the-agentic-soc",
    "anatomy": BLOG / "2026/12/06-anatomy-of-an-agentic-triage-pipeline",
    "roles": BLOG / "2026/12/10-new-roles-for-the-agentic-soc",
    "dac": BLOG / "2026/12/14-detection-as-code-from-scratch",
    "age": BLOG / "2026/12/16-detection-engineering-in-the-age-of-agents",
}


def out(post, name, lang="en"):
    """figure-1-map.svg, or figure-1-map.pt.svg for the Portuguese version."""
    d = POSTS[post]
    d.mkdir(parents=True, exist_ok=True)
    if lang != "en":
        name = name.replace(".svg", f".{lang}.svg")
    return d / name


def tr(lang):
    """T("English", "Português") picks the string for the figure's language."""
    return lambda en, pt: pt if lang == "pt" else en


# Every post is published in English and Portuguese, so every figure is built in both languages.
LANGS = ["en", "pt"]


# ------------------------------------------------------------ MinHash post ---
def minhash_figures(lang="en"):
    T = tr(lang)
    r = json.loads((HERE / "minhash_results.json").read_text())
    n = (lambda v: f"{v:,}".replace(",", ".")) if lang == "pt" else (lambda v: f"{v:,}")
    dec = (lambda v: f"{v:.2f}".replace(".", ",")) if lang == "pt" else (lambda v: f"{v:.2f}")

    c = Canvas(800, 320, T("From alert text to groups", "Do texto do alerta aos grupos"),
               T("Every step is cheap, and none of them needs a model or a GPU", "Cada passo é barato, e nenhum precisa de modelo ou de GPU"))
    y, h, w = 150, 64, 108
    xs = [32, 160, 288, 416, 544, 672]
    labels = [(T("Alert", "Alerta"), T("raw text", "texto bruto")), (T("Normalise", "Normalizar"), T("ips, ids → tokens", "ips, ids → tokens")),
              ("Shingle", T("word pairs", "pares de palavras")), ("MinHash", T("128 numbers", "128 números")),
              ("LSH", T("band buckets", "baldes por faixa")), (T("Groups", "Grupos"), T("one per story", "um por história"))]
    kinds = ["data", "system", "system", "agent", "agent", "human"]
    boxes = [c.node(x, y, w, h, a, kind=k, sub=b, size=12) for x, (a, b), k in zip(xs, labels, kinds)]
    for a, b in zip(boxes, boxes[1:]):
        c.arrow(a, b)
    c.note(32, 258, T("Only alerts that land in the same bucket are ever compared, so the work grows with the queue, not with its square.",
                      "Só alertas que caem no mesmo balde são comparados, então o trabalho cresce com a fila, não com o quadrado dela."))
    c.legend([("data", T("input", "entrada")), ("system", T("text prep", "preparo do texto")), ("agent", "hashing"),
              ("human", T("what the analyst sees", "o que o analista vê"))])
    c.save(out("minhash", "figure-1-pipeline.svg", lang), T("Pipeline: alert, normalise, shingle, MinHash, LSH, groups",
                                                             "Pipeline: alerta, normalizar, shingles, MinHash, LSH, grupos"))

    c = Canvas(800, 420, T("More permutations, smaller error", "Mais permutações, menos erro"),
               T(f"Error of the Jaccard estimate over 400 alert pairs (synthetic queue of {n(r['n_alerts'])} alerts)",
                 f"Erro da estimativa de Jaccard em 400 pares de alertas (fila sintética de {n(r['n_alerts'])} alertas)"))
    p = Plot(c, x0=84, x1=700)
    rows = r["error_by_num_perm"]
    xs = [row["num_perm"] for row in rows]
    p.y_axis(0, 0.16, label=T("absolute error", "erro absoluto"), fmt=dec, ticks=[0, 0.04, 0.08, 0.12, 0.16])
    p.x_numeric(0, 270, label=T("num_perm (signature length)", "num_perm (tamanho da assinatura)"), ticks=[16, 32, 64, 128, 256])
    p.band(xs, [row["mean_abs_error"] for row in rows], [row["p90"] for row in rows])
    p.line_series(xs, [row["p90"] for row in rows], color=MUTED, label="p90", dash="5 4")
    p.line_series(xs, [row["mean_abs_error"] for row in rows], color=COBALT, label=T("mean", "média"))
    c.note(84, 404, T("128 is the usual default: about 0.02 mean error for 128 integers per alert.",
                      "128 é o padrão comum: cerca de 0,02 de erro médio."))
    c.save(out("minhash", "figure-2-error.svg", lang), T("Line chart: estimate error falls as num_perm grows",
                                                          "Gráfico de linha: o erro da estimativa cai conforme num_perm cresce"))

    c = Canvas(800, 400, T("The queue, before and after grouping", "A fila, antes e depois de agrupar"),
               T(f"Synthetic queue: {n(r['n_alerts'])} alerts generated from {r['n_templates']} attack stories",
                 f"Fila sintética: {n(r['n_alerts'])} alertas gerados a partir de {r['n_templates']} histórias de ataque"))
    p = Plot(c, x0=84, x1=760)
    vals = [r["n_alerts"], r["raw"]["groups"], r["normalised"]["groups"]]
    p.y_axis(0, 3200, label=T("items an analyst has to open", "itens que um analista precisa abrir"),
             **({"fmt": lambda v: f"{v / 1000:g}".replace(".", ",") + " mil" if v >= 1000 else f"{v:g}"} if lang == "pt" else {}))
    p.bars([T("raw alerts", "alertas brutos"), T("MinHash on raw text", "MinHash no texto bruto"), T("MinHash + normalising", "MinHash + normalização")],
           vals, colors=[LINE, MUTED, COBALT], fmt=n)
    c.note(84, 384, T("Every group held a single story in both runs: grouping did not merge unrelated alerts.",
                      "Nas duas rodadas, cada grupo tinha uma única história: o agrupamento não juntou alertas sem relação."))
    c.save(out("minhash", "figure-3-queue.svg", lang), T("Bar chart: 3,000 alerts become 201 groups, or 12 with normalising",
                                                          "Gráfico de barras: 3.000 alertas viram 201 grupos, ou 12 com normalização"))


# ---------------------------------------------------------------- Why post ---
def why_figures(lang="en"):
    T = tr(lang)
    c = Canvas(800, 360, T("Three threads, one system", "Três frentes, um sistema"), T("What this blog is about", "Sobre o que é este blog"))
    a = c.node(40, 120, 200, 70, T("Detection as code", "Detecção como código"), sub=T("rules as software", "regras como software"))
    b = c.node(40, 230, 200, 70, "Threat hunting", sub=T("hypotheses → signal", "hipóteses → sinal"))
    m = c.node(300, 160, 200, 90, T("The agentic SOC", "O SOC agêntico"), kind="agent", sub=T("agents + people, one loop", "agentes + pessoas, um ciclo"), size=14)
    d = c.node(560, 120, 200, 70, T("Agentic triage", "Triagem com agentes"), sub=T("agents investigate", "agentes investigam"))
    e = c.node(560, 230, 200, 70, T("Analysts", "Analistas"), kind="human", sub=T("judgement + ownership", "julgamento + responsabilidade"))
    for n in (a, b):
        c.arrow(n, m, side="h")
    c.arrow(m, d, side="h")
    c.arrow(m, e, side="h")
    c.note(40, 332, T("Architecture posts sit underneath all of it: data, tools, evaluation and the trade-offs between them.",
                      "Os artigos de arquitetura ficam por baixo de tudo: dados, ferramentas, avaliação e os trade-offs entre eles."))
    c.save(out("why", "figure-1-map.svg", lang), T("Map of the blog's topics around the agentic SOC", "Mapa dos temas do blog em volta do SOC agêntico"))


# ------------------------------------------------------------ Anatomy post ---
def anatomy_figures(lang="en"):
    T = tr(lang)
    c = Canvas(800, 520, T("An agentic triage pipeline", "Um pipeline de triagem com agentes"),
               T("Reference architecture. Every arrow is logged.", "Arquitetura de referência. Toda seta é registrada."))
    c.zone(24, 92, 172, 330, T("Detect", "Detectar"))
    c.zone(212, 92, 376, 330, T("Investigate", "Investigar"))
    c.zone(604, 92, 172, 330, T("Decide & act", "Decidir e agir"))
    src = c.node(40, 128, 140, 56, T("Detections", "Detecções"), kind="data", sub=T("SIEM / EDR alerts", "alertas de SIEM / EDR"))
    router = c.node(40, 250, 140, 56, T("Router", "Roteador"), sub=T("dedupe, enrich, rules", "dedup, enriquece, regras"))
    agent = c.node(310, 230, 180, 70, T("Triage agent", "Agente de triagem"), kind="agent", sub=T("plans, queries, writes", "planeja, consulta, escreve"), size=14)
    tools = c.node(228, 128, 150, 56, T("Tools", "Ferramentas"), kind="system", sub=T("read-only queries", "consultas só leitura"))
    ctx = c.node(422, 128, 150, 56, T("Context", "Contexto"), kind="data", sub=T("runbooks, past cases", "runbooks, casos antigos"))
    verdict = c.node(310, 340, 180, 56, T("Verdict + evidence", "Veredito + evidência"), sub=T("structured output", "saída estruturada"))
    gate = c.node(620, 230, 140, 70, T("Review gate", "Revisão"), kind="human", sub=T("by risk + confidence", "por risco + confiança"))
    act = c.node(620, 128, 140, 56, T("Case / action", "Caso / ação"), sub=T("ticket, contain", "ticket, contenção"))
    close = c.node(620, 340, 140, 56, T("Auto-close", "Fecha sozinho"), kind="ghost", sub=T("low risk only", "só baixo risco"))
    c.arrow(src, router)
    c.arrow(router, agent, side="h")
    c.arrow(agent, tools, side="v")
    c.arrow(agent, ctx, side="v")
    c.arrow(agent, verdict, side="v")
    c.arrow(verdict, gate, side="h")
    c.arrow(gate, act, side="v")
    c.arrow(verdict, close, side="h", dash="4 4")
    c.path("M690 396 V460 H100 V310", stroke=MUTED, dash="5 4", arrow=True)
    c.text(400, 452, T("feedback: every reviewed verdict becomes an evaluation case", "feedback: todo veredito revisado vira um caso de avaliação"),
           size=10.5, fill=MUTED, anchor="middle")
    c.legend([("data", T("data", "dados")), ("system", T("deterministic", "determinístico")), ("agent", T("LLM agent", "agente de LLM")),
              ("human", T("human decision", "decisão humana"))])
    c.save(out("anatomy", "figure-1-architecture.svg", lang),
           T("Architecture: detections, router, triage agent with tools and context, verdict, review gate, actions, feedback loop",
             "Arquitetura: detecções, roteador, agente de triagem com ferramentas e contexto, veredito, revisão, ações, ciclo de feedback"))

    c = Canvas(800, 460, T("Who looks at a verdict", "Quem olha um veredito"),
               T("Route by what is at stake and how sure the agent is, not by one of them",
                 "Encaminhe pelo que está em jogo e pela confiança do agente, não por só um dos dois"))
    x0, y0, w, h = 160, 100, 290, 140
    cells = [
        (x0, y0, T("Human-led", "Pessoa conduz"), T("agent drafts, analyst owns", "agente rascunha, analista decide"), "human"),
        (x0 + w + 10, y0, T("Human review", "Revisão humana"), T("analyst approves the verdict", "analista aprova o veredito"), "human"),
        (x0, y0 + h + 10, T("Sampled review", "Revisão por amostra"), T("agent closes, 1 in N checked", "agente fecha, 1 em N conferido"), "system"),
        (x0 + w + 10, y0 + h + 10, T("Auto-close", "Fecha sozinho"), T("agent closes, logged", "agente fecha, com registro"), "agent"),
    ]
    for x, y, t, s_, k in cells:
        c.node(x, y, w, h, t, kind=k, sub=s_, size=15)
    c.text(x0 + w + 5, 412, T("agent confidence →", "confiança do agente →"), size=11, fill=SOFT, anchor="middle")
    c.text(x0 + 10, 412, T("low", "baixa"), size=10.5, fill=MUTED)
    c.text(x0 + 2 * w, 412, T("high", "alta"), size=10.5, fill=MUTED, anchor="end")
    c.text(60, y0 + h + 5, T("impact\nif wrong\n↑", "impacto\nse errar\n↑"), size=11, fill=SOFT, anchor="middle")
    c.text(120, y0 + 16, T("high", "alto"), size=10.5, fill=MUTED, anchor="middle")
    c.text(120, y0 + 2 * h, T("low", "baixo"), size=10.5, fill=MUTED, anchor="middle")
    c.save(out("anatomy", "figure-2-routing.svg", lang),
           T("2x2: impact if wrong against agent confidence decides who reviews a verdict",
             "Matriz 2x2: impacto se errar contra confiança do agente decide quem revisa um veredito"))


# -------------------------------------------------------------- Roles post ---
def roles_figures(lang="en"):
    T = tr(lang)
    c = Canvas(800, 440, T("Who owns which part of the loop", "Quem é dono de cada parte do ciclo"),
               T("Four roles around one agent. None of them is \"prompt engineer\".", "Quatro papéis em volta de um agente. Nenhum deles é \"engenheiro de prompt\"."))
    agent = c.node(300, 200, 200, 80, T("Triage agent", "Agente de triagem"), kind="agent", sub=T("investigates every alert", "investiga cada alerta"), size=14)
    de = c.node(40, 110, 200, 70, T("Detection engineer", "Eng. de detecção"), kind="human", sub=T("what fires, and why", "o que dispara, e por quê"))
    te = c.node(560, 110, 200, 70, T("Agent engineer", "Eng. de agentes"), kind="human", sub=T("tools, context, prompts", "ferramentas, contexto, prompts"))
    an = c.node(40, 310, 200, 70, T("Analyst reviewer", "Analista revisor"), kind="human", sub=T("approves, corrects", "aprova, corrige"))
    ev = c.node(560, 310, 200, 70, T("Eval owner", "Dono da avaliação"), kind="human", sub=T("is it still right?", "continua certo?"))
    c.path("M240 145 H280 V225 H296", arrow=True)
    c.text(248, 136, T("alerts + intent", "alertas + intenção"), size=10.5, fill=MUTED)
    c.path("M560 145 H520 V225 H504", arrow=True)
    c.text(552, 136, T("capabilities", "capacidades"), size=10.5, fill=MUTED, anchor="end")
    c.path("M340 280 V294 H200 V306", arrow=True)
    c.text(352, 300, T("verdicts", "vereditos"), size=10.5, fill=MUTED)
    c.line(240, 345, 556, 345, arrow=True)
    c.text(400, 362, T("labelled cases", "casos rotulados"), size=10.5, fill=MUTED, anchor="middle")
    c.path("M700 310 V184", stroke=MUTED, dash="5 4", arrow=True)
    c.text(712, 250, T("regressions", "regressões"), size=10.5, fill=MUTED)
    c.path("M80 310 V184", stroke=MUTED, dash="5 4", arrow=True)
    c.text(92, 250, T("noisy rules", "regras ruidosas"), size=10.5, fill=MUTED)
    c.legend([("human", T("role", "papel")), ("agent", T("agent", "agente"))])
    c.save(out("roles", "figure-1-roles.svg", lang), T("Four human roles around a triage agent and what flows between them",
                                                        "Quatro papéis humanos em volta de um agente de triagem e o que circula entre eles"))


# ---------------------------------------------------------------- DaC post ---
def dac_figures(lang="en"):
    T = tr(lang)
    c = Canvas(800, 400, T("A detection's path to production", "O caminho de uma detecção até a produção"),
               T("The same path code takes, with security-specific gates", "O mesmo caminho do código, com etapas próprias de segurança"))
    xs = [32, 160, 288, 416, 544, 672]
    y, w, h = 130, 104, 64
    labels = [(T("Rule", "Regra"), T("YAML in git", "YAML no git")), ("Pull request", T("peer review", "revisão por pares")),
              ("Lint", T("schema, style", "schema, estilo")), (T("Test", "Teste"), T("log fixtures", "logs de teste")),
              (T("Convert", "Converter"), T("to SIEM query", "para o SIEM")), ("Deploy", T("via API", "via API"))]
    kinds = ["data", "human", "system", "system", "system", "agent"]
    boxes = []
    for x, (a, b), k in zip(xs, labels, kinds):
        if "\n" in b:
            boxes.append(c.node(x, y, w, h, a, kind=k, size=12))
            c.text(x + w / 2, y + h + 22, b, size=10.5, fill=MUTED, anchor="middle")
        else:
            boxes.append(c.node(x, y, w, h, a, kind=k, sub=b, size=12))
    for a, b in zip(boxes, boxes[1:]):
        c.arrow(a, b)
    c.zone(272, 104, 392, 150, "CI")
    mon = c.node(544, 290, 232, 56, T("Monitor", "Monitorar"), kind="data", sub=T("volume, precision, health", "volume, precisão, saúde"))
    c.arrow(boxes[-1], mon, side="v")
    c.path("M544 318 H84 V198", stroke=MUTED, dash="5 4", arrow=True)
    c.text(310, 310, T("tuning goes back in as a new pull request", "o ajuste volta como um novo pull request"), size=10.5, fill=MUTED, anchor="middle")
    c.legend([("data", T("artefact", "artefato")), ("human", T("human gate", "aprovação humana")), ("system", T("automated check", "checagem automática")),
              ("agent", T("release", "publicação"))])
    c.save(out("dac", "figure-1-pipeline.svg", lang),
           T("Pipeline: rule, pull request, lint, test, convert, deploy, monitor, back to a pull request",
             "Pipeline: regra, pull request, lint, teste, conversão, deploy, monitoramento, de volta a um pull request"))


# ------------------------------------------------- Age of agents post ---
def age_figures(lang="en"):
    T = tr(lang)
    c = Canvas(800, 430, T("The agent drafts, a person decides", "O agente rascunha, uma pessoa decide"),
               T("Where an LLM helps in a detection's life, and the gate that stays human",
                 "Onde um LLM ajuda na vida de uma detecção, e a aprovação que continua humana"))
    xs = [32, 160, 288, 416, 544, 672]
    y, w, h = 112, 104, 60
    stages = [T("Hypothesis", "Hipótese"), T("Rule", "Regra"), T("Tests", "Testes"), "Deploy", T("Triage", "Triagem"), T("Tuning", "Ajuste")]
    boxes = [c.node(x, y, w, h, s, kind="system", size=12.5) for x, s in zip(xs, stages)]
    for a, b in zip(boxes, boxes[1:]):
        c.arrow(a, b)
    if lang == "pt":
        help_ = [("lê intel,", "propõe caçadas"), ("rascunha query", "+ intenção"), ("escreve casos", "benignos + evasivos"),
                 ("", ""), ("primeira olhada", "em cada alerta"), ("propõe PRs", "de ajuste")]
        gate = [("escolhe o que", "detectar"), ("revisa a", "lógica"), ("aprova as", "fixtures"),
                ("o merge é", "o deploy"), ("toma a", "decisão"), ("preserva os", "acertos reais")]
    else:
        help_ = [("reads intel,", "proposes hunts"), ("drafts query", "+ intent"), ("writes benign", "+ evasive cases"),
                 ("", ""), ("first look at", "every alert"), ("proposes", "tuning PRs")]
        gate = [("picks what", "to detect"), ("reviews the", "logic"), ("approves", "the fixtures"),
                ("merge is", "the deploy"), ("makes the", "call"), ("keeps true", "positives")]
    c.text(24, 210, T("AGENT", "AGENTE"), size=10, fill=MUTED, weight=600)
    c.text(24, 300, T("HUMAN GATE", "APROVAÇÃO HUMANA"), size=10, fill=MUTED, weight=600)
    for x, (a, b), (g1, g2), box in zip(xs, help_, gate, boxes):
        if a:
            ag = c.node(x, 220, w, 52, a, kind="agent", sub=b, size=11.5)
            c.line(x + w / 2, y + h, x + w / 2, 216, stroke=COBALT, dash="4 4")
        hu = c.node(x, 310, w, 52, g1, kind="human", sub=g2, size=11.5)
    c.note(32, 392, T("Agents make each step faster. None of the yellow boxes can be handed over without losing ownership.",
                      "Agentes aceleram cada etapa. Nenhuma das caixas amarelas pode ser entregue sem perder a responsabilidade."))
    c.legend([("system", T("lifecycle step", "etapa do ciclo")), ("agent", T("agent assist", "ajuda do agente")), ("human", T("human gate", "aprovação humana"))], y=414)
    c.save(out("age", "figure-1-lifecycle.svg", lang),
           T("Detection lifecycle in six steps, with an agent assist under five of them and a human gate under all six",
             "Ciclo de vida de uma detecção em seis etapas, com ajuda de um agente em cinco delas e aprovação humana em todas"))


if __name__ == "__main__":
    for lang in LANGS:
        minhash_figures(lang)
        why_figures(lang)
        anatomy_figures(lang)
        roles_figures(lang)
        dac_figures(lang)
        age_figures(lang)
        project_figures(lang, tr)
    for post, d in POSTS.items():
        for f in sorted(d.glob("figure-*.svg")):
            print(f.relative_to(ROOT))
    for slug in COVERS:
        for f in sorted((ROOT / "content" / "projects" / slug).glob("figure-*.svg")):
            print(f.relative_to(ROOT))
