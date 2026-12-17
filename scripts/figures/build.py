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


# Posts with a Portuguese translation (index.pt.md) get their figures in Portuguese too.
TRANSLATED = ["why", "age"]


# ------------------------------------------------------------ MinHash post ---
def minhash_figures():
    r = json.loads((HERE / "minhash_results.json").read_text())

    c = Canvas(800, 320, "From alert text to groups", "Every step is cheap, and none of them needs a model or a GPU")
    y, h, w = 150, 64, 108
    xs = [32, 160, 288, 416, 544, 672]
    labels = [("Alert", "raw text"), ("Normalise", "ips, ids → tokens"), ("Shingle", "word pairs"),
              ("MinHash", "128 numbers"), ("LSH", "band buckets"), ("Groups", "one per story")]
    kinds = ["data", "system", "system", "agent", "agent", "human"]
    boxes = [c.node(x, y, w, h, a, kind=k, sub=b, size=12) for x, (a, b), k in zip(xs, labels, kinds)]
    for a, b in zip(boxes, boxes[1:]):
        c.arrow(a, b)
    c.note(32, 258, "Only alerts that land in the same bucket are ever compared, so the work grows with the queue, not with its square.")
    c.legend([("data", "input"), ("system", "text prep"), ("agent", "hashing"), ("human", "what the analyst sees")])
    c.save(out("minhash", "figure-1-pipeline.svg"), "Pipeline: alert, normalise, shingle, MinHash, LSH, groups")

    c = Canvas(800, 420, "More permutations, smaller error", f"Error of the Jaccard estimate over 400 alert pairs (synthetic queue of {r['n_alerts']:,} alerts)")
    p = Plot(c, x0=84, x1=700)
    rows = r["error_by_num_perm"]
    xs = [row["num_perm"] for row in rows]
    p.y_axis(0, 0.16, label="absolute error", fmt=lambda v: f"{v:.2f}", ticks=[0, 0.04, 0.08, 0.12, 0.16])
    p.x_numeric(0, 270, label="num_perm (signature length)", ticks=[16, 32, 64, 128, 256])
    p.band(xs, [row["mean_abs_error"] for row in rows], [row["p90"] for row in rows])
    p.line_series(xs, [row["p90"] for row in rows], color=MUTED, label="p90", dash="5 4")
    p.line_series(xs, [row["mean_abs_error"] for row in rows], color=COBALT, label="mean")
    c.note(84, 404, "128 is the usual default: about 0.02 mean error for 128 integers per alert.")
    c.save(out("minhash", "figure-2-error.svg"), "Line chart: estimate error falls as num_perm grows")

    c = Canvas(800, 400, "The queue, before and after grouping", f"Synthetic queue: {r['n_alerts']:,} alerts generated from {r['n_templates']} attack stories")
    p = Plot(c, x0=84, x1=760)
    vals = [r["n_alerts"], r["raw"]["groups"], r["normalised"]["groups"]]
    p.y_axis(0, 3200, label="items an analyst has to open")
    p.bars(["raw alerts", "MinHash on raw text", "MinHash + normalising"], vals, colors=[LINE, MUTED, COBALT],
           fmt=lambda v: f"{v:,}")
    c.note(84, 384, f"Every group held a single story in both runs: grouping did not merge unrelated alerts.")
    c.save(out("minhash", "figure-3-queue.svg"), "Bar chart: 3,000 alerts become 201 groups, or 12 with normalising")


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
def anatomy_figures():
    c = Canvas(800, 520, "An agentic triage pipeline", "Reference architecture. Every arrow is logged.")
    c.zone(24, 92, 172, 330, "Detect")
    c.zone(212, 92, 376, 330, "Investigate")
    c.zone(604, 92, 172, 330, "Decide & act")
    src = c.node(40, 128, 140, 56, "Detections", kind="data", sub="SIEM / EDR alerts")
    router = c.node(40, 250, 140, 56, "Router", sub="dedupe, enrich, rules")
    agent = c.node(310, 230, 180, 70, "Triage agent", kind="agent", sub="plans, queries, writes", size=14)
    tools = c.node(228, 128, 150, 56, "Tools", kind="system", sub="read-only queries")
    ctx = c.node(422, 128, 150, 56, "Context", kind="data", sub="runbooks, past cases")
    verdict = c.node(310, 340, 180, 56, "Verdict + evidence", sub="structured output")
    gate = c.node(620, 230, 140, 70, "Review gate", kind="human", sub="by risk + confidence")
    act = c.node(620, 128, 140, 56, "Case / action", sub="ticket, contain")
    close = c.node(620, 340, 140, 56, "Auto-close", kind="ghost", sub="low risk only")
    c.arrow(src, router)
    c.arrow(router, agent, side="h")
    c.arrow(agent, tools, side="v")
    c.arrow(agent, ctx, side="v")
    c.arrow(agent, verdict, side="v")
    c.arrow(verdict, gate, side="h")
    c.arrow(gate, act, side="v")
    c.arrow(verdict, close, side="h", dash="4 4")
    c.path("M690 396 V460 H100 V310", stroke=MUTED, dash="5 4", arrow=True)
    c.text(400, 452, "feedback: every reviewed verdict becomes an evaluation case", size=10.5, fill=MUTED, anchor="middle")
    c.legend([("data", "data"), ("system", "deterministic"), ("agent", "LLM agent"), ("human", "human decision")])
    c.save(out("anatomy", "figure-1-architecture.svg"), "Architecture: detections, router, triage agent with tools and context, verdict, review gate, actions, feedback loop")

    c = Canvas(800, 460, "Who looks at a verdict", "Route by what is at stake and how sure the agent is, not by one of them")
    x0, y0, w, h = 160, 100, 290, 140
    cells = [
        (x0, y0, "Human-led", "agent drafts, analyst owns", "human"),
        (x0 + w + 10, y0, "Human review", "analyst approves the verdict", "human"),
        (x0, y0 + h + 10, "Sampled review", "agent closes, 1 in N checked", "system"),
        (x0 + w + 10, y0 + h + 10, "Auto-close", "agent closes, logged", "agent"),
    ]
    for x, y, t, s, k in cells:
        c.node(x, y, w, h, t, kind=k, sub=s, size=15)
    c.text(x0 + w + 5, 412, "agent confidence →", size=11, fill=SOFT, anchor="middle")
    c.text(x0 + 10, 412, "low", size=10.5, fill=MUTED)
    c.text(x0 + 2 * w, 412, "high", size=10.5, fill=MUTED, anchor="end")
    c.text(60, y0 + h + 5, "impact\nif wrong\n↑", size=11, fill=SOFT, anchor="middle")
    c.text(120, y0 + 16, "high", size=10.5, fill=MUTED, anchor="middle")
    c.text(120, y0 + 2 * h, "low", size=10.5, fill=MUTED, anchor="middle")
    c.save(out("anatomy", "figure-2-routing.svg"), "2x2: impact if wrong against agent confidence decides who reviews a verdict")


# -------------------------------------------------------------- Roles post ---
def roles_figures():
    c = Canvas(800, 440, "Who owns which part of the loop", "Four roles around one agent. None of them is \"prompt engineer\".")
    agent = c.node(300, 200, 200, 80, "Triage agent", kind="agent", sub="investigates every alert", size=14)
    de = c.node(40, 110, 200, 70, "Detection engineer", kind="human", sub="what fires, and why")
    te = c.node(560, 110, 200, 70, "Agent engineer", kind="human", sub="tools, context, prompts")
    an = c.node(40, 310, 200, 70, "Analyst reviewer", kind="human", sub="approves, corrects")
    ev = c.node(560, 310, 200, 70, "Eval owner", kind="human", sub="is it still right?")
    c.path("M240 145 H280 V225 H296", arrow=True)
    c.text(248, 136, "alerts + intent", size=10.5, fill=MUTED)
    c.path("M560 145 H520 V225 H504", arrow=True)
    c.text(552, 136, "capabilities", size=10.5, fill=MUTED, anchor="end")
    c.path("M340 280 V294 H200 V306", arrow=True)
    c.text(352, 300, "verdicts", size=10.5, fill=MUTED)
    c.line(240, 345, 556, 345, arrow=True)
    c.text(400, 362, "labelled cases", size=10.5, fill=MUTED, anchor="middle")
    c.path("M700 310 V184", stroke=MUTED, dash="5 4", arrow=True)
    c.text(712, 250, "regressions", size=10.5, fill=MUTED)
    c.path("M80 310 V184", stroke=MUTED, dash="5 4", arrow=True)
    c.text(92, 250, "noisy rules", size=10.5, fill=MUTED)
    c.legend([("human", "role"), ("agent", "agent")])
    c.save(out("roles", "figure-1-roles.svg"), "Four human roles around a triage agent and what flows between them")


# ---------------------------------------------------------------- DaC post ---
def dac_figures():
    c = Canvas(800, 400, "A detection's path to production", "The same path code takes, with security-specific gates")
    xs = [32, 160, 288, 416, 544, 672]
    y, w, h = 130, 104, 64
    labels = [("Rule", "YAML in git"), ("Pull request", "peer review"), ("Lint", "schema, style"),
              ("Test", "log fixtures"), ("Convert", "to SIEM query"), ("Deploy", "via API")]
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
    mon = c.node(544, 290, 232, 56, "Monitor", kind="data", sub="volume, precision, health")
    c.arrow(boxes[-1], mon, side="v")
    c.path("M544 318 H84 V198", stroke=MUTED, dash="5 4", arrow=True)
    c.text(310, 310, "tuning goes back in as a new pull request", size=10.5, fill=MUTED, anchor="middle")
    c.legend([("data", "artefact"), ("human", "human gate"), ("system", "automated check"), ("agent", "release")])
    c.save(out("dac", "figure-1-pipeline.svg"), "Pipeline: rule, pull request, lint, test, convert, deploy, monitor, back to a pull request")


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
    minhash_figures()
    why_figures()
    anatomy_figures()
    roles_figures()
    dac_figures()
    age_figures()
    builders = {"why": why_figures, "age": age_figures}
    for post in TRANSLATED:
        builders[post]("pt")
    for post, d in POSTS.items():
        for f in sorted(d.glob("figure-*.svg")):
            print(f.relative_to(ROOT))
