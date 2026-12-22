"""
Overview figures for the project pages: one per project, in English and
Portuguese. Each one is the project at a glance: the result for a project that
has one (a chart), or what it looks like and how it works for one that is still
planned (a screen or a diagram). Built by build.py; see docs/FIGURES.md.

Every figure is figure-1-overview.svg (.pt.svg) next to the project's index.md,
which shows it in the text. The cover at the top is a 3D scene (scripts/figures3d).
"""
import json
from pathlib import Path

from figkit import COBALT, COBALT_SOFT, INK, LINE, MARKER, MUTED, PAPER, RED, SOFT, SANS, Canvas, Plot

ROOT = Path(__file__).resolve().parents[2]
PROJECTS = ROOT / "content" / "projects"
HERE = Path(__file__).resolve().parent


def out(slug, lang):
    return PROJECTS / slug / ("figure-1-overview.pt.svg" if lang == "pt" else "figure-1-overview.svg")


def window(c, x, y, w, h, title):
    """A plain app or editor window: title bar with three dots and a label."""
    c.rect(x, y, w, h, fill=PAPER, stroke=INK, sw=1.4, rx=8)
    c.line(x, y + 26, x + w, y + 26, stroke=LINE, sw=1.2)
    for i in range(3):
        c.circle(x + 14 + i * 12, y + 13, 3.6, fill=LINE)
    c.text(x + 56, y + 17, title, size=10.5, fill=MUTED)


def check(c, x, y, ok=True):
    """A small pass (cobalt tick) or fail (red cross) mark."""
    if ok:
        c.path(f"M{x} {y} l4 4 l8 -9", stroke=COBALT, sw=2.2)
    else:
        c.path(f"M{x} {y - 5} l9 9 M{x + 9} {y - 5} l-9 9", stroke=RED, sw=2.2)


def cover_vlima(T, n):
    c = Canvas(800, 360, T("Every change is checked before it ships", "Toda mudança é checada antes de ir ao ar"),
               T("A pull request goes through four kinds of checks; merging it is the deploy",
                 "Um pull request passa por quatro tipos de checagem; o merge é o deploy"))
    src = c.node(32, 130, 128, 70, T("Post or page", "Post ou página"), kind="data", sub="index.md + index.pt.md", size=12)
    gates = [(T("Content", "Conteúdo"), T("frontmatter, slugs", "frontmatter, slugs")),
             ("Lint", "ESLint, a11y"),
             (T("Contracts", "Contratos"), T("EN = PT, rules", "EN = PT, regras")),
             (T("Built site", "Site gerado"), T("SEO, links, nav", "SEO, links, menu"))]
    boxes = [c.node(200 + i * 116, 130, 104, 70, a, kind="system", sub=b, size=12) for i, (a, b) in enumerate(gates)]
    c.zone(188, 104, 474, 120, T("every pull request", "todo pull request"))
    live = c.node(684, 130, 92, 70, "vlima.in", kind="agent", sub=T("on merge", "no merge"), size=12.5)
    c.arrow(src, boxes[0])
    for a, b in zip(boxes, boxes[1:]):
        c.arrow(a, b)
    c.arrow(boxes[-1], live)
    langs = [("/", "English"), ("/pt/", "Português")]
    for i, (path, name) in enumerate(langs):
        x = 200 + i * 236
        c.rect(x, 252, 222, 44, fill=PAPER, stroke=LINE, sw=1.2, rx=6)
        c.text(x + 14, 279, path, size=12, fill=COBALT, weight=600)
        c.text(x + 70, 279, name, size=12, fill=SOFT, family=SANS)
        check(c, x + 196, 274)
    c.note(32, 334, T("A post, idea or project missing its Portuguese twin does not build.",
                      "Um post, ideia ou projeto sem o par em português não passa no build."))
    return c, T("Pipeline: a post in two languages passes content, lint, contract and built-site checks, then merges to the live site",
                "Pipeline: um post nas duas línguas passa por checagens de conteúdo, lint, contrato e site gerado, e então vai ao ar no merge")


def cover_atlas(T, n):
    c = Canvas(800, 400, T("Attacks as chains, compared by shape", "Ataques como cadeias, comparados pela forma"),
               T("Public incidents normalised into ordered steps mapped to ATT&CK (illustrative chain)",
                 "Incidentes públicos normalizados em passos ordenados e mapeados no ATT&CK (cadeia ilustrativa)"))
    srcs = [("OSV", T("advisories", "alertas")), ("OpenSSF", T("malicious packages", "pacotes maliciosos")),
            (T("Write-ups", "Relatos"), T("incident reports", "de incidentes"))]
    sb = [c.node(32, 104 + i * 62, 130, 50, a, kind="data", sub=b, size=12) for i, (a, b) in enumerate(srcs)]
    norm = c.node(202, 160, 112, 56, T("Normalise", "Normalizar"), kind="agent", sub=T("same fields", "mesmos campos"), size=12)
    for b in sb:
        c.arrow(b, norm, side="h")
    steps = [(T("Initial access", "Acesso inicial"), T("hijacked account", "conta sequestrada")),
             (T("Execution", "Execução"), T("install script", "script de instalação")),
             (T("Collection", "Coleta"), T("env, tokens", "env, tokens")),
             (T("Exfiltration", "Exfiltração"), T("HTTPS post", "POST em HTTPS"))]
    x0 = 352
    sbox = []
    for i, (a, b) in enumerate(steps):
        y = 100 + i * 62
        sbox.append(c.node(x0, y, 176, 42, a, kind="system", sub=b, size=11.5))
    for a, b in zip(sbox, sbox[1:]):
        c.arrow(a, b, side="v")
    c.arrow(norm, sbox[0], side="h")
    c.zone(340, 76, 200, 268, T("one chain", "uma cadeia"))
    pat = c.node(584, 150, 192, 76, T("Shared patterns", "Padrões em comum"), kind="human",
                 sub=T("→ where to detect", "→ onde detectar"), size=12.5)
    c.arrow(sbox[1], pat, side="h")
    c.note(584, 270, T("Same shape, different package:", "Mesma forma, outro pacote:"))
    c.note(584, 288, T("one detection can catch both.", "uma detecção pega os dois."))
    c.legend([("data", T("source", "fonte")), ("system", T("ATT&CK step", "passo do ATT&CK")), ("human", T("finding", "achado"))], y=380)
    return c, T("Sources are normalised into attack chains of ATT&CK steps, and shared patterns point to detections",
                "Fontes viram cadeias de passos do ATT&CK, e os padrões em comum apontam onde detectar")


def cover_minhash(T, n):
    r = json.loads((HERE / "minhash_results.json").read_text())
    dec = (lambda v: f"{v:.2f}".replace(".", ",")) if T("en", "pt") == "pt" else (lambda v: f"{v:.2f}")
    err = next(row["mean_abs_error"] for row in r["error_by_num_perm"] if row["num_perm"] == 128)
    c = Canvas(800, 360, T(f"{n(r['n_alerts'])} alerts, {r['normalised']['groups']} things to look at",
                           f"{n(r['n_alerts'])} alertas, {r['normalised']['groups']} coisas para olhar"),
               T("MinHash + LSH on a synthetic alert queue; numbers from minhash_results.json",
                 "MinHash + LSH numa fila sintética de alertas; números de minhash_results.json"))
    tiles = [(n(r["n_alerts"]), T("alerts in the queue", "alertas na fila"), INK),
             (str(r["normalised"]["groups"]), T("groups to review", "grupos para revisar"), COBALT),
             (dec(err), T("mean error, 128 perms", "erro médio, 128 perms"), INK),
             (f"{r['normalised']['seconds']:.1f} s".replace(".", "," if T("en", "pt") == "pt" else "."), T("to group the queue", "para agrupar a fila"), INK)]
    # two-by-two KPI tiles on the left
    for i, (big, label, col) in enumerate(tiles):
        x = 32 + (i % 2) * 180
        y = 100 + (i // 2) * 104
        c.rect(x, y, 168, 92, fill=COBALT_SOFT if col == COBALT else PAPER, stroke=COBALT if col == COBALT else LINE, sw=1.4, rx=8)
        c.text(x + 16, y + 48, big, size=28, fill=col, weight=650, family=SANS)
        c.text(x + 16, y + 74, label, size=10.5, fill=MUTED)
    p = Plot(c, x0=446, x1=772, y0=118, y1=292)
    vals = [r["n_alerts"], r["raw"]["groups"], r["normalised"]["groups"]]
    p.y_axis(0, 3200, ticks=[0, 1000, 2000, 3000],
             fmt=(lambda v: f"{v / 1000:g} mil" if v >= 1000 else f"{v:g}") if T("en", "pt") == "pt" else (lambda v: f"{v / 1000:g}k" if v >= 1000 else f"{v:g}"))
    p.bars([T("raw", "brutos"), "MinHash", T("+ normalise", "+ normalizar")], vals, colors=[LINE, MUTED, COBALT], fmt=n)
    c.text(446, 100, T("items an analyst has to open", "itens que um analista precisa abrir"), size=10.5, fill=MUTED)
    c.note(32, 340, T("Every group held a single attack story: nothing unrelated was merged.",
                      "Cada grupo tinha uma única história de ataque: nada sem relação foi juntado."))
    return c, T(f"Dashboard: {n(r['n_alerts'])} alerts become {r['normalised']['groups']} groups; bar chart of raw, MinHash and normalised",
                f"Painel: {n(r['n_alerts'])} alertas viram {r['normalised']['groups']} grupos; gráfico de barras de brutos, MinHash e normalizados")


def cover_figures(T, n):
    c = Canvas(800, 360, T("Describe a figure once, get it in two languages", "Descreva a figura uma vez, ganhe nas duas línguas"),
               T("build.py holds the figure; figkit.py holds the style; the output is plain SVG",
                 "O build.py guarda a figura; o figkit.py guarda o estilo; a saída é SVG puro"))
    window(c, 32, 96, 320, 200, "build.py")
    code = ['c = Canvas(800, 320,',
            '  T("More permutations,', '    smaller error",', '    "Mais permutações,', '    menos erro"))',
            'p.line_series(xs, mean)', 'c.save(out(post, lang))']
    for i, line in enumerate(code):
        c.text(48, 146 + i * 20, line, size=11.5, fill=COBALT if '"' in line else INK)
    run = c.node(388, 166, 104, 60, "figkit", kind="agent", sub=T("palette, type", "paleta, tipo"), size=12.5)
    c.arrow((32, 96, 320, 200), run, side="h")
    for i, (lang, title) in enumerate([("EN", T("More permutations, smaller error", "More permutations, smaller error")),
                                      ("PT", "Mais permutações, menos erro")]):
        y = 96 + i * 108
        window(c, 528, y, 248, 92, f"figure-2-error{'.pt' if lang == 'PT' else ''}.svg")
        c.text(542, y + 46, title, size=10.5, fill=INK, weight=600, family=SANS)
        c.path(f"M544 {y + 80} L590 {y + 62} L640 {y + 70} L700 {y + 58} L760 {y + 54}", stroke=COBALT, sw=2)
        c.arrow(run, (528, y, 248, 92), side="h")
    c.note(32, 334, T("A typo fix or a new colour is one commit, and every figure on the site is rebuilt.",
                      "Corrigir um erro de digitação ou trocar uma cor é um commit, e toda figura do site é refeita."))
    return c, T("A figure described once in build.py goes through figkit and comes out as an English and a Portuguese SVG",
                "Uma figura descrita uma vez no build.py passa pelo figkit e sai como SVG em inglês e em português")


def cover_dac(T, n):
    c = Canvas(800, 380, T("A repository you fork and start from", "Um repositório para copiar e começar"),
               T("What the starter would hold, and the checks a rule passes before it deploys (planned)",
                 "O que o starter teria, e as checagens que uma regra passa antes do deploy (planejado)"))
    window(c, 32, 92, 340, 250, "detection-as-code-starter/")
    tree = [("rules/", 0, INK), ("aws/console_login_no_mfa.yml", 1, COBALT), ("linux/sudo_from_web_shell.yml", 1, COBALT),
            ("tests/", 0, INK), ("console_login_no_mfa/", 1, SOFT), ("true_positive.json", 2, SOFT), ("false_positive.json", 2, SOFT),
            (".github/workflows/ci.yml", 0, INK), ("coverage.md", 0, INK)]
    for i, (name, depth, col) in enumerate(tree):
        c.text(50 + depth * 18, 144 + i * 21, name, size=11.5, fill=col)
    window(c, 412, 92, 364, 250, T("pull request #42 · checks", "pull request #42 · checagens"))
    rows = [(T("schema and style", "schema e estilo"), True), (T("true positives fire", "verdadeiros positivos disparam"), True),
            (T("false positives stay quiet", "falsos positivos ficam quietos"), True), (T("converts to the SIEM", "converte para o SIEM"), True),
            (T("ATT&CK coverage updated", "cobertura ATT&CK atualizada"), True), (T("deploy on merge", "deploy no merge"), None)]
    for i, (label, ok) in enumerate(rows):
        y = 146 + i * 30
        if ok is None:
            c.circle(434, y - 4, 5, fill=MARKER, stroke=INK, sw=1.2)
        else:
            check(c, 428, y - 4)
        c.text(452, y, label, size=12, fill=INK, family=SANS)
    c.note(32, 366, T("Illustrative names: the rules come from the detection-as-code series.",
                      "Nomes ilustrativos: as regras vêm da série de detection as code."))
    return c, T("Mock-up of the starter repository tree and the pull request checks a rule passes",
                "Esboço da árvore do repositório starter e das checagens que uma regra passa no pull request")


def cover_lab(T, n):
    c = Canvas(800, 400, T("One command, a SOC you can attack", "Um comando, um SOC que você pode atacar"),
               T("The lab's loop: replay an attack, see what the agent concludes, score it (planned)",
                 "O ciclo do laboratório: repetir um ataque, ver o que o agente conclui, dar nota (planejado)"))
    h = c.node(32, 110, 132, 64, T("Purple harness", "Harness purple"), kind="human", sub=T("replays attacks", "repete ataques"), size=12)
    logs = c.node(204, 110, 112, 64, "Logs", kind="data", sub=T("endpoint, cloud", "endpoint, nuvem"), size=12)
    det = c.node(356, 110, 112, 64, T("Detections", "Detecções"), kind="system", sub="Sigma", size=12)
    ag = c.node(508, 110, 120, 64, T("Triage agent", "Agente de triagem"), kind="agent", sub=T("read-only tools", "só leitura"), size=12)
    an = c.node(668, 110, 108, 64, T("Analyst", "Analista"), kind="human", sub=T("owns the call", "dá a palavra final"), size=12)
    for a, b in [(h, logs), (logs, det), (det, ag), (ag, an)]:
        c.arrow(a, b)
    c.path("M722 174 V214 H98 V178", stroke=MUTED, dash="5 4", arrow=True)
    c.text(410, 206, T("verdicts scored against what was replayed", "vereditos comparados com o que foi repetido"), size=10.5, fill=MUTED, anchor="middle")
    window(c, 32, 238, 744, 116, T("scoreboard · run 7", "placar · rodada 7"))
    hdr = [T("technique", "técnica"), T("alert", "alerta"), T("agent verdict", "veredito do agente"), T("right?", "acertou?")]
    xs = [52, 330, 440, 680]
    for x, t in zip(xs, hdr):
        c.text(x, 284, t, size=10.5, fill=MUTED)
    data = [("T1059 command interpreter", True, T("malicious", "malicioso"), True),
            ("T1078 valid accounts", True, T("benign", "benigno"), False)]
    for i, (tech, alert, verdict, ok) in enumerate(data):
        y = 310 + i * 24
        c.text(52, y, tech, size=11.5, fill=INK)
        check(c, 330, y - 4, alert)
        c.text(440, y, verdict, size=11.5, fill=INK)
        check(c, 680, y - 4, ok)
    c.note(32, 384, T("Sample rows. The misses are the point: each one is a test to add.",
                      "Linhas de exemplo. Os erros são o objetivo: cada um vira um teste novo."))
    return c, T("Lab loop from harness to logs, detections, agent and analyst, with a scoreboard of agent verdicts",
                "Ciclo do laboratório do harness a logs, detecções, agente e analista, com um placar dos vereditos do agente")


def cover_starter(T, n):
    c = Canvas(800, 360, T("Two files in, two sites out", "Dois arquivos entram, dois sites saem"),
               T("One folder per post; the build makes both languages and refuses a missing one",
                 "Uma pasta por post; o build gera as duas línguas e recusa quando falta uma"))
    en = c.node(32, 104, 170, 56, "index.md", kind="data", sub="English", size=12.5)
    pt = c.node(32, 180, 170, 56, "index.pt.md", kind="data", sub="Português", size=12.5)
    b = c.node(260, 140, 120, 60, "gatsby build", kind="agent", sub=T("+ checks", "+ checagens"), size=12.5)
    c.arrow(en, b, side="h")
    c.arrow(pt, b, side="h")
    for i, (path, lang, title) in enumerate([("/blog/post/", "EN", "Detection as code"), ("/pt/blog/post/", "PT", "Detecção como código")]):
        y = 92 + i * 112
        window(c, 432, y, 344, 96, path)
        c.text(450, y + 58, title, size=15, fill=INK, weight=600, family=SANS)
        c.rect(704, y + 36, 58, 24, fill=PAPER, stroke=LINE, sw=1.2, rx=4)
        c.rect(706 + (0 if lang == "EN" else 28), y + 38, 26, 20, fill=INK, stroke=INK, sw=0, rx=3)
        c.text(719, y + 52, "EN", size=10, fill=PAPER if lang == "EN" else MUTED, anchor="middle", weight=600)
        c.text(747, y + 52, "PT", size=10, fill=PAPER if lang == "PT" else MUTED, anchor="middle", weight=600)
        c.arrow(b, (432, y, 344, 96), side="h")
    c.rect(32, 262, 348, 40, fill=PAPER, stroke=RED, sw=1.4, rx=6, dash="5 4")
    check(c, 46, 282, False)
    c.text(66, 287, T("index.pt.md missing → build fails", "sem index.pt.md → o build falha"), size=11.5, fill=RED)
    c.note(32, 338, T("Also: hreflang pairs, a language switch that always lands on a real page, localised dates.",
                      "E mais: pares de hreflang, um seletor de idioma que sempre cai numa página real, datas localizadas."))
    return c, T("An English and a Portuguese Markdown file build into two pages with a language switch; a missing file fails the build",
                "Um Markdown em inglês e outro em português geram duas páginas com seletor de idioma; faltar um quebra o build")


def badge(c, x, y, letter, fill):
    c.rect(x, y - 11, 16, 16, fill=fill, stroke=fill, sw=0, rx=4)
    c.text(x + 8, y + 1, letter, size=10, fill=PAPER, anchor="middle", weight=700, family=SANS)


def cover_icons(T, n):
    c = Canvas(800, 290, T("Links that say where they go", "Links que dizem para onde vão"),
               T("The same Markdown links, rendered without and with the plugin", "Os mesmos links em Markdown, sem e com o plugin"))
    rows = [(T("Code", "Código"), "GitHub", ("G", INK)), (T("Paper", "Artigo"), "arXiv", ("A", RED)),
            (T("Technique", "Técnica"), "MITRE ATT&CK", ("M", COBALT))]
    for wx, title, icons in [(32, T("before", "antes"), False), (416, T("after", "depois"), True)]:
        window(c, wx, 92, 352, 136, title)
        for i, (label, link, (letter, col)) in enumerate(rows):
            y = 146 + i * 28
            c.text(wx + 18, y, label, size=12.5, fill=SOFT, family=SANS)
            x = wx + 120
            if icons:
                badge(c, x, y, letter, col)
                x += 22
            arrow = '<tspan dx="3" font-size="9" fill="#677185">↗</tspan>' if icons else ""
            c.add(f'<text x="{x}" y="{y}" font-size="12.5" font-family="{SANS}" fill="{COBALT}" '
                  f'text-decoration="underline">{link.replace("&", "&amp;")}{arrow}</text>')
    c.note(32, 260, T("The platform list is data: a host, a name and an icon. Unknown hosts get only the arrow.",
                      "A lista de plataformas é dado: um host, um nome e um ícone. Hosts desconhecidos ganham só a seta."))
    return c, T("Three links rendered plain, then with GitHub, arXiv and MITRE icons and an arrow",
                "Três links, primeiro simples, depois com ícones do GitHub, arXiv e MITRE e uma seta")


def cover_stats(T, n):
    c = Canvas(800, 360, T("Public numbers that never break the build", "Números públicos que nunca quebram o build"),
               T("Fetched when the site builds; a saved snapshot answers when the API does not",
                 "Buscados quando o site é gerado; um snapshot salvo responde quando a API não responde"))
    api = c.node(32, 104, 132, 56, "API", kind="data", sub="HackerOne, GitHub", size=12.5)
    snap = c.node(32, 200, 132, 56, "Snapshot", kind="data", sub=T("last good copy", "última cópia boa"), size=12.5)
    b = c.node(212, 150, 112, 60, "build", kind="agent", sub=T("static HTML", "HTML estático"), size=12.5)
    c.arrow(api, b, side="h")
    c.arrow(snap, b, side="h", dash="5 4", color=MUTED)
    c.text(176, 268, T("if the API fails", "se a API falhar"), size=10.5, fill=MUTED)
    for i, (name, rows) in enumerate([("HackerOne", [T("reputation", "reputação"), T("resolved reports", "relatórios resolvidos"), T("programs", "programas")]),
                                      ("GitHub", [T("public repos", "repositórios públicos"), T("stars", "estrelas"), T("followers", "seguidores")])]):
        x = 372 + i * 208
        c.rect(x, 96, 196, 180, fill=PAPER, stroke=INK, sw=1.4, rx=8)
        badge(c, x + 16, 124, name[0], INK if name == "GitHub" else RED)
        c.text(x + 40, 125, name, size=13, fill=INK, weight=600, family=SANS)
        for j, label in enumerate(rows):
            y = 162 + j * 36
            c.text(x + 16, y, label, size=10.5, fill=MUTED)
            c.rect(x + 16, y + 8, 164, 8, fill=COBALT_SOFT, stroke="none", sw=0, rx=3)
            c.rect(x + 16, y + 8, [118, 72, 40][j], 8, fill=COBALT, stroke="none", sw=0, rx=3)
        c.text(x + 16, 296, T("as of the last build", "na data do último build"), size=10, fill=MUTED)
        if i == 0:
            c.arrow(b, (x, 96, 196, 180), side="h")
    c.note(32, 336, T("No numbers here on purpose: the cards show whatever the profile says at build time.",
                      "Sem números aqui de propósito: os cards mostram o que o perfil disser na hora do build."))
    return c, T("Build reads the HackerOne and GitHub APIs, or a snapshot if they fail, and renders two stat cards",
                "O build lê as APIs do HackerOne e do GitHub, ou um snapshot se falharem, e gera dois cards de estatísticas")


def cover_pipeline(T, n):
    c = Canvas(800, 400, T("Where every log goes, and why", "Para onde cada log vai, e por quê"),
               T("The map at a glance: collect, buffer, process, store with access control, search (reference design)",
                 "O mapa em resumo: coletar, bufferizar, processar, guardar com controle de acesso, pesquisar (desenho de referência)"))
    src = c.node(24, 150, 104, 64, T("Sources", "Fontes"), kind="data", sub=T("cloud, SaaS, hosts", "nuvem, SaaS, hosts"), size=12)
    push = c.node(156, 104, 104, 48, T("Push", "Push"), kind="system", sub=T("agents, webhooks", "agentes, webhooks"), size=11.5)
    pull = c.node(156, 210, 104, 48, T("Pull", "Pull"), kind="system", sub=T("S3, APIs", "S3, APIs"), size=11.5)
    msg = c.node(288, 150, 104, 64, T("Stream + queue", "Stream + fila"), kind="system", sub="Kinesis · SQS", size=11.5)
    etl = c.node(420, 150, 112, 64, "ETL", kind="agent", sub=T("to OCSF", "para OCSF"), size=12.5)
    idx = c.node(566, 96, 104, 56, T("Indexes", "Índices"), kind="system", sub=T("one per domain", "um por domínio"), size=11.5)
    lake = c.node(566, 214, 104, 56, "Data lake", kind="data", sub=T("raw + curated", "bruto + curado"), size=11.5)
    use = c.node(704, 150, 80, 64, T("Search", "Busca"), kind="human", sub=T("+ federated", "+ federada"), size=11.5)
    c.arrow(src, push, side="h")
    c.arrow(src, pull, side="h")
    c.arrow(push, msg, side="h")
    c.arrow(pull, msg, side="h")
    c.arrow(msg, etl)
    c.arrow(etl, idx, side="h")
    c.arrow(etl, lake, side="h")
    c.arrow(idx, use, side="h")
    c.arrow(lake, use, side="h", dash="5 4", color=MUTED)
    c.rect(556, 84, 124, 198, fill="none", stroke=RED, sw=1.2, rx=8, dash="4 3")
    c.text(618, 298, T("RBAC on every read", "RBAC em toda leitura"), size=10.5, fill=RED, anchor="middle", weight=600)
    c.zone(24, 312, 760, 30, T("watchers: log contracts, silent sources, pipeline health",
                                 "watchers: contratos de log, fontes silenciosas, saúde da pipeline"))
    c.note(24, 388, T("On the live page, every box opens its best practices and classic mistake.",
                      "Na página ao vivo, cada caixa abre as boas práticas e o erro clássico."))
    c.legend([("data", T("data", "dado")), ("system", T("transport", "transporte")), ("agent", T("processing", "processamento")),
              ("human", T("people and rules", "pessoas e regras"))], x=24, y=364)
    return c, T("Log pipeline at a glance: sources pushed or pulled into a stream and queue, ETL to OCSF, indexes and a data lake behind RBAC, then search",
                "Pipeline de logs em resumo: fontes enviadas ou lidas para stream e fila, ETL para OCSF, índices e data lake atrás de RBAC, e então a busca")


COVERS = {
    "vlima-in": cover_vlima,
    "supply-chain-atlas": cover_atlas,
    "alert-dedup-minhash": cover_minhash,
    "figures-as-code": cover_figures,
    "detection-as-code-starter": cover_dac,
    "agentic-soc-lab": cover_lab,
    "bilingual-gatsby-starter": cover_starter,
    "platform-link-icons": cover_icons,
    "profile-stats-cards": cover_stats,
    "log-pipeline-map": cover_pipeline,
}


def project_figures(lang, tr):
    T = tr(lang)
    n = (lambda v: f"{v:,}".replace(",", ".")) if lang == "pt" else (lambda v: f"{v:,}")
    written = []
    for slug, draw in COVERS.items():
        c, alt = draw(T, n)
        path = out(slug, lang)
        c.save(path, alt)
        written.append((path, alt))
    return written
