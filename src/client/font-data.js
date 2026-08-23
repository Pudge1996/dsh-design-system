/**
 * font-data.js — runtime CSS parser for gradient-shadow-text.css.
 *
 * Parses the <style> element injected by ui-theme at page load to extract
 * every --dsw-font-* token from the "字体" section. Each token's shorthand
 * property yields size, weight, and line-height.
 *
 * Tokens are grouped into two categories:
 *   - UI fonts:    --dsw-font-{size}-{variant} (13 tokens)
 *   - Markdown fonts: --dsw-font-markdown-{role}  (17 tokens)
 *
 * Zero maintenance: DSH add, rename, or drop a token and the Fonts Tab
 * follows automatically. The only hardcoded piece is the two group labels.
 */

var GROUP_LABELS = {
  ui:        { zh: 'UI 字体',      en: 'UI Fonts' },
  markdown:  { zh: 'Markdown 字体', en: 'Markdown Fonts' },
}

var GROUP_ORDER = ['ui', 'markdown']

var cachedGroups = null

/**
 * Return the parsed font-token groups (cached after first call).
 * @returns {Array<{id: string, label: {zh: string, en: string}, tokens: Array}>}
 */
export function getFontGroups() {
  if (cachedGroups) return cachedGroups
  cachedGroups = parseFromDOM()
  return cachedGroups
}

/** Invalidate the cache so the next call re-parses (useful during HMR). */
export function invalidateFontCache() {
  cachedGroups = null
}

// ── parser ────────────────────────────────────────────────────────

function parseFromDOM() {
  if (typeof document === 'undefined') return []
  var style = document.querySelector('style[data-plugin-css$="gradient-shadow-text.css"]')
  if (!style) return []
  return parseCSS(style.textContent)
}

/**
 * Parse font shorthand declarations from the CSS.
 * The CSS is minified in production — comments are stripped, so we cannot
 * rely on the "字体" section comment. Instead we scan the entire CSS for
 * --dsw-font-* shorthand properties and skip the longhand duplicates.
 */
function parseCSS(css) {
  // Shorthand regex — matches the shorthand property lines:
  //   --dsw-font-xxx: [italic] [weight] size/lineHeight var(...);
  // Different from longhand: the value starts with a digit or "italic",
  // never with "var(".
  var shorthandRe = /(--dsw-font-(?:markdown-)?[a-z0-9-]+[a-z0-9]):\s*((?:italic\s+)?(?:\d+\s+)?\d+px\/\d+px\s+var\([^)]+\))/g

  var uiTokens = []
  var mdTokens = []
  var seen = Object.create(null)
  var m

  while ((m = shorthandRe.exec(css)) !== null) {
    var name = m[1].trim()
    if (seen[name]) continue
    seen[name] = true

    var parsed = parseShorthand(m[2].trim())
    if (!parsed) continue

    var token = {
      name: name,
      displayName: formatDisplayName(name),
      size: parsed.size,
      weight: parsed.weight,
      lineHeight: parsed.lineHeight,
    }

    if (name.indexOf('--dsw-font-markdown-') === 0) {
      mdTokens.push(token)
    } else {
      uiTokens.push(token)
    }
  }

  var groups = []
  for (var gi = 0; gi < GROUP_ORDER.length; gi++) {
    var groupId = GROUP_ORDER[gi]
    var tokens = groupId === 'ui' ? uiTokens : mdTokens
    if (tokens.length === 0) continue
    tokens.sort(function (a, b) {
      // Sort by size descending, then weight descending, then name.
      var sa = parseInt(a.size, 10)
      var sb = parseInt(b.size, 10)
      if (sa !== sb) return sb - sa
      var wa = parseInt(a.weight, 10)
      var wb = parseInt(b.weight, 10)
      if (wa !== wb) return wb - wa
      return a.name < b.name ? -1 : a.name > b.name ? 1 : 0
    })
    groups.push({
      id: groupId,
      label: GROUP_LABELS[groupId] || { zh: groupId, en: groupId },
      tokens: tokens,
    })
  }

  return groups
}

/**
 * Parse a font shorthand value like:
 *   "700 24px/34px var(--dsw-font-family)"
 *   "italic 600 16px/28px var(--dsw-font-family)"
 * @returns {{size: string, weight: string, lineHeight: string}|null}
 */
function parseShorthand(raw) {
  // Patterns:
  //   "600 24px/34px var(...)"        → weight=600
  //   "16px/28px var(...)"            → weight=400 (default)
  //   "italic 16px/28px var(...)"     → weight=400
  //   "italic 600 16px/28px var(...)" → weight=600
  var m = raw.match(/^(?:italic\s+)?(?:(\d+)\s+)?(\d+px)\/(\d+px)/)
  if (!m) return null
  return {
    weight: m[1] || '400',
    size: m[2],
    lineHeight: m[3],
  }
}

/**
 * Format a full CSS custom property name into a human-readable display name.
 *   --dsw-font-xl-24          → xl-24
 *   --dsw-font-markdown-h1    → markdown-h1
 *   --dsw-font-base-strong-16 → base-strong-16
 */
function formatDisplayName(name) {
  return name.replace(/^--dsw-font-/, '')
}