import React, { useEffect, useMemo, useRef, useState } from "react"

import {
  DEFAULT_ROLE, DEFAULT_SOURCES, ECOSYSTEMS, ENTRIES, ROLES, SOURCES, TACTICS,
  coverage, duration, firstTrace, hashFor, isSeen, liveMinutes, nextBest, parseHash, shortName, sourceTitle, stamp, startOf, techniqueUrl,
} from "../data/atlas"
import { pick } from "../data/maps"
import { t } from "../i18n"
import "../styles/atlas.css"

const ext = { rel: "noopener noreferrer", target: "_blank" }
const host = url => new URL(url).hostname.replace(/^www\./, "")

export const Technique = ({ id }) => (id ? <a className="at-tech" href={techniqueUrl(id)} {...ext}>{id}</a> : null)

export const Sources = ({ urls, lang }) => (
  <p className="at-sources">
    <strong>{t(lang, "atlas.sources")}</strong>{" "}
    {urls.map((url, i) => <React.Fragment key={url}>{i > 0 && ", "}<a href={url} {...ext}>{host(url)}</a></React.Fragment>)}
  </p>
)

// Where a step would show up, and whether the reader's logs would have it.
const Signal = ({ step, sources, role, lang }) => {
  const { signal } = step
  if (!signal) return <div className="at-signal is-none"><p>{t(lang, "atlas.signal.none")}</p></div>
  const seen = isSeen(step, sources, role)
  const verdict = seen ? "yours" : signal.seenBy !== role ? `other.${signal.seenBy}` : "missing"
  return (
    <div className={`at-signal${seen ? " is-seen" : ""}`}>
      <p className="at-signal__source"><strong>{pick(sourceTitle(signal.source), lang)}</strong> <span>{t(lang, `atlas.signal.${verdict}`)}</span></p>
      <p>{pick(signal.what, lang)}</p>
    </div>
  )
}

const Walk = ({ incident, step, onStep, sources, role, lang, innerRef }) => {
  const live = liveMinutes(incident.timeline)
  const last = incident.steps.length - 1
  return (
    <section className="at-walk" aria-labelledby="at-walk-title" ref={innerRef}>
      <p className="at-kicker">
        {stamp(startOf(incident), lang)} · {incident.ecosystems.map(e => pick(ECOSYSTEMS[e] || e, lang)).join(" · ")}
      </p>
      <h2 id="at-walk-title">{pick(incident.name, lang)}</h2>
      <p className="at-walk__summary">{pick(incident.summary, lang)}</p>
      <dl className="at-facts">
        <div><dt>{t(lang, "atlas.entry")}</dt><dd>{pick(ENTRIES[incident.entry], lang)}</dd></div>
        {live !== null && <div><dt>{t(lang, "atlas.live")}</dt><dd>{duration(live, lang)}</dd></div>}
        {incident.timeline.detected && <div><dt>{t(lang, "atlas.detected")}</dt><dd>{stamp(incident.timeline.detected, lang)}</dd></div>}
      </dl>
      <ol className="at-steps">
        {incident.steps.map((s, i) => (
          <li key={i} className={`at-step${i === step ? " is-current" : ""}${isSeen(s, sources, role) ? " is-seen" : ""}`}>
            <button type="button" className="at-step__button" aria-expanded={i === step} onClick={() => onStep(i)}>
              <span className="at-step__n" aria-hidden="true">{i + 1}</span>
              <span className="at-step__text"><span className="at-kicker">{pick(TACTICS[s.tactic], lang)}</span>{pick(s.what, lang)}</span>
            </button>
            {i === step && (
              <div className="at-step__more">
                <Signal step={s} sources={sources} role={role} lang={lang} />
                {s.technique && <p className="at-step__tech">MITRE ATT&amp;CK <Technique id={s.technique} /></p>}
              </div>
            )}
          </li>
        ))}
      </ol>
      <div className="at-walk__nav">
        <button type="button" className="button" disabled={step === 0} onClick={() => onStep(step - 1)}>{t(lang, "atlas.prev")}</button>
        <button type="button" className="button button--primary" disabled={step === last} onClick={() => onStep(step + 1)}>{t(lang, "atlas.next")}</button>
        <span aria-live="polite">{t(lang, "atlas.position", step + 1, last + 1)}</span>
      </div>
      <p className="at-walk__impact"><strong>{t(lang, "atlas.impact")}</strong> {pick(incident.impact, lang)}</p>
      <Sources urls={incident.sources} lang={lang} />
    </section>
  )
}

// The interactive part of the atlas: say which logs you keep, see which attacks they would
// show and from which step, and walk any of them step by step.
const AttackAtlas = ({ incidents, lang }) => {
  const [sources, setSources] = useState(DEFAULT_SOURCES)
  const [role, setRole] = useState(DEFAULT_ROLE)
  const [eco, setEco] = useState("")
  const [at, setAt] = useState({ id: incidents[0].id, step: 0 })
  const walk = useRef(null)

  useEffect(() => {
    const apply = () => {
      const target = parseHash(window.location.hash, incidents)
      if (target) setAt(target)
    }
    apply()
    window.addEventListener("hashchange", apply)
    return () => window.removeEventListener("hashchange", apply)
  }, [incidents])

  const go = (id, step) => {
    setAt({ id, step })
    // replaceState, so walking the steps does not fill the browser's history.
    window.history.replaceState(window.history.state, "", hashFor(id, step))
  }
  const open = id => {
    go(id, 0)
    // On a phone the walk is under the list: take the reader there.
    const top = walk.current?.getBoundingClientRect().top
    if (top > window.innerHeight * 0.6) walk.current.scrollIntoView({ block: "start" })
  }
  const toggle = id => setSources(list => (list.includes(id) ? list.filter(s => s !== id) : [...list, id]))

  const ecosystems = useMemo(() => Object.keys(ECOSYSTEMS).filter(e => incidents.some(i => i.ecosystems.includes(e))), [incidents])
  const shown = eco ? incidents.filter(i => i.ecosystems.includes(eco)) : incidents
  const seen = coverage(shown, sources, role)
  const best = nextBest(shown, sources, role)
  const incident = incidents.find(i => i.id === at.id)

  return (
    <div className="at">
      <section className="at-picker" aria-labelledby="at-picker-title">
        <h2 id="at-picker-title">{t(lang, "atlas.picker")}</h2>
        <div className="at-roles" role="group" aria-label={t(lang, "atlas.role")}>
          {ROLES.map(r => (
            <button key={r.id} type="button" aria-pressed={role === r.id} onClick={() => setRole(r.id)}>{pick(r.title, lang)}</button>
          ))}
        </div>
        <div className="at-logs">
          {SOURCES.map(s => (
            <div key={s.id} className="at-log">
              <input id={`at-log-${s.id}`} type="checkbox" aria-describedby={`at-note-${s.id}`} checked={sources.includes(s.id)} onChange={() => toggle(s.id)} />
              <label htmlFor={`at-log-${s.id}`}>{pick(s.title, lang)}</label>
              <small id={`at-note-${s.id}`}>{pick(s.note, lang)}</small>
            </div>
          ))}
        </div>
        <div className="at-result" aria-live="polite">
          <p className="at-result__count">{t(lang, "atlas.result", seen, shown.length)}</p>
          <p>
            {best ? <>{t(lang, "atlas.best", best.gain)} <button type="button" className="at-add" onClick={() => toggle(best.id)}>{t(lang, "atlas.add", pick(sourceTitle(best.id), lang))}</button></> : t(lang, "atlas.bestNone")}
          </p>
        </div>
      </section>

      <div className="at-body">
        <section className="at-list" aria-labelledby="at-list-title">
          <div className="at-list__head">
            <h2 id="at-list-title">{t(lang, "atlas.list")}</h2>
            <select aria-label={t(lang, "atlas.ecosystem")} value={eco} onChange={e => setEco(e.target.value)}>
              <option value="">{t(lang, "atlas.ecosystem.all")}</option>
              {ecosystems.map(e => <option key={e} value={e}>{pick(ECOSYSTEMS[e], lang)}</option>)}
            </select>
          </div>
          <p className="at-legend"><i className="at-dot is-seen" /> {t(lang, "atlas.legend.seen")} <i className="at-dot" /> {t(lang, "atlas.legend.unseen")}</p>
          <ul>
            {shown.map(i => {
              const first = firstTrace(i, sources, role)
              return (
                <li key={i.id}>
                  <button type="button" data-attack={i.id} className="at-row" aria-current={i.id === at.id ? "true" : undefined} onClick={() => open(i.id)}>
                    <span className="at-row__name">{shortName(pick(i.name, lang))}</span>
                    <span className="at-row__date">{stamp(startOf(i).slice(0, 7), lang)}</span>
                    <span className="at-row__dots" aria-hidden="true">{i.steps.map((s, n) => <i key={n} className={`at-dot${isSeen(s, sources, role) ? " is-seen" : ""}`} />)}</span>
                    <span className="at-row__first">{first < 0 ? t(lang, "atlas.row.none") : t(lang, "atlas.row.first", first + 1)}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        </section>
        <Walk key={at.id} innerRef={walk} incident={incident} step={at.step} onStep={n => go(at.id, n)} sources={sources} role={role} lang={lang} />
      </div>
    </div>
  )
}

export default AttackAtlas
