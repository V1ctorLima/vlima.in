import React, { useMemo, useState } from "react"
import {
  EDGES, NODES, ROLES, SOURCES, STAGES, TRACE, VIEW, edgePath, neighbours, nodeById, pathOf, pick,
} from "../data/log-pipeline"
import { t } from "../i18n"
import "../styles/pipeline.css"

const key = e => `${e.from}>${e.to}`

// One box on the map. Keyboard and pointer both work: focus or hover shows
// it in the detail panel, Enter, Space or a click pins it there.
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
      className={`pl-node pl-node--${node.stage}${state ? ` ${state}` : ""}`}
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
      {state.includes("is-locked") && (
        <text className="pl-node__lock" x={node.x + node.w - 12} y={node.y + 20} textAnchor="end" aria-hidden="true">⊘</text>
      )}
    </g>
  )
}

const Detail = ({ node, lang, pinned, onUnpin }) => {
  if (!node) {
    return (
      <div className="pl-detail pl-detail--intro" aria-live="polite">
        <p className="pl-detail__stage">{t(lang, "pipeline.intro.eyebrow")}</p>
        <h2 className="pl-detail__title">{t(lang, "pipeline.intro.title")}</h2>
        <p>{t(lang, "pipeline.intro.body")}</p>
      </div>
    )
  }
  const stage = STAGES.find(s => s.id === node.stage)
  return (
    <div className="pl-detail" aria-live="polite">
      <p className="pl-detail__stage">
        {node.stage === "cross" ? t(lang, "pipeline.cross") : node.stage === "access" ? t(lang, "pipeline.access") : pick(stage.title, lang)}
        {pinned && (
          <button type="button" className="pl-detail__unpin" onClick={onUnpin}>{t(lang, "pipeline.unpin")}</button>
        )}
      </p>
      <h2 className="pl-detail__title">{pick(node.title, lang)}</h2>
      <p className="pl-detail__summary">{pick(node.summary, lang)}</p>
      <p className="pl-detail__tech"><span>{t(lang, "pipeline.tech")}</span> {pick(node.tech, lang)}</p>
      <h3>{t(lang, "pipeline.practices")}</h3>
      <ul>
        {pick(node.practices, lang).map(p => <li key={p}>{p}</li>)}
      </ul>
      <p className="pl-detail__pitfall"><strong>{t(lang, "pipeline.pitfall")}</strong> {pick(node.pitfall, lang)}</p>
    </div>
  )
}

const Trace = ({ lang, step, setStep }) => {
  const current = step == null ? null : TRACE[step]
  return (
    <section className="pl-trace" aria-labelledby="pl-trace-title">
      <h2 id="pl-trace-title" className="pl-trace__title">{t(lang, "pipeline.trace.title")}</h2>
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
          <p className="pl-trace__where">
            {t(lang, "pipeline.trace.step", step + 1, TRACE.length)} · {pick(nodeById(current.node).title, lang)}
          </p>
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

// The trace's controls, above the map, so the map stays in view while stepping.
const TraceBar = ({ lang, step, setStep }) => (
  <div className="pl-chips pl-tracebar" role="group" aria-label={t(lang, "pipeline.trace.title")}>
    <span className="pl-chips__label">{t(lang, "pipeline.trace.title")}</span>
    {step == null ? (
      <button type="button" onClick={() => setStep(0)}>{t(lang, "pipeline.trace.start")}</button>
    ) : (
      <>
        <button type="button" onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0} aria-label={t(lang, "pipeline.trace.prev")}>←</button>
        <span className="pl-tracebar__now">{t(lang, "pipeline.trace.step", step + 1, TRACE.length)} · {pick(TRACE[step].title, lang)}</span>
        <button type="button" onClick={() => setStep(Math.min(TRACE.length - 1, step + 1))} disabled={step === TRACE.length - 1} aria-label={t(lang, "pipeline.trace.next")}>→</button>
        <button type="button" onClick={() => setStep(null)}>{t(lang, "pipeline.trace.stop")}</button>
      </>
    )}
  </div>
)

const LogPipelineMap = ({ lang = "en" }) => {
  const [hover, setHover] = useState(null)
  const [pinned, setPinned] = useState(null)
  const [source, setSource] = useState("all")
  const [role, setRole] = useState("all")
  const [step, setStep] = useState(null)

  const focus = hover || pinned
  const traceNode = step == null ? null : TRACE[step].node
  const traceEdge = step > 0 ? `${TRACE[step - 1].node}>${traceNode}` : null

  // What lights up: the trace step, else the focused box and its neighbours,
  // else the chosen source's path. Nothing chosen: everything is normal.
  const lit = useMemo(() => {
    if (traceNode && !hover) return { nodes: new Set([traceNode]), edges: new Set(traceEdge ? [traceEdge] : []) }
    if (focus) return neighbours(focus)
    if (source !== "all") return pathOf(source)
    return null
  }, [focus, hover, source, traceNode, traceEdge])

  const readable = ROLES.find(r => r.id === role)?.reads
  const sourceNote = SOURCES.find(s => s.id === source)?.note
  const roleNote = ROLES.find(r => r.id === role)?.note

  const stateOf = node => {
    const s = []
    if (lit) s.push(lit.nodes.has(node.id) ? "is-lit" : "is-dim")
    if (node.id === pinned) s.push("is-pinned")
    if (node.id === traceNode) s.push("is-traced")
    if (readable && node.stage === "store" && !readable.includes(node.id)) s.push("is-locked")
    return s.join(" ")
  }
  const pickNode = id => {
    setPinned(p => (p === id ? null : id))
    setStep(null)
  }
  const stageX = id => STAGES.find(s => s.id === id)

  return (
    <div className="pl">
      <div className="pl-controls">
        <Chips label={t(lang, "pipeline.follow")} lang={lang} value={source} onChange={id => { setSource(id); setStep(null) }}
          items={[{ id: "all", title: t(lang, "pipeline.allSources") }, ...SOURCES]} />
        <Chips label={t(lang, "pipeline.viewAs")} lang={lang} value={role} onChange={setRole} items={ROLES} />
        <TraceBar lang={lang} step={step} setStep={i => { setStep(i); setPinned(null) }} />
        {(source !== "all" || role !== "all") && (
          <p className="pl-controls__note">
            {source !== "all" && <span>{pick(sourceNote, lang)}</span>}
            {role !== "all" && <span>{pick(roleNote, lang)}</span>}
          </p>
        )}
      </div>

      <div className="pl-map-scroll">
        <svg className="pl-map" viewBox={`0 0 ${VIEW.w} ${VIEW.h}`} role="group" aria-label={t(lang, "pipeline.mapLabel")}>
          <defs>
            <marker id="pl-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0 0 L10 5 L0 10 z" className="pl-arrow" />
            </marker>
          </defs>

          {STAGES.filter(s => s.id !== "access").map(s => (
            <g key={s.id} className="pl-stage">
              <text className="pl-stage__title" x={s.x} y="22">{pick(s.title, lang)}</text>
              <text className="pl-stage__sub" x={s.x} y="40">{pick(s.sub, lang)}</text>
            </g>
          ))}
          <rect className="pl-zone" x={stageX("etl").x - 10} y="66" width={stageX("etl").w + 20} height="428" rx="10" />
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
      </div>

      <ul className="pl-legend">
        <li><span className="pl-legend__line" /> {t(lang, "pipeline.legend.flow")}</li>
        <li><span className="pl-legend__line pl-legend__line--lake" /> {t(lang, "pipeline.legend.lake")}</li>
        <li><span className="pl-legend__line pl-legend__line--route" /> {t(lang, "pipeline.legend.route")}</li>
        <li><span className="pl-legend__lock">⊘</span> {t(lang, "pipeline.legend.locked")}</li>
      </ul>

      <div className="pl-panels">
        <Detail node={focus ? nodeById(focus) : null} lang={lang} pinned={!!pinned && !hover} onUnpin={() => setPinned(null)} />
        <Trace lang={lang} step={step} setStep={i => { setStep(i); setPinned(null) }} />
      </div>
    </div>
  )
}

export default LogPipelineMap
