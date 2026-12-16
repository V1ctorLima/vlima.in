import React from "react"
import { PanelIcon } from "./Icons"

const TYPES = ["info", "warning", "danger", "success", "note"]

const Panel = ({ children, type = "info", title }) => {
  const kind = TYPES.includes(type) ? type : "info"
  return (
    <aside className={`panel panel--${kind}`}>
      <div className="panel__head">
        <span className="panel__icon"><PanelIcon type={kind} /></span>
        {title && <p className="panel__title">{title}</p>}
      </div>
      <div className="panel__body">{children}</div>
    </aside>
  )
}

export default Panel
