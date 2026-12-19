import React, { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { Link } from "gatsby"
import {
  EDGES, MAPS, NODES, REFS, ROLES, SOURCES, STAGES, STAGE_INTROS, STOPS, TRACE, VIEW, blogLinks, edgePath, neighbours, nodeById, pathOf, pick, stageOf, zoomBox,
} from "../data/log-pipeline"
import { localePath, t } from "../i18n"
import "../styles/pipeline.css"

const key = e => `${e.from}>${e.to}`
const stageTitle = (id, lang) =>
  id === "overview" ? t(lang, "pipeline.overview") : id === "cross" ? t(lang, "pipeline.cross") : pick(STAGES.find(s => s.id === id).title, lang)

// Animates the SVG viewBox towards a target box: the zoom in and out.
function useViewBox(target) {
  const [box, setBox] = useState(target)
  const from = useRef(target)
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
  return box
}

// One box on the map. Focus or hover shows it in the panel; Enter, Space or a click selects it.
const Node = ({ node, lang, state, onEnter, onLeave, onPick }) => {
  const vertical = node.id === "rbac"
  const title = pick(node.title, lang)
  const tech = pick(node.tech, lang)
  const onKeyDown = e => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault()
      onPick(node.id)
    }
  }
  return (
    <g
      className={`pl-node pl-node--${node.stage}${node.next ? " pl-node--next" : ""}${state ? ` ${state}` : ""}`}
      data-node={node.id}
      tabIndex={0}
      role="button"
      aria-label={`${title}: ${pick(node.summary, lang)}`}
      aria-pressed={state.includes("is-pinned")}
      onMouseEnter={() => onEnter(node.id)}
      onMouseLeave={onLeave}
      onFocus={() => onEnter(node.id)}
      onBlur={onLeave}
      onClick={() => onPick(node.id)}
      onKeyDown={onKeyDown}
    >
      <rect x={node.x} y={node.y} width={node.w} height={node.h} rx="6" />
      {vertical ? (
        <text className="pl-node__title" transform={`translate(${node.x + node.w / 2 + 5} ${node.y + node.h / 2}) rotate(-90)`} textAnchor="middle">
          {title}
        </text>
      ) : (
        <>
          <text className="pl-node__title" x={node.x + 12} y={node.y + (node.h < 56 ? 21 : node.h / 2 - 2)}>{title}</text>
          <text className="pl-node__tech" x={node.x + 12} y={node.y + (node.h < 56 ? 39 : node.h / 2 + 16)}>{tech}</text>
        </>
      )}
      {node.posts.length > 0 && !vertical && <circle className="pl-node__dot" cx={node.x + node.w - 10} cy={node.y + 10} r="4" />}
      {state.includes("is-locked") && (
        <text className="pl-node__lock" x={node.x + node.w - 12} y={node.y + node.h - 8} textAnchor="end" aria-hidden="true">⊘</text>
      )}
    </g>
  )
}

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
            {node.refs.map(r => <li key={r}><a href={REFS[r].url} rel="noopener noreferrer" target="_blank">{REFS[r].title}</a></li>)}
          </ul>
        </>
      )}
    </div>
  )
}

const Detail = ({ node, lang, posts, pinned, onBack }) => (
  <div className="pl-detail" aria-live="polite">
    <p className="pl-detail__stage">
      {stageTitle(stageOf(node), lang)}
      {pinned && <button type="button" className="pl-detail__back" onClick={onBack}>{t(lang, "pipeline.back")}</button>}
    </p>
    <h2 className="pl-detail__title">{pick(node.title, lang)}</h2>
    <p className="pl-detail__summary">{pick(node.summary, lang)}</p>
    <p className="pl-detail__tech"><span>{t(lang, "pipeline.tech")}</span> {pick(node.tech, lang)}</p>
    <h3>{t(lang, "pipeline.practices")}</h3>
    <ul>
      {pick(node.practices, lang).map(p => <li key={p}>{p}</li>)}
    </ul>
    <p className="pl-detail__pitfall"><strong>{t(lang, "pipeline.pitfall")}</strong> {pick(node.pitfall, lang)}</p>
    <BlogLinks node={node} lang={lang} posts={posts} />
  </div>
)

// The panel when no box is selected: the whole process, or the stage you zoomed into.
const StagePanel = ({ stop, lang, onPick }) => {
  if (stop === "overview") {
    return (
      <div className="pl-detail" aria-live="polite">
        <p className="pl-detail__stage">{t(lang, "pipeline.intro.eyebrow")}</p>
        <h2 className="pl-detail__title">{t(lang, "pipeline.intro.title")}</h2>
        <p>{t(lang, "pipeline.intro.body")}</p>
        <h3>{t(lang, "pipeline.maps")}</h3>
        <ol className="pl-maps">
          {MAPS.map(m => (
            <li key={m.id} className={m.current ? "is-current" : undefined}>
              <span>{pick(m.title, lang)}</span>
              <em>{t(lang, m.current ? "pipeline.mapHere" : "pipeline.mapSoon")}</em>
            </li>
          ))}
        </ol>
      </div>
    )
  }
  const nodes = NODES.filter(n => stageOf(n) === stop)
  return (
    <div className="pl-detail" aria-live="polite">
      <p className="pl-detail__stage">{t(lang, "pipeline.stage", STOPS.indexOf(stop), STOPS.length - 1)}</p>
      <h2 className="pl-detail__title">{stageTitle(stop, lang)}</h2>
      <p className="pl-detail__summary">{pick(STAGE_INTROS[stop], lang)}</p>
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

const Trace = ({ lang, step, setStep }) => {
  const current = step == null ? null : TRACE[step]
  return (
    <section className="pl-trace" aria-labelledby="pl-trace-title">
      <h2 id="pl-trace-title" className="pl-detail__title">{t(lang, "pipeline.trace.title")}</h2>
      <p className="pl-trace__lede">{t(lang, "pipeline.trace.lede")}</p>
      <ol className="pl-trace__steps">
        {TRACE.map((s, i) => (
          <li key={s.node}>
            <button type="button" className={i === step ? "is-active" : undefined} aria-current={i === step ? "step" : undefined} onClick={() => setStep(i)}>
              <span className="pl-trace__n">{i + 1}</span> {pick(s.title, lang)}
            </button>
          </li>
        ))}
      </ol>
      {current ? (
        <div className="pl-trace__panel" aria-live="polite">
          <p className="pl-detail__stage">{t(lang, "pipeline.trace.step", step + 1, TRACE.length)} · {pick(nodeById(current.node).title, lang)}</p>
          <p>{pick(current.note, lang)}</p>
          <pre className="pl-trace__sample"><code>{current.sample}</code></pre>
          <div className="pl-trace__nav">
            <button type="button" onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0}>{t(lang, "pipeline.trace.prev")}</button>
            <button type="button" onClick={() => setStep(null)}>{t(lang, "pipeline.trace.stop")}</button>
            <button type="button" onClick={() => setStep(Math.min(TRACE.length - 1, step + 1))} disabled={step === TRACE.length - 1}>{t(lang, "pipeline.trace.next")}</button>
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

// The address keeps what you are looking at: #stage-etl for a stage, #etl-enrich for a box.
const readHash = () => {
  const h = decodeURIComponent(window.location.hash.slice(1))
  if (h.startsWith("stage-") && STOPS.includes(h.slice(6))) return { stop: h.slice(6), pinned: null }
  const n = nodeById(h)
  return n ? { stop: stageOf(n), pinned: n.id } : { stop: "overview", pinned: null }
}
const writeHash = h => window.history.replaceState(null, "", h ? `#${h}` : window.location.pathname)

const LogPipelineMap = ({ lang = "en", posts = [] }) => {
  const app = useRef(null)
  const [hover, setHover] = useState(null)
  const [pinned, setPinned] = useState(null)
  const [stop, setStop] = useState("overview")
  const [source, setSource] = useState("all")
  const [role, setRole] = useState("all")
  const [step, setStep] = useState(null)
  const [tab, setTab] = useState("detail")

  useEffect(() => {
    const apply = () => {
      const h = readHash()
      setStop(h.stop)
      setPinned(h.pinned)
    }
    apply()
    window.addEventListener("hashchange", apply)
    return () => window.removeEventListener("hashchange", apply)
  }, [])

  const goStop = useCallback(id => {
    setStop(id)
    setPinned(null)
    setStep(null)
    setTab("detail")
    writeHash(id === "overview" ? "" : `stage-${id}`)
  }, [])
  const pickNode = useCallback(id => {
    setStep(null)
    setTab("detail")
    if (pinned === id) {
      setPinned(null)
      writeHash(stop === "overview" ? "" : `stage-${stop}`)
      return
    }
    setPinned(id)
    setStop(stageOf(nodeById(id)))
    writeHash(id)
  }, [pinned, stop])
  const moveStop = d => goStop(STOPS[Math.min(STOPS.length - 1, Math.max(0, STOPS.indexOf(stop) + d))])

  const onKeyDown = e => {
    if (e.key === "ArrowRight") { e.preventDefault(); moveStop(1) }
    if (e.key === "ArrowLeft") { e.preventDefault(); moveStop(-1) }
    if (e.key === "Escape") {
      if (pinned) pickNode(pinned)
      else goStop("overview")
    }
  }
  const fullscreen = () => {
    const done = document.fullscreenElement ? document.exitFullscreen?.() : app.current?.requestFullscreen?.()
    done?.catch?.(() => {})
  }

  const traceNode = step == null ? null : TRACE[step].node
  const traceEdge = step > 0 ? `${TRACE[step - 1].node}>${traceNode}` : null
  const focus = hover || pinned
  const zoomStage = traceNode ? stageOf(nodeById(traceNode)) : stop
  const target = useMemo(() => zoomBox(zoomStage), [zoomStage])
  const box = useViewBox(target)

  // What lights up: the trace step, else the focused box and its neighbours, else the chosen source's path.
  const lit = useMemo(() => {
    if (traceNode && !hover) return { nodes: new Set([traceNode]), edges: new Set(traceEdge ? [traceEdge] : []) }
    if (focus) return neighbours(focus)
    if (source !== "all") return pathOf(source)
    return null
  }, [focus, hover, source, traceNode, traceEdge])

  const readable = ROLES.find(r => r.id === role)?.reads
  const stateOf = node => {
    const s = []
    if (lit) s.push(lit.nodes.has(node.id) ? "is-lit" : "is-dim")
    else if (zoomStage !== "overview" && stageOf(node) !== zoomStage) s.push("is-aside")
    if (node.id === pinned) s.push("is-pinned")
    if (node.id === traceNode) s.push("is-traced")
    if (readable && node.stage === "store" && !readable.includes(node.id)) s.push("is-locked")
    return s.join(" ")
  }
  const notes = [source !== "all" && SOURCES.find(s => s.id === source).note, role !== "all" && ROLES.find(r => r.id === role).note].filter(Boolean)
  const etl = STAGES.find(s => s.id === "etl")

  return (
    // Arrow keys move between stages and Escape steps back out, wherever the focus is inside the map.
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions
    <div className="pl" ref={app} onKeyDown={onKeyDown}>
      <nav className="pl-stops" aria-label={t(lang, "pipeline.stages")}>
        <button type="button" className="pl-stops__arrow" onClick={() => moveStop(-1)} disabled={stop === STOPS[0]} aria-label={t(lang, "pipeline.trace.prev")}>←</button>
        <ol>
          {STOPS.map((id, i) => (
            <li key={id}>
              <button type="button" className={id === stop ? "is-active" : undefined} aria-current={id === stop ? "step" : undefined} onClick={() => goStop(id)}>
                {i > 0 && i < STOPS.length - 1 && <span className="pl-stops__n">{i}</span>}
                {stageTitle(id, lang)}
              </button>
            </li>
          ))}
        </ol>
        <button type="button" className="pl-stops__arrow" onClick={() => moveStop(1)} disabled={stop === STOPS[STOPS.length - 1]} aria-label={t(lang, "pipeline.trace.next")}>→</button>
        <button type="button" className="pl-stops__full" onClick={fullscreen}>{t(lang, "pipeline.fullscreen")}</button>
      </nav>

      <div className="pl-controls">
        <Chips label={t(lang, "pipeline.follow")} lang={lang} value={source} onChange={id => { setSource(id); setStep(null) }}
          items={[{ id: "all", title: t(lang, "pipeline.allSources") }, ...SOURCES]} />
        <Chips label={t(lang, "pipeline.viewAs")} lang={lang} value={role} onChange={setRole} items={ROLES} />
        {notes.length > 0 && <p className="pl-controls__note">{notes.map(n => <span key={n.en}>{pick(n, lang)}</span>)}</p>}
      </div>

      <div className="pl-body">
        <div className="pl-map-wrap">
          <svg className="pl-map" viewBox={box.map(v => Math.round(v * 10) / 10).join(" ")} preserveAspectRatio="xMidYMid meet" role="group" aria-label={t(lang, "pipeline.mapLabel")}>
            <defs>
              <marker id="pl-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M0 0 L10 5 L0 10 z" className="pl-arrow" />
              </marker>
            </defs>

            {STAGES.filter(s => s.id !== "access").map(s => (
              <g key={s.id} className={`pl-stage${s.id === zoomStage ? " is-current" : ""}`}>
                <text className="pl-stage__title" x={s.x} y="22">{pick(s.title, lang)}</text>
                <text className="pl-stage__sub" x={s.x} y="40">{pick(s.sub, lang)}</text>
              </g>
            ))}
            <rect className="pl-zone" x={etl.x - 10} y="66" width={etl.w + 20} height="428" rx="10" />
            <line className="pl-divider" x1="16" x2={VIEW.w - 16} y1="526" y2="526" />
            <text className="pl-stage__sub" x="16" y="540">{t(lang, "pipeline.cross")}</text>

            <g className="pl-edges">
              {EDGES.map(e => {
                const k = key(e)
                const cls = ["pl-edge", e.kind ? `pl-edge--${e.kind}` : ""]
                if (lit) cls.push(lit.edges.has(k) ? "is-lit" : "is-dim")
                if (k === traceEdge) cls.push("is-traced")
                return <path key={k} d={edgePath(e)} className={cls.join(" ")} markerEnd="url(#pl-arrow)" />
              })}
            </g>

            {NODES.map(n => (
              <Node key={n.id} node={n} lang={lang} state={stateOf(n)} onEnter={setHover} onLeave={() => setHover(null)} onPick={pickNode} />
            ))}
          </svg>
          <ul className="pl-legend">
            <li><span className="pl-legend__line" /> {t(lang, "pipeline.legend.flow")}</li>
            <li><span className="pl-legend__line pl-legend__line--lake" /> {t(lang, "pipeline.legend.lake")}</li>
            <li><span className="pl-legend__line pl-legend__line--route" /> {t(lang, "pipeline.legend.route")}</li>
            <li><span className="pl-legend__dot" /> {t(lang, "pipeline.legend.blog")}</li>
            <li><span className="pl-legend__lock">⊘</span> {t(lang, "pipeline.legend.locked")}</li>
          </ul>
        </div>

        <aside className="pl-side">
          <div className="pl-tabs" role="tablist" aria-label={t(lang, "pipeline.panel")}>
            <button type="button" role="tab" aria-selected={tab === "detail"} className={tab === "detail" ? "is-active" : undefined} onClick={() => setTab("detail")}>
              {t(lang, "pipeline.tab.detail")}
            </button>
            <button type="button" role="tab" aria-selected={tab === "trace"} className={tab === "trace" ? "is-active" : undefined} onClick={() => setTab("trace")}>
              {t(lang, "pipeline.trace.title")}
            </button>
          </div>
          <div className="pl-side__body" role="tabpanel">
            {tab === "trace" ? (
              <Trace lang={lang} step={step} setStep={i => { setStep(i); setPinned(null) }} />
            ) : focus ? (
              <Detail node={nodeById(focus)} lang={lang} posts={posts} pinned={!!pinned} onBack={() => pickNode(pinned)} />
            ) : (
              <StagePanel stop={stop} lang={lang} onPick={pickNode} />
            )}
          </div>
        </aside>
      </div>
    </div>
  )
}

export default LogPipelineMap
