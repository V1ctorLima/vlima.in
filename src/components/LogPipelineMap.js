import React, { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { Link } from "gatsby"
import { pathOf } from "../data/log-pipeline"
import { BADGE, LOGO, badgeRow, badgeTools, blogLinks, leadTool, pick, textRows } from "../data/maps"
import { ALL_REFS, DEFAULT_MAP as DEFAULT, MAPS, hashFor, mapById, parseHash } from "../data/process-maps"
import { TOOLS, awsIcon, toolIcon } from "../data/tools"
import { localePath, t } from "../i18n"
import "../styles/pipeline.css"

const key = e => `${e.from}>${e.to}`
const stageTitle = (map, id, lang) =>
  id === "overview" ? t(lang, "pipeline.overview") : id === "cross" ? t(lang, `pipeline.cross.${map.id}`) : pick(map.STAGES.find(s => s.id === id).title, lang)
const mapTitle = (id, lang) => pick(MAPS.find(m => m.id === id).title, lang)

// Animates the SVG viewBox towards a target box: the zoom in and out. jump() moves it at once,
// which is how a trip between maps starts from inside the box it came through.
function useViewBox(target) {
  const [box, setBox] = useState(target)
  const from = useRef(target)
  const jump = useCallback(b => {
    from.current = b
    setBox(b)
  }, [])
  useEffect(() => {
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    const start = from.current
    if (reduce) {
      from.current = target
      setBox(target)
      return undefined
    }
    let frame
    const t0 = performance.now()
    const step = now => {
      const k = Math.min(1, (now - t0) / 450)
      const e = 1 - (1 - k) ** 3
      const next = start.map((v, i) => v + (target[i] - v) * e)
      from.current = next
      setBox(next)
      if (k < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [target])
  return [box, jump]
}

// A tool's badge: its brand glyph on a white tile, or its monogram on a tile coloured by kind.
// Drawn inside the map's SVG, or as a small inline SVG in the panel.
const BadgeArt = ({ id }) => {
  const tool = TOOLS[id]
  const s = BADGE.size
  const aws = awsIcon(id)
  if (aws) {
    // The official icon is a coloured square of its own; a resource icon sits on a white tile.
    const pad = aws.tile ? 0 : 1.5
    return (
      <>
        {!aws.tile && <rect className="pl-badge pl-badge--logo" width={s} height={s} rx="3" />}
        <svg
          x={pad} y={pad} width={s - pad * 2} height={s - pad * 2} viewBox={aws.viewBox} aria-hidden="true"
          className={aws.tile ? "pl-badge__aws" : undefined}
          // Static markup from src/data/aws-icons.js, never user input.
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: aws.body }}
        />
      </>
    )
  }
  const icon = toolIcon(id)
  const size = tool.mark.length <= 2 ? 7.2 : tool.mark.length === 3 ? 5.6 : 4.6
  return (
    <>
      <rect className={`pl-badge pl-badge--${icon ? "logo" : tool.kind}`} width={s} height={s} rx="3" />
      {icon ? (
        <svg x="2" y="2" width={s - 4} height={s - 4} viewBox="0 0 24 24" aria-hidden="true">
          <path d={icon.path} fill={icon.hex} />
        </svg>
      ) : (
        <text className="pl-badge__mark" x={s / 2} y={s / 2 + size * 0.36} fontSize={size} textAnchor="middle">{tool.mark}</text>
      )}
    </>
  )
}
const ToolBadge = ({ id }) => (
  <svg className="pl-tool__badge" width={BADGE.size + 3} height={BADGE.size + 3} viewBox={`0 0 ${BADGE.size} ${BADGE.size}`} aria-hidden="true">
    <BadgeArt id={id} />
  </svg>
)

// One box on the map, drawn as a card: the stage as a coloured kicker, the lead tool's logo
// beside the title, the tech line, the other tools as badges. Focus or hover shows it in the
// panel; Enter, Space or a click selects it. A box that only leads to another map (`next`)
// travels at once; any other box with a door travels from its door, or from the panel.
const Node = ({ node, map, lang, state, onEnter, onLeave, onPick, onTravel }) => {
  const vertical = node.h > node.w * 3
  const title = pick(node.title, lang)
  const tech = pick(node.tech, lang)
  const rows = textRows(node)
  const badges = vertical ? null : badgeRow(node)
  const lead = leadTool(node)
  const stage = map.STAGES.find(s => s.id === node.stage)
  const tone = node.stage === "cross" ? "watch" : stage?.tone || "slate"
  const onKeyDown = e => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault()
      onPick(node.id)
    }
  }
  const travelDoor = e => {
    e.stopPropagation()
    onTravel(node.opens)
  }
  return (
    <g
      className={`pl-node pl-node--${node.stage} pl-tone--${tone}${node.next ? " pl-node--next" : ""}${node.opens ? " pl-node--door" : ""}${state ? ` ${state}` : ""}`}
      data-node={node.id}
      data-opens={node.opens || undefined}
      tabIndex={0}
      role="button"
      aria-label={`${title}: ${pick(node.summary, lang)}`}
      aria-pressed={node.next ? undefined : state.includes("is-pinned")}
      onMouseEnter={() => onEnter(node.id)}
      onMouseLeave={onLeave}
      onFocus={() => onEnter(node.id)}
      onBlur={onLeave}
      onClick={() => onPick(node.id)}
      onKeyDown={onKeyDown}
    >
      <rect className="pl-node__box" x={node.x} y={node.y} width={node.w} height={node.h} rx="8" />
      {vertical ? (
        <text className="pl-node__title" transform={`translate(${node.x + node.w / 2 + 5} ${node.y + node.h / 2}) rotate(-90)`} textAnchor="middle">
          {title}
        </text>
      ) : (
        <>
          {rows.kicker && stage && (
            <g className="pl-node__kicker">
              <rect x={node.x + 12} y={rows.kicker - 7} width="7" height="7" rx="1.5" />
              <text x={node.x + 24} y={rows.kicker}>{pick(stage.title, lang).toUpperCase()}</text>
            </g>
          )}
          {lead && (
            <g className="pl-node__logo" transform={`translate(${node.x + 12} ${rows.title - 14}) scale(${LOGO / BADGE.size})`}>
              <title>{TOOLS[lead].name}</title>
              <BadgeArt id={lead} />
            </g>
          )}
          <text className="pl-node__title" x={rows.titleX} y={rows.title}>{title}</text>
          <text className="pl-node__tech" x={node.x + 12} y={rows.tech}>{tech}</text>
        </>
      )}
      {badges && badgeTools(node).slice(0, badges.n).map((id, i) => (
        <g key={id} transform={`translate(${badges.x + i * (BADGE.size + BADGE.gap)} ${badges.y})`} className="pl-node__badge">
          <title>{TOOLS[id].name}</title>
          <BadgeArt id={id} />
        </g>
      ))}
      {node.posts.length > 0 && !vertical && <circle className="pl-node__dot" cx={node.x + node.w - 10} cy={node.y + 10} r="4" />}
      {node.opens && !vertical && (
        // The door: a click here always travels, even on a box whose body selects it.
        // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
        <g className="pl-node__door" transform={`translate(${node.x + node.w - 30} ${node.y + node.h - 30})`} onClick={travelDoor}>
          <title>{t(lang, "pipeline.openMap", mapTitle(node.opens, lang))}</title>
          <circle cx="10" cy="10" r="10" />
          <path d="M6 14 L14 6 M8.5 6 H14 V11.5" />
        </g>
      )}
      {state.includes("is-locked") && (
        <text className="pl-node__lock" x={node.x + node.w - 12} y={node.y + node.h - 8} textAnchor="end" aria-hidden="true">⊘</text>
      )}
    </g>
  )
}

// "Why this choice": the decision behind a box.
export const Why = ({ node, lang }) => (
  <div className="pl-why">
    <h3>{t(lang, "pipeline.why")}</h3>
    <p>{pick(node.why, lang)}</p>
  </div>
)

// The tools of a box, each with its own link and what kind of tool it is.
export const ToolList = ({ node, lang }) =>
  node.tools.length > 0 ? (
    <div className="pl-tools">
      <h3>{t(lang, "pipeline.tools")}</h3>
      <ul>
        {node.tools.map(id => (
          <li key={id} className="pl-tool">
            <ToolBadge id={id} />
            <a href={TOOLS[id].url} rel="noopener noreferrer" target="_blank">{TOOLS[id].name}</a>
            <span className={`pl-tool__kind pl-tool__kind--${TOOLS[id].kind}`}>{t(lang, `pipeline.kind.${TOOLS[id].kind}`)}</span>
          </li>
        ))}
      </ul>
    </div>
  ) : null

// "On the blog": the posts a box names, then posts tagged with one of its topics, and the topic pages.
export const BlogLinks = ({ node, lang, posts: all, quiet = false }) => {
  const { posts, tags } = blogLinks(node, all)
  if (quiet && !posts.length && !node.refs.length) return null
  return (
    <div className="pl-links">
      <h3>{t(lang, "pipeline.blog")}</h3>
      {posts.length > 0 ? (
        <ul className="pl-links__posts">
          {posts.map(p => <li key={p.slug}><Link to={localePath(lang, `/blog/${p.slug}/`)}>{p.title}</Link></li>)}
        </ul>
      ) : quiet ? null : (
        <p className="pl-links__none">{t(lang, "pipeline.blogNone")}</p>
      )}
      {tags.length > 0 && (
        <p className="pl-links__tags">
          {tags.map(tag => <Link key={tag} className="pl-links__tag" to={localePath(lang, `/tags/${tag}/`)}>#{tag}</Link>)}
        </p>
      )}
      {node.refs.length > 0 && (
        <>
          <h3>{t(lang, "pipeline.refs")}</h3>
          <ul className="pl-links__refs">
            {node.refs.map(r => <li key={r}><a href={ALL_REFS[r].url} rel="noopener noreferrer" target="_blank">{ALL_REFS[r].title}</a></li>)}
          </ul>
        </>
      )}
    </div>
  )
}

const Detail = ({ map, node, lang, posts, pinned, onBack, onTravel }) => (
  <div className="pl-detail" aria-live="polite">
    <p className="pl-detail__stage">
      {stageTitle(map, map.stageOf(node), lang)}
      {pinned && <button type="button" className="pl-detail__back" onClick={onBack}>{t(lang, "pipeline.back")}</button>}
    </p>
    <h2 className="pl-detail__title">{pick(node.title, lang)}</h2>
    <p className="pl-detail__summary">{pick(node.summary, lang)}</p>
    {node.opens && (
      <button type="button" className="pl-detail__open" onClick={() => onTravel(node.opens)}>
        {t(lang, "pipeline.openMap", mapTitle(node.opens, lang))}
      </button>
    )}
    {node.why && <Why node={node} lang={lang} />}
    <h3>{t(lang, "pipeline.practices")}</h3>
    <ul>
      {pick(node.practices, lang).map(p => <li key={p}>{p}</li>)}
    </ul>
    <p className="pl-detail__pitfall"><strong>{t(lang, "pipeline.pitfall")}</strong> {pick(node.pitfall, lang)}</p>
    <ToolList node={node} lang={lang} />
    <BlogLinks node={node} lang={lang} posts={posts} />
  </div>
)

// The panel when no box is selected: the whole map, or the stage you zoomed into.
const StagePanel = ({ map, stop, lang, onPick, onTravel }) => {
  if (stop === "overview") {
    return (
      <div className="pl-detail" aria-live="polite">
        <p className="pl-detail__stage">{t(lang, "pipeline.intro.eyebrow")}</p>
        <h2 className="pl-detail__title">{mapTitle(map.id, lang)}</h2>
        <p>{t(lang, `pipeline.intro.${map.id}`)}</p>
        <h3>{t(lang, "pipeline.maps")}</h3>
        <ol className="pl-maps">
          {MAPS.filter(m => !m.parent || m.parent === map.id || m.id === map.id).map(m => (
            <li key={m.id} className={m.id === map.id ? "is-current" : undefined}>
              {m.ready && m.id !== map.id ? (
                <button type="button" onClick={() => onTravel(m.id)}>{pick(m.title, lang)}</button>
              ) : (
                <span>{pick(m.title, lang)}</span>
              )}
              <em>{t(lang, m.id === map.id ? "pipeline.mapHere" : m.ready ? "pipeline.mapOpen" : "pipeline.mapSoon")}</em>
            </li>
          ))}
        </ol>
      </div>
    )
  }
  const nodes = map.NODES.filter(n => map.stageOf(n) === stop)
  return (
    <div className="pl-detail" aria-live="polite">
      <p className="pl-detail__stage">{t(lang, "pipeline.stage", map.STOPS.indexOf(stop), map.STOPS.length - 1)}</p>
      <h2 className="pl-detail__title">{stageTitle(map, stop, lang)}</h2>
      <p className="pl-detail__summary">{pick(map.STAGE_INTROS[stop], lang)}</p>
      <h3>{t(lang, "pipeline.inStage")}</h3>
      <ul className="pl-stage-list">
        {nodes.map(n => (
          <li key={n.id}>
            <button type="button" onClick={() => onPick(n.id)}>
              <strong>{pick(n.title, lang)}</strong>
              <span>{pick(n.summary, lang)}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

const Trace = ({ map, lang, step, setStep }) => {
  const trace = map.TRACE
  const current = step == null ? null : trace[step]
  return (
    <section className="pl-trace" aria-labelledby="pl-trace-title">
      <h2 id="pl-trace-title" className="pl-detail__title">{t(lang, "pipeline.trace.title")}</h2>
      <p className="pl-trace__lede">{t(lang, "pipeline.trace.lede")}</p>
      <ol className="pl-trace__steps">
        {trace.map((s, i) => (
          <li key={s.node}>
            <button type="button" className={i === step ? "is-active" : undefined} aria-current={i === step ? "step" : undefined} onClick={() => setStep(i)}>
              <span className="pl-trace__n">{i + 1}</span> {pick(s.title, lang)}
            </button>
          </li>
        ))}
      </ol>
      {current ? (
        <div className="pl-trace__panel" aria-live="polite">
          <p className="pl-detail__stage">{t(lang, "pipeline.trace.step", step + 1, trace.length)} · {pick(map.nodeById(current.node).title, lang)}</p>
          <p>{pick(current.note, lang)}</p>
          <pre className="pl-trace__sample"><code>{current.sample}</code></pre>
          <div className="pl-trace__nav">
            <button type="button" onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0}>{t(lang, "pipeline.trace.prev")}</button>
            <button type="button" onClick={() => setStep(null)}>{t(lang, "pipeline.trace.stop")}</button>
            <button type="button" onClick={() => setStep(Math.min(trace.length - 1, step + 1))} disabled={step === trace.length - 1}>{t(lang, "pipeline.trace.next")}</button>
          </div>
        </div>
      ) : (
        <button type="button" className="pl-trace__start" onClick={() => setStep(0)}>{t(lang, "pipeline.trace.start")}</button>
      )}
    </section>
  )
}

const Chips = ({ label, items, value, onChange, lang }) => (
  <div className="pl-chips" role="group" aria-label={label}>
    <span className="pl-chips__label">{label}</span>
    {items.map(item => (
      <button key={item.id} type="button" className={value === item.id ? "is-active" : undefined} aria-pressed={value === item.id} onClick={() => onChange(item.id)}>
        {pick(item.title, lang)}
      </button>
    ))}
  </div>
)

const writeHash = h => window.history.replaceState(null, "", h ? `#${h}` : window.location.pathname + window.location.search)

// A box grown a little, as a viewBox: where a trip between maps zooms through.
const around = (n, pad = 24) => [n.x - pad, n.y - pad, n.w + pad * 2, n.h + pad * 2]
// Far out: the whole map shrunk to a point in the middle, for the other end of the trip.
const far = map => [-map.VIEW.w * 2, -map.VIEW.h * 2, map.VIEW.w * 5, map.VIEW.h * 5]

// Which way a trip goes: down into a map inside this one (or on to the next map of the same
// level) zooms in; up to the map a map sits inside (or back) zooms out.
const meta = id => MAPS.find(m => m.id === id)
const isForward = (from, to) => {
  const a = meta(from)
  const b = meta(to)
  if (b.parent === from) return true
  if (a.parent === to) return false
  return MAPS.indexOf(b) > MAPS.indexOf(a)
}

const LogPipelineMap = ({ lang = "en", posts = [] }) => {
  const app = useRef(null)
  const timer = useRef(null)
  const [mapId, setMapId] = useState(DEFAULT)
  const [hover, setHover] = useState(null)
  const [pinned, setPinned] = useState(null)
  const [stop, setStop] = useState("overview")
  const [source, setSource] = useState("all")
  const [role, setRole] = useState("all")
  const [step, setStep] = useState(null)
  const [tab, setTab] = useState("detail")
  const [fly, setFly] = useState(null)
  const map = mapById(mapId)

  useEffect(() => {
    const apply = () => {
      const h = parseHash(window.location.hash)
      setMapId(h.map)
      setStop(h.stop)
      setPinned(h.pinned)
    }
    apply()
    window.addEventListener("hashchange", apply)
    return () => {
      window.removeEventListener("hashchange", apply)
      clearTimeout(timer.current)
    }
  }, [])

  const goStop = useCallback(id => {
    setStop(id)
    setPinned(null)
    setStep(null)
    setTab("detail")
    writeHash(hashFor(mapId, id, null))
  }, [mapId])

  const traceNode = map.TRACE && step != null ? map.TRACE[step].node : null
  const zoomStage = traceNode ? map.stageOf(map.nodeById(traceNode)) : stop
  const target = useMemo(() => fly || map.zoomBox(zoomStage), [fly, map, zoomStage])
  const [box, jump] = useViewBox(target)

  // A trip to another map, Prezi style: zoom into the box that leads there, then the new map
  // grows out of it; going back, the map shrinks away and the old one opens from that box.
  const travel = useCallback(to => {
    const next = mapById(to)
    if (to === mapId || !next) return
    const forward = isForward(mapId, to)
    const door = forward ? map.NODES.find(n => n.opens === to) : next.NODES.find(n => n.opens === mapId)
    const arrive = () => {
      setMapId(to)
      setStop("overview")
      setPinned(null)
      setHover(null)
      setStep(null)
      setTab("detail")
      jump(!forward && door ? around(door) : far(next))
      setFly(null)
      writeHash(hashFor(to, "overview", null))
    }
    clearTimeout(timer.current)
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      arrive()
      return
    }
    setFly(forward && door ? around(door) : far(map))
    timer.current = setTimeout(arrive, 430)
  }, [jump, map, mapId])

  const pickNode = useCallback(id => {
    const node = map.nodeById(id)
    if (!node) return
    if (node.next && node.opens) {
      travel(node.opens)
      return
    }
    setStep(null)
    setTab("detail")
    if (pinned === id) {
      setPinned(null)
      writeHash(hashFor(mapId, stop, null))
      return
    }
    setPinned(id)
    setStop(map.stageOf(node))
    writeHash(id)
  }, [map, mapId, pinned, stop, travel])
  const moveStop = d => goStop(map.STOPS[Math.min(map.STOPS.length - 1, Math.max(0, map.STOPS.indexOf(stop) + d))])

  const onKeyDown = e => {
    if (e.key === "ArrowRight") { e.preventDefault(); moveStop(1) }
    if (e.key === "ArrowLeft") { e.preventDefault(); moveStop(-1) }
    if (e.key === "Escape") {
      if (pinned) pickNode(pinned)
      else if (stop !== "overview") goStop("overview")
      else if (mapId !== DEFAULT) travel(meta(mapId).parent || DEFAULT)
    }
  }
  const fullscreen = () => {
    const done = document.fullscreenElement ? document.exitFullscreen?.() : app.current?.requestFullscreen?.()
    done?.catch?.(() => {})
  }

  const traceEdge = traceNode && step > 0 ? `${map.TRACE[step - 1].node}>${traceNode}` : null
  const hovered = hover && map.nodeById(hover) ? hover : null
  const focus = hovered || (pinned && map.nodeById(pinned) ? pinned : null)

  // What lights up: the trace step, else the focused box and its neighbours, else the chosen source's path.
  const lit = useMemo(() => {
    if (traceNode && !hovered) return { nodes: new Set([traceNode]), edges: new Set(traceEdge ? [traceEdge] : []) }
    if (focus) return map.neighbours(focus)
    if (map.SOURCES && source !== "all") return pathOf(source)
    return null
  }, [focus, hovered, map, source, traceNode, traceEdge])

  const readable = map.ROLES && map.ROLES.find(r => r.id === role)?.reads
  const stateOf = node => {
    const s = []
    if (lit) s.push(lit.nodes.has(node.id) ? "is-lit" : "is-dim")
    else if (zoomStage !== "overview" && map.stageOf(node) !== zoomStage) s.push("is-aside")
    if (node.id === pinned) s.push("is-pinned")
    if (node.id === traceNode) s.push("is-traced")
    if (readable && node.stage === "store" && !readable.includes(node.id)) s.push("is-locked")
    return s.join(" ")
  }
  const notes = map.SOURCES
    ? [source !== "all" && map.SOURCES.find(s => s.id === source).note, role !== "all" && map.ROLES.find(r => r.id === role).note].filter(Boolean)
    : []
  const hasTrace = Boolean(map.TRACE)
  const panelTab = hasTrace ? tab : "detail"

  return (
    // Arrow keys move between stages and Escape steps back out, wherever the focus is inside the map.
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions
    <div className="pl" ref={app} onKeyDown={onKeyDown} data-map={map.id}>
      <nav className="pl-mapbar" aria-label={t(lang, "pipeline.maps")}>
        <span className="pl-mapbar__label">{t(lang, "pipeline.mapsBar")}</span>
        <ol>
          {MAPS.filter(m => !m.parent).map((m, i) => (
            <li key={m.id}>
              <button
                type="button"
                className={m.id === map.id || m.id === meta(map.id).parent ? "is-active" : undefined}
                aria-current={m.id === map.id ? "page" : undefined}
                disabled={!m.ready}
                onClick={() => travel(m.id)}
              >
                <span className="pl-stops__n">{i + 1}</span>
                {pick(m.title, lang)}
                {!m.ready && <em>{t(lang, "pipeline.mapSoon")}</em>}
              </button>
              {m.id === meta(map.id).parent && (
                <span className="pl-mapbar__inner" aria-current="page">› {pick(meta(map.id).title, lang)}</span>
              )}
            </li>
          ))}
        </ol>
        <button type="button" className="pl-stops__full" onClick={fullscreen}>{t(lang, "pipeline.fullscreen")}</button>
      </nav>

      <nav className="pl-stops" aria-label={t(lang, "pipeline.stages")}>
        <button type="button" className="pl-stops__arrow" onClick={() => moveStop(-1)} disabled={stop === map.STOPS[0]} aria-label={t(lang, "pipeline.trace.prev")}>←</button>
        <ol>
          {map.STOPS.map((id, i) => (
            <li key={id}>
              <button type="button" className={id === stop ? "is-active" : undefined} aria-current={id === stop ? "step" : undefined} onClick={() => goStop(id)}>
                {i > 0 && i < map.STOPS.length - 1 && <span className="pl-stops__n">{i}</span>}
                {stageTitle(map, id, lang)}
              </button>
            </li>
          ))}
        </ol>
        <button type="button" className="pl-stops__arrow" onClick={() => moveStop(1)} disabled={stop === map.STOPS[map.STOPS.length - 1]} aria-label={t(lang, "pipeline.trace.next")}>→</button>
      </nav>

      {map.SOURCES && (
        <div className="pl-controls">
          <Chips label={t(lang, "pipeline.follow")} lang={lang} value={source} onChange={id => { setSource(id); setStep(null) }}
            items={[{ id: "all", title: t(lang, "pipeline.allSources") }, ...map.SOURCES]} />
          <Chips label={t(lang, "pipeline.viewAs")} lang={lang} value={role} onChange={setRole} items={map.ROLES} />
          {notes.length > 0 && <p className="pl-controls__note">{notes.map(n => <span key={n.en}>{pick(n, lang)}</span>)}</p>}
        </div>
      )}

      <div className="pl-body">
        <div className="pl-map-wrap">
          <svg
            className={`pl-map${fly ? " is-travelling" : ""}`}
            viewBox={box.map(v => Math.round(v * 10) / 10).join(" ")}
            preserveAspectRatio="xMidYMid meet"
            role="group"
            aria-label={t(lang, `pipeline.mapLabel.${map.id}`)}
          >
            <defs>
              <marker id="pl-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M0 0 L10 5 L0 10 z" className="pl-arrow" />
              </marker>
            </defs>

            {map.STAGES.filter(s => !map.alias[s.id]).map(s => (
              <g key={s.id} className={`pl-stage${s.id === zoomStage ? " is-current" : ""}`}>
                <text className="pl-stage__title" x={s.x} y={s.y ?? 22}>{pick(s.title, lang)}</text>
                <text className="pl-stage__sub" x={s.x} y={(s.y ?? 22) + 18}>{pick(s.sub, lang)}</text>
              </g>
            ))}
            {map.zone && <rect className="pl-zone" x={map.zone.x} y={map.zone.y} width={map.zone.w} height={map.zone.h} rx="10" />}
            <line className="pl-divider" x1="16" x2={map.VIEW.w - 16} y1={map.divider} y2={map.divider} />
            <text className="pl-stage__sub" x="16" y={map.divider + 16}>{t(lang, `pipeline.cross.${map.id}`)}</text>

            <g className="pl-edges">
              {map.EDGES.map(e => {
                const k = key(e)
                const cls = ["pl-edge", e.kind ? `pl-edge--${e.kind}` : ""]
                if (lit) cls.push(lit.edges.has(k) ? "is-lit" : "is-dim")
                if (k === traceEdge) cls.push("is-traced")
                return <path key={k} d={map.edgePath(e)} className={cls.join(" ")} markerEnd="url(#pl-arrow)" />
              })}
            </g>

            {map.NODES.map(n => (
              <Node key={n.id} node={n} map={map} lang={lang} state={stateOf(n)} onEnter={setHover} onLeave={() => setHover(null)} onPick={pickNode} onTravel={travel} />
            ))}
          </svg>
          <div className="pl-story" aria-live="polite">
            <button type="button" className="pl-story__arrow" onClick={() => moveStop(-1)} disabled={stop === map.STOPS[0]} aria-label={t(lang, "pipeline.trace.prev")}>◀</button>
            <p>
              <span className="pl-story__n">{map.STOPS.indexOf(stop) + 1}/{map.STOPS.length}</span>
              <strong>{stop === "overview" ? mapTitle(map.id, lang) : stageTitle(map, stop, lang)}</strong>
              {" "}
              {stop === "overview" ? t(lang, `pipeline.mapLabel.${map.id}`) : pick(map.STAGE_INTROS[stop], lang)}
            </p>
            <button type="button" className="pl-story__arrow pl-story__arrow--next" onClick={() => moveStop(1)} disabled={stop === map.STOPS[map.STOPS.length - 1]} aria-label={t(lang, "pipeline.trace.next")}>▶</button>
          </div>
          <ul className="pl-legend">
            <li><span className="pl-legend__line" /> {t(lang, "pipeline.legend.flow")}</li>
            <li><span className="pl-legend__line pl-legend__line--lake" /> {t(lang, `pipeline.legend.lake.${map.id}`)}</li>
            <li><span className="pl-legend__line pl-legend__line--route" /> {t(lang, `pipeline.legend.route.${map.id}`)}</li>
            <li><span className="pl-legend__dot" /> {t(lang, "pipeline.legend.blog")}</li>
            <li><span className="pl-legend__door">↗</span> {t(lang, "pipeline.legend.door")}</li>
            <li><span className="pl-legend__badge pl-legend__badge--oss" /> {t(lang, "pipeline.kind.oss")}</li>
            <li><span className="pl-legend__badge pl-legend__badge--vendor" /> {t(lang, "pipeline.kind.vendor")}</li>
            {map.ROLES && <li><span className="pl-legend__lock">⊘</span> {t(lang, "pipeline.legend.locked")}</li>}
          </ul>
        </div>

        <aside className="pl-side">
          <div className="pl-tabs" role="tablist" aria-label={t(lang, "pipeline.panel")}>
            <button type="button" role="tab" aria-selected={panelTab === "detail"} className={panelTab === "detail" ? "is-active" : undefined} onClick={() => setTab("detail")}>
              {t(lang, "pipeline.tab.detail")}
            </button>
            {hasTrace && (
              <button type="button" role="tab" aria-selected={panelTab === "trace"} className={panelTab === "trace" ? "is-active" : undefined} onClick={() => setTab("trace")}>
                {t(lang, "pipeline.trace.title")}
              </button>
            )}
          </div>
          <div className="pl-side__body" role="tabpanel">
            {panelTab === "trace" ? (
              <Trace map={map} lang={lang} step={step} setStep={i => { setStep(i); setPinned(null) }} />
            ) : focus ? (
              <Detail map={map} node={map.nodeById(focus)} lang={lang} posts={posts} pinned={!!pinned} onBack={() => pickNode(pinned)} onTravel={travel} />
            ) : (
              <StagePanel map={map} stop={stop} lang={lang} onPick={pickNode} onTravel={travel} />
            )}
          </div>
        </aside>
      </div>
    </div>
  )
}

export default LogPipelineMap
