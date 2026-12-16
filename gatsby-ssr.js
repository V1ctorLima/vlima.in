import React from "react"
import { MDXComponentsProvider } from "./src/components/MDXComponents"
import DESIGN from "./src/design"

// Wraps every page in a component
export const wrapPageElement = ({ element }) => {
  return <MDXComponentsProvider>{element}</MDXComponentsProvider>
}

// Apply the saved (or system) colour theme before first paint to avoid a flash.
// The "lab" direction is dark-first; the others follow the system setting.
const themeScript = `(function(){try{var t=localStorage.getItem('theme');if(!t){t=${DESIGN === "lab" ? "'dark'" : "window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'"}}document.documentElement.dataset.theme=t}catch(e){}})();`

export const onRenderBody = ({ setHtmlAttributes, setPreBodyComponents }) => {
  setHtmlAttributes({ lang: "en", "data-design": DESIGN })
  setPreBodyComponents([
    <script key="theme" dangerouslySetInnerHTML={{ __html: themeScript }} />,
  ])
}
