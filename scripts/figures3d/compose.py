"""
Writes the cover of every post and project from the renders: python scripts/figures3d/compose.py

  cover.svg, cover.pt.svg   the picture with its labels, for the top of the page
  card.webp                 a square crop without text, for the post lists and social cards

The labels are text over one shared render, so a wording change does not need Blender. On a phone the
secondary lines go away and the names grow: an SVG used as an image answers to its own width.
"""
import base64
import io
import json
import math
import re
from html import escape
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont
from PIL import Image

HERE = Path(__file__).parent
CONTENT = HERE.parents[1] / "content"
INK, COBALT, SOFT = "#0e1525", "#1a44bd", "#2b3445"
COVERS = {
    "queue": "blog/2025/06/29-alert-similarity",
    "why": "blog/2026/12/02-why-the-agentic-soc",
    "anatomy": "blog/2026/12/06-anatomy-of-an-agentic-triage-pipeline",
    "roles": "blog/2026/12/10-new-roles-for-the-agentic-soc",
    "pipeline": "blog/2026/12/14-detection-as-code-from-scratch",
    "lifecycle": "blog/2026/12/16-detection-engineering-in-the-age-of-agents",
    "maps": "projects/log-pipeline-map",
    "dedup": "projects/alert-dedup-minhash",
    "atlas": "projects/supply-chain-atlas",
    "lab": "projects/agentic-soc-lab",
    "bilingual": "projects/bilingual-gatsby-starter",
    "starter": "projects/detection-as-code-starter",
    "figures": "projects/figures-as-code",
    "links": "projects/platform-link-icons",
    "stats": "projects/profile-stats-cards",
    "site": "projects/vlima-in",
}


def font(text):
    f = TTFont(HERE / "fonts" / "ibm-plex-sans-latin-wght-normal.woff2", recalcTimestamp=False)
    s = subset.Subsetter()
    s.populate(text=text)
    s.subset(f)
    buf = io.BytesIO()
    f.flavor = "woff2"
    f.save(buf)
    return base64.b64encode(buf.getvalue()).decode()


class Cover:
    def __init__(self, scene, lang):
        meta = json.loads((HERE / "renders" / f"{scene}.json").read_text())
        self.w, self.h = (v / 2 for v in meta["size"])
        self.at = {k: (x / 2, y / 2) for k, (x, y) in meta["anchors"].items()}
        self.pic = base64.b64encode((HERE / "renders" / f"{scene}.webp").read_bytes()).decode()
        self.lang, self.items = lang, []

    def T(self, en, pt):
        return pt if self.lang == "pt" else en

    def text(self, x, y, s, cls, size, weight, fill=INK, anchor="middle", turn=0):
        spin = f' transform="rotate({turn:.2f} {x:.1f} {y:.1f})"' if turn else ""
        self.items.append((s, f'<text class="{cls}" x="{x:.1f}" y="{y:.1f}" font-size="{size}" font-weight="{weight}" fill="{fill}" text-anchor="{anchor}"{spin}>{escape(s)}</text>'))

    def label(self, key, name, sub=None, dx=0, dy=20, fill=INK, anchor="middle", size=15):
        x, y = self.at[key]
        self.text(x + dx, y + dy, name, "n", size, 650, fill, anchor)
        if sub:
            self.text(x + dx, y + dy + 16, sub, "s", 12, 400, SOFT, anchor)

    def along(self, a, b, s, dx=0, dy=18, cls="s", size=12, weight=400, fill=SOFT):
        """Text that follows a line on the table."""
        (x, y), (x2, y2) = self.at[a], self.at[b]
        self.text(x + dx, y + dy, s, cls, size, weight, fill, turn=math.degrees(math.atan2(y2 - y, x2 - x)))

    def save(self, path, alt):
        f = font("".join(s for s, _ in self.items))
        path.write_text(
            f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {self.w:g} {self.h:g}" width="{self.w:g}" height="{self.h:g}" role="img" aria-label="{escape(alt)}"><title>{escape(alt)}</title>'
            f'<style>@font-face{{font-family:P;font-weight:100 700;src:url(data:font/woff2;base64,{f})}}'
            'text{font-family:P,"IBM Plex Sans",sans-serif;paint-order:stroke;stroke:#f8f6f1;stroke-width:3px;stroke-opacity:.85;stroke-linejoin:round}'
            '@media(max-width:520px){.s{display:none}.n{font-size:23px}.b{transform:translateY(-6px)}}</style>'
            f'<image width="{self.w:g}" height="{self.h:g}" href="data:image/webp;base64,{self.pic}"/>'
            + "".join(t for _, t in self.items) + "</svg>\n", encoding="utf-8")


def why(c):
    T = c.T
    c.label("notebook", T("The agentic SOC", "O SOC agêntico"), T("one system, seen from the engineering side", "um sistema, visto pelo lado da engenharia"), dx=14, dy=26, size=18, fill=COBALT)
    c.label("code", T("Detection as code", "Detecção como código"), T("rules as software", "regras como software"), dy=24, dx=10)
    c.label("hunt", "Threat hunting", T("hypotheses that become signal", "hipóteses que viram sinal"), dy=34, dx=6)
    c.label("triage", T("Agentic triage", "Triagem com agentes"), T("agents investigate", "agentes investigam"), dy=20, dx=0)
    c.label("analysts", T("Analysts", "Analistas"), T("judgement and ownership", "julgamento e responsabilidade"), dy=24)


def anatomy(c):
    T = c.T
    c.label("detections", T("Detections", "Detecções"), T("SIEM / EDR alerts", "alertas de SIEM / EDR"), dx=8, dy=26)
    c.label("router", T("Router", "Roteador"), T("dedupe, enrich, rules", "dedup, enriquece, regras"), dx=18)
    c.label("agent", T("Triage agent", "Agente de triagem"), T("plans, queries, writes", "planeja, consulta, escreve"), fill=COBALT, size=17)
    c.label("tools_top", T("Tools", "Ferramentas"), T("read-only queries", "consultas só leitura"), dy=-32, dx=-6)
    c.label("context_top", T("Context", "Contexto"), T("runbooks, past cases", "runbooks, casos antigos"), dy=-47)
    c.label("verdict", T("Verdict", "Veredito"), T("with evidence", "com evidência"), dx=12, dy=-76)
    c.label("gate", T("Review", "Revisão"), T("by risk + confidence", "por risco + confiança"), dx=14, dy=22)
    c.label("case_top", T("Case / action", "Caso / ação"), T("ticket, contain", "ticket, contenção"), dy=-42)
    c.label("close", T("Auto-close", "Fecha sozinho"), T("low risk only", "só baixo risco"), dx=-4, dy=21, anchor="end")
    c.along("feedback", "feedback_end", T("feedback: every reviewed verdict becomes an evaluation case", "feedback: todo veredito revisado vira um caso de avaliação"))


def roles(c):
    T = c.T
    c.label("agent", T("Triage agent", "Agente de triagem"), T("first look at every alert", "primeira olhada em cada alerta"), dx=14, dy=19, fill=COBALT, size=17)
    c.label("detection_top", T("Detection engineer", "Eng. de detecção"), T("what fires, and why", "o que dispara, e por quê"), dx=6, dy=-16)
    c.label("engineer_top", T("Agent engineer", "Eng. de agentes"), T("tools, context, limits", "ferramentas, contexto, limites"), dx=6, dy=-20)
    c.label("analyst", T("Analyst reviewer", "Analista revisor"), T("decides and corrects", "decide e corrige"), dy=24)
    c.label("evals", T("Eval owner", "Dono da avaliação"), T("is it still right?", "continua certo?"), dy=24)


def pipeline(c):
    T = c.T
    c.label("rule", T("Rule", "Regra"), T("YAML in git", "YAML no git"), dy=24, dx=4)
    c.label("review", T("Review", "Revisão"), T("a person approves", "uma pessoa aprova"), dy=24, dx=6)
    for i, name in enumerate(("Lint", T("Test", "Teste"), T("Convert", "Converte"))):
        c.label(f"gate{i}", name, dy=20, dx=8)
    c.along("ci", "ci_end", T("CI: three automatic gates", "CI: três etapas automáticas"), dy=17)
    c.label("deploy_top", "Deploy", T("merging is the deploy", "o merge é o deploy"), dy=-50, dx=6)
    c.label("monitor", T("Monitor", "Monitora"), T("volume, precision, health", "volume, precisão, saúde"), dy=22, dx=4)
    c.along("loop", "loop_end", T("tuning comes back as a new pull request", "o ajuste volta como um novo pull request"))


def lifecycle(c):
    T = c.T
    names = [T("Hypothesis", "Hipótese"), T("Rule", "Regra"), T("Tests", "Testes"), "Deploy", T("Triage", "Triagem"), T("Tuning", "Ajuste")]
    for i, name in enumerate(names):
        c.label(f"step{i}", name, dy=22, dx=6)
    c.along("lamp1", "lamp5", T("the agent drafts", "o agente rascunha"), dy=-34, dx=10, cls="n", size=18, weight=650, fill=COBALT)
    c.along("step3", "step5", T("a person decides", "uma pessoa decide"), dy=62, dx=10, cls="n", size=18, weight=650)


def queue(c):
    T = c.T
    d = json.loads((HERE / "minhash_groups.json").read_text())
    raw, norm = d["raw"]["sizes"], d["normalised"]["sizes"]
    big, small = [v for v in raw if v > 100], [v for v in raw if v <= 100]
    total = f"{d['n_alerts']:,}" if c.lang == "en" else f"{d['n_alerts']:,}".replace(",", ".")

    def number(key, num, name, sub, dx=0, dy=0, fill=INK):
        x, y = c.at[key]
        c.text(x + dx, y + dy + 30, num, "b", 30, 700, fill)
        c.text(x + dx, y + dy + 49, name, "n", 14.5, 600)
        c.text(x + dx, y + dy + 65, sub, "s", 12, 400, SOFT)
    number("raw", total, T("raw alerts", "alertas brutos"), T("one card each", "um cartão para cada"), dx=-10)
    number("groups", str(len(raw)), T("groups on raw text", "grupos no texto bruto"),
           T(f"{len(big)} real piles, {len(small)} leftovers of {min(small)} to {max(small)}", f"{len(big)} pilhas de verdade, {len(small)} sobras de {min(small)} a {max(small)}"), dx=6, dy=4, fill=COBALT)
    number("stories", str(len(norm)), T("normalised", "após normalizar"), T("one per attack story", "um por história de ataque"), dx=-8, dy=4)


def maps(c):
    T = c.T
    c.label("ingest", T("Ingestion", "Ingestão"), T("logs in", "logs entrando"), dy=26, dx=10)
    c.label("detect", T("Detection", "Detecção"), T("rules and hunts", "regras e caçadas"), dy=26, dx=10)
    c.label("triage", T("Triage", "Triagem"), T("what is it?", "o que é isso?"), dy=26, dx=10)
    c.label("respond", T("Response", "Resposta"), T("contain and learn", "conter e aprender"), dy=26, dx=10)


def dedup(c):
    T = c.T
    d = json.loads((HERE / "minhash_groups.json").read_text())
    total = f"{d['n_alerts']:,}" if c.lang == "en" else f"{d['n_alerts']:,}".replace(",", ".")
    c.label("before", T(f"{total} alerts", f"{total} alertas"), T("synthetic queue", "fila sintética"), dy=46, size=17)
    c.label("machine", "MinHash + LSH", T("no model, no GPU", "sem modelo, sem GPU"), dy=24, dx=12)
    c.label("after", T(f"{len(d['normalised']['sizes'])} groups", f"{len(d['normalised']['sizes'])} grupos"), T("one per attack story", "um por história de ataque"), dy=26, size=17, fill=COBALT)


def atlas(c):
    T = c.T
    c.label("first", T("First step", "Primeiro passo"), T("a package, a token", "um pacote, um token"), dy=36, dx=6)
    c.label("shared", T("Shared step", "Passo em comum"), T("where a detection pays off", "onde uma detecção rende mais"), dy=38, dx=10, fill=COBALT, size=17)
    c.label("victim", T("Victim", "Vítima"), T("what the chain reaches", "aonde a cadeia chega"), dy=26, dx=-6)


def lab(c):
    T = c.T
    c.label("button", T("One command", "Um comando"), T("brings it all up", "sobe tudo"), dy=26, dx=8, fill=COBALT)
    c.label("logs", "Logs", T("replayed attacks", "ataques reproduzidos"), dy=30, dx=8)
    c.label("detections", T("Detections", "Detecções"), T("a few good rules", "poucas e boas regras"), dy=30, dx=8)
    c.label("agent", T("Agent", "Agente"), T("read-only tools", "ferramentas só leitura"), dy=30, dx=8)
    c.label("analyst", T("Analyst", "Analista"), T("accepts or rejects", "aceita ou rejeita"), dy=30, dx=8)


def bilingual(c):
    T = c.T
    c.label("en", T("English", "Inglês"), "index.md", dy=22)
    c.label("switch", T("Same page", "Mesma página"), T("one switch", "um botão"), dy=26, dx=6)
    c.label("pt", T("Portuguese", "Português"), "index.pt.md", dy=22)


def starter(c):
    T = c.T
    c.label("tests", T("Rules, tests and tools", "Regras, testes e ferramentas"), T("in one repository", "num repositório só"), dy=42, dx=14)
    c.label("ci", "CI", T("ready on the first afternoon", "pronto na primeira tarde"), dy=26, dx=8, fill=COBALT, size=17)


def figures(c):
    T = c.T
    c.label("code", T("One description", "Uma descrição"), "build.py", dy=26, dx=8)
    c.label("kit", "figkit", T("standard library only", "só biblioteca padrão"), dy=26, dx=14)
    c.label("en", T("English", "Inglês"), "figure.svg", dy=24, dx=-10)
    c.label("pt", T("Portuguese", "Português"), "figure.pt.svg", dy=26, dx=6)


def links(c):
    T = c.T
    c.label("link", T("A plain link", "Um link comum"), T("in Markdown", "no Markdown"), dy=30, dx=0)
    c.label("token", T("An icon that says where it goes", "Um ícone que diz aonde ele vai"), T("GitHub, arXiv, MITRE...", "GitHub, arXiv, MITRE..."), dy=30, dx=0, fill=COBALT)


def stats(c):
    T = c.T
    c.label("build", T("Build", "Build"), T("reads the public APIs", "lê as APIs públicas"), dy=26, dx=10)
    c.label("h1", "HackerOne", dy=26, dx=6)
    c.label("gh", "GitHub", dy=26, dx=6)
    c.label("snapshot", "Snapshot", T("used when an API fails", "usado quando uma API falha"), dy=26, dx=6)


def site(c):
    T = c.T
    c.label("page", T("A page", "Uma página"), T("in two languages", "em dois idiomas"), dy=26, dx=6)
    c.label("checks", T("Four checks", "Quatro checagens"), T("on every pull request", "em todo pull request"), dy=30, dx=10)
    c.label("live", "vlima.in", T("the merge is the deploy", "o merge é o deploy"), dy=30, dx=6, fill=COBALT, size=17)


def cover_alt(file):
    return re.search(r'^coverAlt: "(.+)"$', file.read_text(encoding="utf-8"), re.M).group(1)


if __name__ == "__main__":
    for scene, folder in COVERS.items():
        d = CONTENT / folder
        for lang, name in (("en", ""), ("pt", ".pt")):
            c = Cover(scene, lang)
            globals()[scene](c)
            c.save(d / f"cover{name}.svg", cover_alt(d / f"index{name}.md"))
        meta = json.loads((HERE / "renders" / f"{scene}.json").read_text())
        if "focus" in meta:
            x, y, side = meta["focus"]
            img = Image.open(HERE / "renders" / f"{scene}.webp").convert("RGB")
            side = min(side, *img.size)
            x0, y0 = (int(min(max(v - side / 2, 0), m - side)) for v, m in zip((x, y), img.size))
            img.crop((x0, y0, x0 + side, y0 + side)).resize((600, 600), Image.LANCZOS).save(d / "card.webp", quality=84, method=6)
        print(folder, (d / "cover.svg").stat().st_size // 1024, "KB")
