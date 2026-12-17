// The small YAML subset used in content frontmatter, shared by the content
// check and the tests.

function unquote(v) {
  v = v.trim()
  if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
    return v.slice(1, -1)
  }
  return v
}

// Small YAML subset: `key: value`, `key: "value"` and `key: [a, b]`.
// Nested keys (indented lines) are kept as raw text under their parent.
export function parseFrontmatter(src) {
  const m = src.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/)
  if (!m) return null
  const data = {}
  let last = null
  for (const line of m[1].split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith("#")) continue
    if (/^\s/.test(line) && last) {
      data[last] += "\n" + line
      continue
    }
    const kv = line.match(/^([A-Za-z_][\w-]*):\s*(.*)$/)
    if (!kv) return { __invalid: line }
    const [, key, raw] = kv
    last = key
    if (raw.startsWith("[")) {
      data[key] = raw.endsWith("]")
        ? raw.slice(1, -1).split(",").map(unquote).filter(Boolean)
        : { __invalid: raw }
    } else {
      data[key] = unquote(raw)
    }
  }
  return { data, body: src.slice(m[0].length) }
}
