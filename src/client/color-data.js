/**
 * color-data.js — runtime CSS parser for design-platform.css.
 *
 * Parses the <style> element injected by ui-theme at page load to extract
 * every --dsw-alias-* and --dsw-specific-* semantic token, its static-token
 * reference chain, and the resolved color value.
 *
 * Structure (token names, groups, ref chains) is parsed from the CSS source.
 * Color values are read from getComputedStyle — the single source of truth.
 * Static tokens are identical in both schemes, so getComputedStyle always
 * returns the correct value regardless of which scheme is active.
 *
 * Zero maintenance: DSH add, rename, or drop a token and the Color Tab
 * follows automatically. The only hardcoded piece is the 12 group-name
 * translations, which are stable.
 */

var GROUP_LABELS = {
  bg:           { zh: '背景',       en: 'Background' },
  border:       { zh: '边框',       en: 'Border' },
  brand:        { zh: '品牌',       en: 'Brand' },
  button:       { zh: '按钮',       en: 'Button' },
  interactive:  { zh: '交互',       en: 'Interactive' },
  label:        { zh: '文本',       en: 'Text' },
  markdown:     { zh: 'Markdown',  en: 'Markdown' },
  scrollbar:    { zh: '滚动条',     en: 'Scrollbar' },
  state:        { zh: '状态',       en: 'State' },
  toast:        { zh: 'Toast',     en: 'Toast' },
  tooltip:      { zh: 'Tooltip',   en: 'Tooltip' },
  specific:     { zh: '场景',       en: 'Specific' },
}

var GROUP_ORDER = [
  'bg', 'border', 'brand', 'button', 'interactive',
  'label', 'markdown', 'scrollbar', 'state', 'toast', 'tooltip', 'specific',
]

var cachedGroups = null

/**
 * Return the parsed semantic-token groups (cached after first call).
 * @returns {Array<{id: string, label: {zh: string, en: string}, tokens: Array}>}
 */
export function getColorGroups() {
  if (cachedGroups) return cachedGroups
  cachedGroups = parseFromDOM()
  return cachedGroups
}

/** Invalidate the cache so the next call re-parses (useful during HMR). */
export function invalidateColorCache() {
  cachedGroups = null
}

// ── parser ────────────────────────────────────────────────────────

function parseFromDOM() {
  if (typeof document === 'undefined') return []
  var style = document.querySelector('style[data-plugin-css$="design-platform.css"]')
  if (!style) return []
  return parseCSS(style.textContent)
}

function parseCSS(css) {
  // 1. Extract alias/specific definition blocks for light and dark.
  var lightAliases = extractAliasBlock(css, false)
  var darkAliases  = extractAliasBlock(css, true)

  // 2. Collect all token names, group by prefix.
  var allNames = Object.create(null)
  var k
  for (k in lightAliases) allNames[k] = true
  for (k in darkAliases)  allNames[k] = true

  var groupMap = Object.create(null)
  for (k in allNames) {
    var g = getGroup(k)
    if (!groupMap[g]) groupMap[g] = []
    groupMap[g].push(k)
  }

  // 3. Build the static-token value map from getComputedStyle.
  //    Every static token is declared on body and identical in both schemes.
  var body = document.body
  var computed = getComputedStyle(body)

  // 4. Build groups.
  var groups = []
  for (var gi = 0; gi < GROUP_ORDER.length; gi++) {
    var groupId = GROUP_ORDER[gi]
    var names = groupMap[groupId]
    if (!names || names.length === 0) continue

    names.sort()

    var tokens = []
    for (var ni = 0; ni < names.length; ni++) {
      var name = names[ni]
      var lightRaw = lightAliases[name] || ''
      var darkRaw  = darkAliases[name]  || ''

      // Resolve the ref chain to the static token name.
      var lightRef = resolveRef(lightRaw, lightAliases)
      var darkRef  = resolveRef(darkRaw,  darkAliases)

      // Read the ALIAS token directly from getComputedStyle — this gives
      // the active scheme's resolved value. For the INACTIVE scheme,
      // read the STATIC token it resolves to (static tokens are identical
      // in both schemes, so getComputedStyle is always correct).
      var activeValue = computed.getPropertyValue(name).trim()

      var lightValue
      var darkValue
      if (lightRef) {
        // Resolve by reading the static token from getComputedStyle.
        var staticName = '--dsw-static-' + lightRef
        lightValue = rgbToHex(computed.getPropertyValue(staticName).trim() || activeValue)
      } else {
        // Direct literal value — use the CSS source.
        lightValue = rgbToHex(lightRaw)
      }

      if (darkRef) {
        var staticName = '--dsw-static-' + darkRef
        darkValue = rgbToHex(computed.getPropertyValue(staticName).trim() || activeValue)
      } else {
        darkValue = rgbToHex(darkRaw)
      }

      tokens.push({
        name: name,
        displayName: name.replace(/^--dsw-(alias|specific)-/, ''),
        light: { ref: lightRef, value: lightValue },
        dark:  { ref: darkRef,  value: darkValue  },
      })
    }

    groups.push({
      id: groupId,
      label: GROUP_LABELS[groupId] || { zh: groupId, en: groupId },
      tokens: tokens,
    })
  }

  return groups
}

/**
 * Extract the alias/specific block from the CSS.
 */
function extractAliasBlock(css, dark) {
  // Four blocks: static(light), static(dark), alias(light), alias(dark).
  var selector = dark ? 'body\\[data-ds-dark-theme\\]' : 'body'
  var re = new RegExp(selector + '\\s*\\{([^}]*)\\}', 'g')
  var blocks = []
  var bm
  while ((bm = re.exec(css)) !== null) blocks.push(bm[1])
  var block = blocks[1] || ''

  var map = Object.create(null)
  var dr = /(--dsw-(?:alias|specific)-[^:]+):\s*([^;]+)/g
  var dm
  while ((dm = dr.exec(block)) !== null) {
    map[dm[1].trim()] = dm[2].trim()
  }
  return map
}

function getGroup(name) {
  if (name.indexOf('--dsw-alias-') === 0) {
    return name.slice('--dsw-alias-'.length).split('-')[0]
  }
  if (name.indexOf('--dsw-specific-') === 0) {
    return 'specific'
  }
  return 'unknown'
}

/**
 * Resolve a raw CSS value to a human-readable static-token name (without the
 * --dsw-static- prefix). Returns null for direct literal values.
 */
function resolveRef(raw, aliases) {
  var varMatch = raw.match(/var\((--dsw-[^)]+)\)/)
  if (!varMatch) return null

  var ref = varMatch[1]
  var seen = Object.create(null)
  for (var depth = 0; depth < 10; depth++) {
    if (seen[ref]) return ref.replace('--dsw-static-', '')
    seen[ref] = true
    if (ref.indexOf('--dsw-static-') === 0) return ref.slice('--dsw-static-'.length)
    var next = aliases[ref]
    if (!next) return ref
    var nextVar = next.match(/var\((--dsw-[^)]+)\)/)
    if (!nextVar) return ref.indexOf('--dsw-static-') === 0 ? ref.slice('--dsw-static-'.length) : ref
    ref = nextVar[1]
  }
  return ref.indexOf('--dsw-static-') === 0 ? ref.slice('--dsw-static-'.length) : ref
}

/**
 * Convert an rgb() / rgba() string to HEX.
 * Non-matching values pass through unchanged.
 */
function rgbToHex(value) {
  var m = value.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+))?\s*\)/)
  if (!m) return value
  var r = parseInt(m[1], 10)
  var g = parseInt(m[2], 10)
  var b = parseInt(m[3], 10)
  var a = m[4] !== undefined ? parseFloat(m[4]) : 1
  var hex = '#' + toHex(r) + toHex(g) + toHex(b)
  if (a < 1) hex += toHex(Math.round(a * 255))
  return hex.toUpperCase()
}

function toHex(n) {
  return (n < 16 ? '0' : '') + n.toString(16)
}