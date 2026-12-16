import React from "react"
import { MDXComponentsProvider } from "./src/components/MDXComponents"

// Wraps every page in a component
export const wrapPageElement = ({ element }) => {
  return <MDXComponentsProvider>{element}</MDXComponentsProvider>
}

// Apply the saved (or system) colour theme before first paint to avoid a flash.
const themeScript = `(function(){try{var t=localStorage.getItem('theme');if(!t){t=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}document.documentElement.dataset.theme=t}catch(e){}})();`

export const onRenderBody = ({ setHtmlAttributes, setPreBodyComponents }) => {
  setHtmlAttributes({ lang: "en" })
  setPreBodyComponents([
    <script key="theme" dangerouslySetInnerHTML={{ __html: themeScript }} />,
  ])
}
