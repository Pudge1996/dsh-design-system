/**
 * animation-data.js — runtime CSS parser for base.css motion tokens.
 *
 * Parses the <style> element injected by ui-theme at page load to extract
 * --ds-ease-* and --ds-transition-duration-* tokens from the :root block.
 */

var cachedTokens = null

/**
 * Return the parsed motion tokens (cached after first call).
 * @returns {Array<{name: string, displayName: string, value: string, category: string}>}
 */
export function getMotionTokens() {
  if (cachedTokens) return cachedTokens
  cachedTokens = parseFromDOM()
  return cachedTokens
}

/** Invalidate the cache so the next call re-parses (useful during HMR). */
export function invalidateAnimationCache() {
  cachedTokens = null
}

// ── motion token parser ───────────────────────────────────────────

function parseFromDOM() {
  if (typeof document === 'undefined') return FALLBACK_TOKENS
  var style = document.querySelector('style[data-plugin-css$="base.css"]')
  if (!style) return FALLBACK_TOKENS
  return parseCSS(style.textContent)
}

function parseCSS(css) {
  // Extract the :root block
  var rootMatch = css.match(/:root\s*\{([^}]*)\}/)
  if (!rootMatch) return FALLBACK_TOKENS

  var block = rootMatch[1]
  var tokens = []

  // Easing tokens
  var easeRe = /(--ds-ease-[^:]+):\s*([^;]+)/g
  var em
  while ((em = easeRe.exec(block)) !== null) {
    tokens.push({
      name: em[1].trim(),
      displayName: formatDisplayName(em[1].trim()),
      value: em[2].trim(),
      category: 'easing',
    })
  }

  // Duration tokens
  var durRe = /(--ds-transition-duration[^:]*):\s*([^;]+)/g
  var dm
  while ((dm = durRe.exec(block)) !== null) {
    tokens.push({
      name: dm[1].trim(),
      displayName: formatDisplayName(dm[1].trim()),
      value: dm[2].trim(),
      category: 'duration',
    })
  }

  tokens.sort(function (a, b) {
    if (a.category !== b.category) return a.category < b.category ? -1 : 1
    return a.name < b.name ? -1 : a.name > b.name ? 1 : 0
  })

  return tokens.length > 0 ? tokens : FALLBACK_TOKENS
}

function formatDisplayName(name) {
  return name.replace(/^--ds-/, '')
}

// ── fallback ──────────────────────────────────────────────────────

var FALLBACK_TOKENS = [
  { name: '--ds-ease-in-out', displayName: 'ease-in-out', value: 'cubic-bezier(0.4, 0, 0.2, 1)', category: 'easing' },
  { name: '--ds-transition-duration', displayName: 'transition-duration', value: '0.2s', category: 'duration' },
  { name: '--ds-transition-duration-fast', displayName: 'transition-duration-fast', value: '0.1s', category: 'duration' },
  { name: '--ds-transition-duration-slow', displayName: 'transition-duration-slow', value: '0.3s', category: 'duration' },
]