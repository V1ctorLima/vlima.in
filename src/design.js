// Which visual direction the site is built with. Set GATSBY_DESIGN at build
// time to preview another one: editorial (default) | fieldnotes | lab
const DESIGNS = ["editorial", "fieldnotes", "lab"]
const requested = process.env.GATSBY_DESIGN
export const DESIGN = DESIGNS.includes(requested) ? requested : "editorial"
export default DESIGN
