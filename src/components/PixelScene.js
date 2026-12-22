import React from "react"
import { GRID, SCENES } from "../data/pixel-scenes"

// An 8-bit scene drawn as SVG rectangles. Colours follow the theme, and the animations stop for
// people who ask for less motion (see .pixel-scene in fieldnotes.css).
const PixelScene = ({ name }) => (
  <svg className="pixel-scene" viewBox={`0 0 ${GRID.w} ${GRID.h}`} shapeRendering="crispEdges" aria-hidden="true">
    {SCENES[name].map((layer, i) => (
      <g key={i} className={layer.anim ? `px-${layer.anim}` : undefined}>
        {layer.runs.map(([x, y, w, h, c], j) => (
          <rect key={j} x={x} y={y} width={w} height={h} fill={`var(--px-${c})`} />
        ))}
      </g>
    ))}
  </svg>
)

export default PixelScene
