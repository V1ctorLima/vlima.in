"""
Puts the labels on a render: python scripts/figures3d/compose.py <renders-dir> <out-dir>

Writes <figure>-<finish>.svg and <figure>-<finish>.pt.svg: the picture and the fonts are embedded,
the text stays text, and both languages share one render.
"""
import base64
import io
import json
import math
import sys
from html import escape
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont

sys.path.insert(0, str(Path(__file__).parent))
from finish import FINISHES  # noqa: E402

HERE = Path(__file__).parent
INK, COBALT, MUTED, SOFT = "#0e1525", "#1a44bd", "#566074", "#2b3445"


def font(file, text):
    f = TTFont(HERE / "fonts" / file)
    s = subset.Subsetter()
    s.populate(text=text)
    s.subset(f)
    buf = io.BytesIO()
    f.flavor = "woff2"
    f.save(buf)
    return base64.b64encode(buf.getvalue()).decode()


class Figure:
    def __init__(self, picture, meta, title, sub):
        self.w, self.h = (v / 2 for v in meta["size"])
        self.at = {k: (x / 2, y / 2) for k, (x, y) in meta["anchors"].items()}
        self.picture, self.items, self.title = picture, [], title
        self.text(32, 44, title, 19, 650)
        self.text(32, 65, sub, 12.5, 400, MUTED)

    def text(self, x, y, s, size=13, weight=400, fill=INK, anchor="start", mono=False, turn=0):
        self.items.append((x, y, s, size, weight, fill, anchor, mono, turn))

    def label(self, key, name, sub, dx=0, dy=20, fill=INK, size=14, anchor="middle"):
        x, y = self.at[key]
        self.text(x + dx, y + dy, name, size, 650, fill, anchor)
        self.text(x + dx, y + dy + 15, sub, 11.5, 400, SOFT, anchor)

    def legend(self, entries, y):
        x = 32
        for color, s in entries:
            self.items.append(("dot", x, y, color))
            self.text(x + 14, y + 4, s, 11, 400, SOFT, mono=True)
            x += 14 + len(s) * 6.7 + 20

    def save(self, path, alt):
        texts = [i for i in self.items if i[0] != "dot"]
        sans = font("ibm-plex-sans-latin-wght-normal.woff2", "".join(i[2] for i in texts if not i[7]))
        mono = font("ibm-plex-mono-latin-400-normal.woff2", "".join(i[2] for i in texts if i[7]) + " ")
        o = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {self.w:g} {self.h:g}" width="{self.w:g}" height="{self.h:g}" role="img" aria-label="{escape(alt)}"><title>{escape(alt)}</title>',
             f'<style>@font-face{{font-family:PS;font-weight:100 700;src:url(data:font/woff2;base64,{sans})}}@font-face{{font-family:PM;src:url(data:font/woff2;base64,{mono})}}'
             'text{font-family:PS,"IBM Plex Sans",sans-serif;paint-order:stroke;stroke:#f8f6f1;stroke-width:3px;stroke-opacity:.85;stroke-linejoin:round}.m{font-family:PM,"IBM Plex Mono",monospace}</style>',
             f'<image width="{self.w:g}" height="{self.h:g}" href="data:image/webp;base64,{self.picture}"/>']
        for i in self.items:
            if i[0] == "dot":
                o.append(f'<circle cx="{i[1] + 5:g}" cy="{i[2]:g}" r="5" fill="{i[3]}" stroke="{INK}" stroke-width="1"/>')
            else:
                x, y, s, size, weight, fill, anchor, m, turn = i
                spin = f' transform="rotate({turn:.2f} {x:.1f} {y:.1f})"' if turn else ""
                o.append(f'<text x="{x:.1f}" y="{y:.1f}" font-size="{size}" font-weight="{weight}" fill="{fill}" text-anchor="{anchor}"{" class=" + chr(34) + "m" + chr(34) if m else ""}{spin}>{escape(s)}</text>')
        Path(path).write_text("".join(o) + "</svg>\n", encoding="utf-8")


def triage(pic, meta, T):
    f = Figure(pic, meta, T("An agentic triage pipeline", "Um pipeline de triagem com agentes"),
               T("Reference architecture. Every step is logged.", "Arquitetura de referência. Todo passo é registrado."))
    f.label("detections", T("Detections", "Detecções"), T("SIEM / EDR alerts", "alertas de SIEM / EDR"), dx=6, dy=26)
    f.label("router", T("Router", "Roteador"), T("dedupe, enrich, rules", "dedup, enriquece, regras"), dx=18)
    f.label("agent", T("Triage agent", "Agente de triagem"), T("plans, queries, writes", "planeja, consulta, escreve"), fill=COBALT, size=16)
    f.label("tools_top", T("Tools", "Ferramentas"), T("read-only queries", "consultas só leitura"), dy=-32, dx=-6)
    f.label("context_top", T("Context", "Contexto"), T("runbooks, past cases", "runbooks, casos antigos"), dy=-46)
    f.label("verdict", T("Verdict + evidence", "Veredito + evidência"), T("structured output", "saída estruturada"), dx=10, dy=-75, size=13)
    f.label("gate", T("Review gate", "Revisão humana"), T("by risk + confidence", "por risco + confiança"), dx=14, dy=22)
    f.label("case_top", T("Case / action", "Caso / ação"), T("ticket, contain", "ticket, contenção"), dy=-42)
    f.label("close", T("Auto-close", "Fecha sozinho"), T("low risk only", "só baixo risco"), dx=-4, dy=21, anchor="end")
    (x, y), (x2, y2) = f.at["feedback"], f.at["feedback_end"]
    f.text(x + 4, y + 18, T("feedback: every reviewed verdict becomes an evaluation case", "feedback: todo veredito revisado vira um caso de avaliação"), 11, 400, SOFT, "middle", True, math.degrees(math.atan2(y2 - y, x2 - x)))
    f.legend([("#dfe7fd", T("paper: data", "papel: dados")), ("#f3f3f0", T("machine: fixed code", "máquina: código fixo")),
              ("#1f4fd8", T("lamp: LLM agent", "luminária: agente de LLM")), ("#ffd43b", T("stamp: a person", "carimbo: uma pessoa"))], f.h - 24)
    return f, T("A miniature workbench: a tray of alert cards feeds a sorting machine and a conveyor belt; a cobalt desk lamp, the agent, reads one card, wired to a tool board and a card catalogue; the verdict goes to a yellow stamp, then to binders, or to an auto-close box, and a dashed line returns to the sorter",
                "Uma bancada em miniatura: uma bandeja de alertas alimenta uma máquina de triagem e uma esteira; uma luminária azul, o agente, lê um cartão, ligada a um painel de ferramentas e a um fichário; o veredito segue para um carimbo amarelo e depois para as pastas, ou para uma caixa de fechamento automático, e uma linha tracejada volta à máquina")


def queue(pic, meta, T):
    d = json.loads((HERE / "minhash_groups.json").read_text())
    raw, norm, n = d["raw"]["sizes"], d["normalised"]["sizes"], d["n_alerts"]
    big = sum(1 for s in raw if s > 100)
    rest = len(raw) - big
    total = f"{n:,}" if T("en", "pt") == "en" else f"{n:,}".replace(",", ".")
    f = Figure(pic, meta, T("The queue, before and after grouping", "A fila, antes e depois de agrupar"),
               T(f"Every card is one alert, and all {total} are in all three scenes. Synthetic data.", f"Cada cartão é um alerta, e os {total} estão nas três cenas. Dados sintéticos."))

    def big_label(key, num, name, sub, dx=0, dy=0, fill=INK):
        x, y = f.at[key]
        f.text(x + dx, y + dy + 30, num, 30, 700, fill, "middle")
        f.text(x + dx, y + dy + 48, name, 13.5, 600, INK, "middle")
        f.text(x + dx, y + dy + 64, sub, 11.5, 400, SOFT, "middle")
    big_label("raw", total, T("raw alerts", "alertas brutos"), T("one loose pile", "um monte solto"), dx=-10)
    big_label("groups", str(len(raw)), T("groups, MinHash on raw text", "grupos, MinHash no texto bruto"),
              T(f"{big} real piles and {rest} leftovers of {min(raw)} to {max(s for s in raw if s <= 100)} alerts", f"{big} pilhas de verdade e {rest} sobras de {min(raw)} a {max(s for s in raw if s <= 100)} alertas"), dx=6, dy=4, fill=COBALT)
    big_label("stories", str(len(norm)), T("groups, after normalising", "grupos, após normalizar"), T("one per attack story", "um por história de ataque"), dx=-12, dy=4)
    return f, T(f"{total} alert cards in a loose heap; the same cards in {len(raw)} groups, {big} tall piles and {rest} tiny leftovers; and the same cards in {len(norm)} neat piles, each with a yellow card on top",
                f"{total} cartões de alerta num monte solto; os mesmos cartões em {len(raw)} grupos, {big} pilhas altas e {rest} sobras; e os mesmos cartões em {len(norm)} pilhas, cada uma com um cartão amarelo no topo")


if __name__ == "__main__":
    src, dst = Path(sys.argv[1]), Path(sys.argv[2])
    dst.mkdir(parents=True, exist_ok=True)
    for name, build, line in (("triage", triage, 3), ("queue", queue, 1)):
        meta = json.loads((src / f"{name}.json").read_text())
        for finish, fn in FINISHES.items():
            buf = io.BytesIO()
            fn(src / f"{name}.exr", line=line).save(buf, "WEBP", quality=82, method=6)
            pic = base64.b64encode(buf.getvalue()).decode()
            for lang in ("en", "pt"):
                fig, alt = build(pic, meta, (lambda en, pt: pt) if lang == "pt" else (lambda en, pt: en))
                p = dst / f"{name}-{finish}{'.pt' if lang == 'pt' else ''}.svg"
                fig.save(p, alt)
                print(p.name, p.stat().st_size // 1024, "KB")
