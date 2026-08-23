/**
 * dsh-design-system — client half.
 *
 * Registers a "设计系统" (Design System) button into the sidebar footer action
 * row (above Settings), matching the DSH sidebar footer button style. Clicking
 * opens a full-viewport overlay panel styled after the Settings panel.
 *
 * Panel has two tabs: 图标 (Icons) — a flat grid of all 70 ic_ds_* glyphs
 * from @deepseek-ai/dsh-client-ui-primitives — and 颜色 (Colors), empty for now.
 *
 * UI text is localized through the harness `locale` service (zh + en).
 */
import { createElement, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Toast } from '@deepseek-ai/dsh-client-ui-primitives'
import { getColorGroups } from './color-data.js'
import { getFontGroups } from './font-data.js'

export const inject = ['slots', 'locale']

const ID = 'dsh-design-system'

const ZH = {
  'trigger.label': '设计系统',
  'panel.title': '设计系统',
  'panel.close': '关闭',
  'tab.icons': '图标',
  'tab.colors': '颜色',
  'tab.fonts': '字体',
}
const EN = {
  'trigger.label': 'Design System',
  'panel.title': 'Design System',
  'panel.close': 'Close',
  'tab.icons': 'Icons',
  'tab.colors': 'Colors',
  'tab.fonts': 'Fonts',
}

/** Inline CSS scoped under a plugin-owned data attribute on the overlay root. */
const CSS = [
  /* ── Wrapper: fills the footer-action row so the button's width calc
     resolves against the full row, matching the Settings trigger which has
     no wrapper (it is the direct flex child). Rail: shrinks to content. ── */
  '.dsys-wrap { flex: 1; min-width: 0; display: flex; }',
  '.dsys-wrap-rail { flex: none; }',

  /* ── Sidebar trigger button ── */
  '.dsys-trigger {',
  '  flex: none; display: flex; align-items: center; gap: 8px;',
  '  width: calc(100% + 4px); height: 42px; margin: 4px -2px;',
  '  padding: 0 10px 0 8px; box-sizing: border-box;',
  '  border: none; border-radius: 12px;',
  '  background: transparent; cursor: pointer; overflow: hidden;',
  '  color: var(--dsw-alias-label-primary);',
  '  font-family: inherit; font-size: 14px; line-height: 22px;',
  '}',
  '.dsys-trigger:hover { background: var(--dsw-alias-interactive-bg-hover); }',
  '.dsys-trigger-rail {',
  '  width: 36px; height: 36px; margin: 8px 0 10px;',
  '  justify-content: center; gap: 0; padding: 0; border-radius: 50%;',
  '}',
  '.dsys-trigger-label { overflow: hidden; white-space: nowrap; }',

  /* ── Overlay (matches Settings panel mask + panel geometry) ── */
  '.dsys-overlay {',
  '  position: fixed; inset: 0; z-index: 1000;',
  '  display: flex; align-items: center; justify-content: center;',
  '}',
  '.dsys-mask {',
  '  position: absolute; inset: 0;',
  '  background: var(--dsw-alias-bg-mask-1);',
  '  backdrop-filter: var(--dsw-mask-blur);',
  '}',
  '.dsys-panel {',
  '  position: relative; z-index: 1; display: flex; flex-direction: column;',
  '  width: 800px; height: min(800px, calc(100vh - 48px));',
  '  max-width: calc(100vw - 48px);',
  '  border-radius: 24px; overflow: hidden;',
  '  background: var(--dsw-alias-bg-layer-2);',
  '  box-shadow: var(--dsw-shadow-lv3);',
  '  --dsh-scrollbar-thumb: var(--dsw-alias-scrollbar-bg-l2);',
  '  --dsh-scrollbar-thumb-hover: var(--dsw-alias-scrollbar-hover-l2);',
  '}',

  /* ── Panel header ── */
  '.dsys-header {',
  '  flex: none; display: flex; align-items: flex-start; justify-content: space-between;',
  '  gap: 8px; height: 54px; padding: 20px 14px 8px 24px; box-sizing: border-box;',
  '}',
  '.dsys-title {',
  '  font-size: 16px; font-weight: 500; line-height: 24px;',
  '  color: var(--dsw-alias-label-primary);',
  '}',
  '.dsys-close {',
  '  display: inline-flex; align-items: center; justify-content: center;',
  '  width: 28px; height: 28px; padding: 0;',
  '  border: none; border-radius: 28px; background: transparent; cursor: pointer;',
  '  color: var(--dsw-alias-label-primary);',
  '}',
  '.dsys-close:hover { background: var(--dsw-alias-interactive-bg-hover); }',
  '.dsys-hidden-label {',
  '  position: absolute; width: 1px; height: 1px; overflow: hidden;',
  '  clip: rect(0 0 0 0); white-space: nowrap;',
  '}',

  /* ── Tab bar ── */
  '.dsys-tabs {',
  '  flex: none; display: flex; gap: 0;',
  '  padding: 0 24px;',
  '  border-bottom: 1px solid var(--dsw-alias-border-l2);',
  '}',
  '.dsys-tab {',
  '  padding: 8px 16px; border: none; background: transparent; cursor: pointer;',
  '  font-family: inherit; font-size: 14px; line-height: 22px;',
  '  color: var(--dsw-alias-label-secondary);',
  '  border-bottom: 2px solid transparent;',
  '  margin-bottom: -1px;',
  '}',
  '.dsys-tab:hover { color: var(--dsw-alias-label-primary); }',
  '.dsys-tab-active {',
  '  color: var(--dsw-alias-label-primary);',
  '  border-bottom-color: var(--dsw-alias-label-primary);',
  '}',

  /* ── Panel body ── */
  '.dsys-body {',
  '  flex: 1; min-height: 0; padding: 0 24px 24px; overflow-y: auto;',
  '}',

  /* ── Search input ── */
  '.dsys-search {',
  '  padding: 16px 0 0; display: flex; gap: 8px;',
  '}',
  '.dsys-search-input {',
  '  flex: 1; min-width: 0; height: 36px;',
  '  padding: 0 12px; box-sizing: border-box;',
  '  border: 1px solid var(--dsw-alias-border-l2);',
  '  border-radius: 8px;',
  '  background: var(--dsw-alias-bg-layer-1);',
  '  color: var(--dsw-alias-label-primary);',
  '  font-family: inherit; font-size: 14px; line-height: 36px;',
  '  outline: none;',
  '}',
  '.dsys-search-input:focus {',
  '  border-color: var(--dsw-alias-label-primary);',
  '}',
  '.dsys-search-copy-btn {',
  '  flex: none; display: flex; align-items: center; gap: 4px;',
  '  height: 36px; padding: 0 12px;',
  '  border: 1px solid var(--dsw-alias-border-l2);',
  '  border-radius: 8px; background: var(--dsw-alias-bg-layer-1);',
  '  color: var(--dsw-alias-label-secondary); cursor: pointer;',
  '  font-family: inherit; font-size: 13px; line-height: 36px;',
  '  white-space: nowrap;',
  '}',
  '.dsys-search-copy-btn:hover {',
  '  background: var(--dsw-alias-interactive-bg-hover);',
  '  color: var(--dsw-alias-label-primary);',
  '}',

  /* ── Size filter buttons ── */
  '.dsys-size-filters {',
  '  display: flex; gap: 8px; padding-top: 12px; flex-wrap: wrap;',
  '}',
  '.dsys-size-btn {',
  '  padding: 4px 12px; border: 1px solid var(--dsw-alias-border-l2);',
  '  border-radius: 999px; background: transparent; cursor: pointer;',
  '  font-family: inherit; font-size: 13px; line-height: 20px;',
  '  color: var(--dsw-alias-label-secondary);',
  '}',
  '.dsys-size-btn:hover {',
  '  background: var(--dsw-alias-interactive-bg-hover);',
  '  color: var(--dsw-alias-label-primary);',
  '}',
  '.dsys-size-btn-active {',
  '  background: var(--dsw-alias-label-primary);',
  '  color: var(--dsw-alias-bg-layer-2);',
  '  border-color: var(--dsw-alias-label-primary);',
  '}',

  /* ── Icon grid ── */
  '.dsys-icon-grid {',
  '  display: grid;',
  '  grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));',
  '  gap: 16px; padding-top: 16px;',
  '}',
  '.dsys-icon-card {',
  '  position: relative;',
  '  display: flex; flex-direction: column; align-items: center; gap: 8px;',
  '  padding: 16px 8px 12px;',
  '  border-radius: 12px;',
  '  border: 1px solid var(--dsw-alias-border-l2);',
  '  background: var(--dsw-alias-bg-layer-1);',
  '  cursor: pointer;',
  '  transition: background .12s ease, border-color .12s ease;',
  '}',
  '.dsys-icon-card:hover {',
  '  background: var(--dsw-alias-interactive-bg-hover);',
  '  border-color: var(--dsw-alias-border-l1);',
  '}',
  '.dsys-icon-card:active {',
  '  background: var(--dsw-alias-interactive-bg-active);',
  '}',
  '.dsys-icon-svg-btn {',
  '  position: absolute; top: 2px; right: 2px;',
  '  display: none; align-items: center; gap: 4px;',
  '  height: 24px; padding: 0 8px;',
  '  border: 1px solid var(--dsw-alias-border-l2);',
  '  border-radius: 8px;',
  '  background: var(--dsw-alias-bg-layer-2);',
  '  color: var(--dsw-alias-label-secondary);',
  '  font-family: inherit; font-size: 11px; line-height: 24px;',
  '  cursor: pointer; white-space: nowrap;',
  '}',
  '.dsys-icon-svg-btn:hover {',
  '  background: var(--dsw-alias-interactive-bg-hover);',
  '  color: var(--dsw-alias-label-primary);',
  '}',
  '.dsys-icon-card:hover .dsys-icon-svg-btn {',
  '  display: inline-flex;',
  '}',
  '.dsys-icon-preview {',
  '  display: flex; align-items: center; justify-content: center;',
  '  width: 48px; height: 48px;',
  '  color: var(--dsw-alias-label-primary);',
  '}',
  '.dsys-icon-name {',
  '  font-size: 11px; line-height: 16px;',
  '  color: var(--dsw-alias-label-secondary);',
  '  text-align: center; word-break: break-all;',
  '  max-width: 100%; overflow: hidden;',
  '}',

  /* ── Color tab: group ── */
  '.dsys-color-group {',
  '  padding-top: 20px;',
  '}',
  '.dsys-color-group-header {',
  '  display: flex; align-items: center;',
  '  gap: 8px; padding-bottom: 12px;',
  '}',
  '.dsys-color-group-title {',
  '  font-size: 14px; font-weight: 500; line-height: 22px;',
  '  color: var(--dsw-alias-label-primary); flex: none;',
  '}',

  /* ── Color tab: light/dark sub-tabs ── */
  '.dsys-color-subtabs {',
  '  display: flex; gap: 4px;',
  '}',
  '.dsys-color-subtab {',
  '  padding: 2px 12px; border: 1px solid var(--dsw-alias-border-l2);',
  '  border-radius: 999px; background: transparent; cursor: pointer;',
  '  font-family: inherit; font-size: 12px; line-height: 18px;',
  '  color: var(--dsw-alias-label-secondary);',
  '}',
  '.dsys-color-subtab:hover {',
  '  background: var(--dsw-alias-interactive-bg-hover);',
  '  color: var(--dsw-alias-label-primary);',
  '}',
  '.dsys-color-subtab-active {',
  '  background: var(--dsw-alias-label-primary);',
  '  color: var(--dsw-alias-bg-layer-2);',
  '  border-color: var(--dsw-alias-label-primary);',
  '}',

  /* ── Color tab: 3-column table ── */
  '.dsys-color-table {',
  '  width: 100%;',
  '}',
  '.dsys-color-row {',
  '  display: flex; align-items: center; height: 40px;',
  '  border-bottom: 1px solid var(--dsw-alias-border-l1);',
  '  cursor: pointer; border-radius: 4px;',
  '}',
  '.dsys-color-row:hover {',
  '  background: var(--dsw-alias-interactive-bg-hover);',
  '}',
  '.dsys-color-col-swatch {',
  '  flex: 1; display: flex; align-items: center; align-self: stretch; gap: 10px;',
  '  padding: 0 12px; box-sizing: border-box; min-width: 0;',
  '}',
  '.dsys-color-col-ref {',
  '  flex: 1; display: flex; align-items: center; align-self: stretch; gap: 10px;',
  '  padding: 0 12px; box-sizing: border-box; min-width: 0;',
  '}',
  '.dsys-color-col-value {',
  '  flex: none; display: flex; align-items: center; align-self: stretch;',
  '  width: 140px; padding: 0 12px; box-sizing: border-box;',
  '}',
  '.dsys-color-swatch {',
  '  flex: none; width: 16px; height: 16px; border-radius: 4px;',
  '  border: 1px solid var(--dsw-alias-border-l2);',
  '}',
  '.dsys-color-token-name {',
  '  font-size: 13px; line-height: 20px;',
  '  color: var(--dsw-alias-label-primary);',
  '  overflow: hidden; white-space: nowrap; text-overflow: ellipsis;',
  '  font-family: var(--ds-font-family-code);',
  '}',
  '.dsys-color-value-text {',
  '  font-size: 13px; line-height: 20px;',
  '  color: var(--dsw-alias-label-primary);',
  '  font-family: var(--ds-font-family-code);',
  '  white-space: nowrap; text-transform: uppercase;',
  '}',
  '.dsys-color-no-ref {',
  '  font-size: 13px; line-height: 20px;',
  '  color: var(--dsw-alias-label-dimmed);',
  '}',
  '.dsys-color-header-row {',
  '  display: flex; align-items: center; height: 32px;',
  '  border-bottom: 1px solid var(--dsw-alias-border-l2);',
  '}',
  '.dsys-color-header-text {',
  '  font-size: 12px; line-height: 18px; font-weight: 500;',
  '  color: var(--dsw-alias-label-tertiary);',
  '}',

  /* ── Font tab: group ── */
  '.dsys-font-group {',
  '  padding-top: 20px;',
  '}',
  '.dsys-font-group-header {',
  '  display: flex; align-items: center;',
  '  gap: 8px; padding-bottom: 12px;',
  '}',
  '.dsys-font-group-title {',
  '  font-size: 14px; font-weight: 500; line-height: 22px;',
  '  color: var(--dsw-alias-label-primary);',
  '}',

  /* ── Font tab: 4-column table ── */
  '.dsys-font-table {',
  '  width: 100%;',
  '}',
  '.dsys-font-row {',
  '  display: flex; align-items: center; height: 40px;',
  '  border-bottom: 1px solid var(--dsw-alias-border-l1);',
  '  cursor: pointer; border-radius: 4px;',
  '}',
  '.dsys-font-row:hover {',
  '  background: var(--dsw-alias-interactive-bg-hover);',
  '}',
  '.dsys-font-col-token {',
  '  flex: 1; display: flex; align-items: center; align-self: stretch;',
  '  padding: 0 12px; box-sizing: border-box; min-width: 0;',
  '}',
  '.dsys-font-col-size {',
  '  flex: none; display: flex; align-items: center; align-self: stretch;',
  '  width: 80px; padding: 0 12px; box-sizing: border-box;',
  '}',
  '.dsys-font-col-weight {',
  '  flex: none; display: flex; align-items: center; align-self: stretch;',
  '  width: 80px; padding: 0 12px; box-sizing: border-box;',
  '}',
  '.dsys-font-col-leading {',
  '  flex: none; display: flex; align-items: center; align-self: stretch;',
  '  width: 100px; padding: 0 12px; box-sizing: border-box;',
  '}',
  '.dsys-font-token-name {',
  '  font-size: 13px; line-height: 20px;',
  '  color: var(--dsw-alias-label-primary);',
  '  overflow: hidden; white-space: nowrap; text-overflow: ellipsis;',
  '  font-family: var(--ds-font-family-code);',
  '}',
  '.dsys-font-prop {',
  '  font-size: 13px; line-height: 20px;',
  '  color: var(--dsw-alias-label-primary);',
  '  font-family: var(--ds-font-family-code);',
  '  white-space: nowrap;',
  '}',
  '.dsys-font-header-row {',
  '  display: flex; align-items: center; height: 32px;',
  '  border-bottom: 1px solid var(--dsw-alias-border-l2);',
  '}',
  '.dsys-font-header-text {',
  '  font-size: 12px; line-height: 18px; font-weight: 500;',
  '  color: var(--dsw-alias-label-tertiary);',
  '}',
].join('\n')

function injectStyle() {
  const tagId = ID + '/panel.css'
  if (typeof document !== 'undefined' && document.querySelector('style[data-plugin-css="' + tagId + '"]') === null) {
    const tag = document.createElement('style')
    tag.dataset.plugin = ID
    tag.dataset.pluginCss = tagId
    tag.textContent = CSS
    document.head.appendChild(tag)
  }
}

/** Palette icon (16×16) — hand-authored glyph for the design-system trigger. */
function PaletteIcon() {
  return createElement('svg', {
    width: 16, height: 16, viewBox: '0 0 16 16', fill: 'none',
    'aria-hidden': 'true',
  },
    createElement('path', {
      d: 'M8 0C3.58172 0 0 3.58172 0 8C0 12.4183 3.58172 16 8 16C8.28408 16 8.5641 15.9868 8.84082 15.9606C9.1803 15.9286 9.48433 15.7963 9.71777 15.5866C9.95139 15.3767 10.0938 15.1067 10.124 14.8184C10.1563 14.5091 10.0652 14.2026 9.86816 13.9641C9.76953 13.8444 9.6709 13.7237 9.57422 13.6016L9.57324 13.6006C9.47631 13.4782 9.38129 13.358 9.28809 13.2399C9.13376 13.0422 9.05374 12.8182 9.04395 12.5898C9.03223 12.3051 9.14163 12.0315 9.33887 11.834C9.53812 11.6345 9.80151 11.5258 10.0811 11.5254L10.0977 11.5254H10.0986C12.3184 11.5254 14.1172 9.72658 14.1172 7.50684C14.1172 3.36026 11.3797 0 8 0ZM8 1.35156C10.7065 1.35156 12.7656 4.0327 12.7656 7.50684C12.7656 8.9787 11.5717 10.1748 10.0996 10.1748C9.49749 10.1749 8.93015 10.3886 8.49805 10.7764C8.05963 11.1702 7.80638 11.7048 7.79004 12.2734C7.78701 12.3799 7.79094 12.4847 7.7998 12.5879C7.82061 12.8099 7.9168 13.0158 8.06934 13.1689C8.19288 13.2929 8.3191 13.4144 8.44727 13.5332C8.60279 13.6775 8.70657 13.8011 8.7627 13.9199C8.81738 14.0364 8.83255 14.1481 8.82324 14.2373C8.79367 14.5195 8.60322 14.6504 8.41699 14.6699C8.2793 14.6829 8.14003 14.6895 8 14.6895C4.30479 14.6895 1.31055 11.6952 1.31055 8C1.31055 4.30479 4.30479 1.31055 8 1.31055V1.35156Z',
      fill: 'currentColor',
    }),
    createElement('circle', { cx: '5', cy: '5', r: '1.5', fill: 'currentColor' }),
    createElement('circle', { cx: '9.5', cy: '4', r: '1.5', fill: 'currentColor' }),
    createElement('circle', { cx: '4', cy: '9.5', r: '1.5', fill: 'currentColor' }),
    createElement('circle', { cx: '9', cy: '10.5', r: '1.5', fill: 'currentColor' }),
  )
}

/** Close icon (14×14) — matches IconCloseOutline16 from @deepseek-ai/dsh-client-ui-primitives. */
function CloseIcon() {
  return createElement('svg', {
    width: 14, height: 14, viewBox: '0 0 16 16', fill: 'none',
    'aria-hidden': 'true',
  },
    createElement('path', {
      d: 'M14.1168 13.197L13.197 14.1167L1.8833 2.80303L2.80309 1.88324L14.1168 13.197Z',
      fill: 'currentColor',
    }),
    createElement('path', {
      d: 'M13.197 1.88326L14.1168 2.80305L2.80309 14.1168L1.8833 13.197L13.197 1.88326Z',
      fill: 'currentColor',
    }),
  )
}

/**
 * Load all Icon* components from the shared primitives module.
 * Returns a sorted array of { name, displayName, component }.
 */
function useIcons() {
  return useMemo(function () {
    var primitives = require('@deepseek-ai/dsh-client-ui-primitives')
    var result = []
    for (var key in primitives) {
      if (typeof primitives[key] === 'function' && key.indexOf('Icon') === 0) {
        result.push({
          name: key,
          displayName: key.replace(/^Icon/, '').replace(/\d+$/, ''),
          component: primitives[key],
        })
      }
    }
    result.sort(function (a, b) { return a.name < b.name ? -1 : a.name > b.name ? 1 : 0 })
    return result
  }, [])
}

var IconCopyOutline16 = require('@deepseek-ai/dsh-client-ui-primitives').IconCopyOutline16

/** The trigger button rendered in the sidebar footer action row. */
function TriggerButton({ wide, open, onOpen, t }) {
  return createElement('button', {
    type: 'button',
    className: 'dsys-trigger' + (wide ? '' : ' dsys-trigger-rail'),
    'aria-haspopup': 'dialog',
    'aria-expanded': open ? 'true' : 'false',
    title: t('trigger.label'),
    onClick: onOpen,
  },
    createElement(PaletteIcon, null),
    wide ? createElement('span', { className: 'dsys-trigger-label' }, t('trigger.label')) : null,
  )
}

/** One icon preview card. Click body copies component name; SVG button copies SVG. */
function IconCard({ name, displayName, component: IconComponent, onCopy, onCopySvg }) {
  var svgRef = useRef(null)

  var copySvg = useCallback(function (e) {
    e.stopPropagation()
    if (svgRef.current) {
      var svg = svgRef.current.querySelector('svg')
      if (svg) {
        if (typeof navigator !== 'undefined' && navigator.clipboard) {
          navigator.clipboard.writeText(svg.outerHTML)
        }
        onCopySvg()
      }
    }
  }, [onCopySvg])

  return createElement('div', {
    className: 'dsys-icon-card',
    title: name,
    onClick: function () { onCopy(name) },
  },
    createElement('button', {
      type: 'button',
      className: 'dsys-icon-svg-btn',
      onClick: copySvg,
    },
      createElement(IconCopyOutline16, { size: 12 }),
      createElement('span', null, 'SVG'),
    ),
    createElement('div', { className: 'dsys-icon-preview', ref: svgRef },
      createElement(IconComponent, { size: 24 }),
    ),
    createElement('span', { className: 'dsys-icon-name' }, displayName),
  )
}

/** Icons tab content: search + size filter + grid. */
function IconsTab() {
  var icons = useIcons()
  var [query, setQuery] = useState('')
  var [sizeFilter, setSizeFilter] = useState('all')
  var [copied, setCopied] = useState(null)
  var inputRef = useRef(null)

  useEffect(function () {
    if (inputRef.current) inputRef.current.focus()
  }, [])

  var sizes = useMemo(function () {
    var set = {}
    icons.forEach(function (icon) {
      var m = icon.name.match(/(\d+)$/)
      if (m) set[m[1]] = true
    })
    return Object.keys(set).sort(function (a, b) { return Number(a) - Number(b) })
  }, [icons])

  var filtered = icons.filter(function (icon) {
    if (query && icon.name.toLowerCase().indexOf(query.toLowerCase()) === -1) return false
    if (sizeFilter !== 'all') {
      var m = icon.name.match(/(\d+)$/)
      if (!m || m[1] !== sizeFilter) return false
    }
    return true
  })

  var placeholder = '从 ' + icons.length + ' 个图标中搜索'

  var onCopy = useCallback(function (name) {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(name)
    }
    setCopied({ label: name, key: Date.now() })
  }, [])

  var onCopySvg = useCallback(function () {
    setCopied({ label: 'SVG', key: Date.now() })
  }, [])

  var onCopyFilePath = useCallback(function () {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText('packages/client/ui-primitives/src/icons/index.tsx')
    }
    setCopied({ label: '文件路径', key: Date.now() })
  }, [])

  return createElement('span', null,
    createElement('div', { className: 'dsys-search' },
      createElement('input', {
        ref: inputRef,
        className: 'dsys-search-input',
        type: 'text',
        placeholder: placeholder,
        value: query,
        onInput: function (e) { setQuery(e.target.value) },
      }),
      createElement('button', {
        type: 'button',
        className: 'dsys-search-copy-btn',
        onClick: onCopyFilePath,
      }, '复制文件路径'),
    ),
    createElement('div', { className: 'dsys-size-filters' },
      createElement('button', {
        type: 'button',
        className: 'dsys-size-btn' + (sizeFilter === 'all' ? ' dsys-size-btn-active' : ''),
        onClick: function () { setSizeFilter('all') },
      }, '全部 (' + icons.length + ')'),
      sizes.map(function (sz) {
        var count = icons.filter(function (icon) { return icon.name.match(new RegExp(sz + '$')) }).length
        return createElement('button', {
          key: sz,
          type: 'button',
          className: 'dsys-size-btn' + (sizeFilter === sz ? ' dsys-size-btn-active' : ''),
          onClick: function () { setSizeFilter(sz) },
        }, sz + 'px (' + count + ')')
      }),
    ),
    createElement('div', { className: 'dsys-icon-grid' },
      filtered.map(function (icon) {
        return createElement(IconCard, {
          key: icon.name, name: icon.name, displayName: icon.displayName,
          component: icon.component, onCopy: onCopy, onCopySvg: onCopySvg,
        })
      }),
    ),
    copied !== null ? createElement(Toast, { key: copied.key, text: '已复制 ' + copied.label, onDone: function () { setCopied(null) } }) : null,
  )
}

/** Colors tab content: search + groups with light/dark sub-tabs. */
function ColorsTab() {
  var groups = useMemo(function () { return getColorGroups() }, [])
  var [query, setQuery] = useState('')
  var [schemeMap, setSchemeMap] = useState({})
  var [copied, setCopied] = useState(null)
  var inputRef = useRef(null)
  var totalTokens = useMemo(function () {
    var count = 0
    groups.forEach(function (g) { count += g.tokens.length })
    return count
  }, [groups])

  useEffect(function () {
    if (inputRef.current) inputRef.current.focus()
  }, [])

  var setScheme = useCallback(function (groupId, scheme) {
    setSchemeMap(function (prev) {
      var next = {}
      var k
      for (k in prev) next[k] = prev[k]
      next[groupId] = scheme
      return next
    })
  }, [])

  var getScheme = useCallback(function (groupId) {
    return schemeMap[groupId] || 'light'
  }, [schemeMap])

  var copyText = useCallback(function (text, label) {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(text)
    }
    setCopied({ label: label, key: Date.now() })
  }, [])

  var lowerQuery = query.toLowerCase()

  // Filter groups by token name, static ref, or group label (zh/en/id).
  var filteredGroups = groups.map(function (group) {
    if (!query) return { group: group, tokens: group.tokens }
    var matchedTokens = group.tokens.filter(function (token) {
      if (token.name.toLowerCase().indexOf(lowerQuery) !== -1) return true
      if (token.light.ref && token.light.ref.toLowerCase().indexOf(lowerQuery) !== -1) return true
      if (token.dark.ref && token.dark.ref.toLowerCase().indexOf(lowerQuery) !== -1) return true
      if (token.displayName.toLowerCase().indexOf(lowerQuery) !== -1) return true
      return false
    })
    // Also match group label
    if (matchedTokens.length === 0) {
      if (group.label.zh.indexOf(query) !== -1 ||
          group.label.en.toLowerCase().indexOf(lowerQuery) !== -1 ||
          group.id.toLowerCase().indexOf(lowerQuery) !== -1) {
        matchedTokens = group.tokens
      }
    }
    return { group: group, tokens: matchedTokens }
  }).filter(function (gt) { return gt.tokens.length > 0 })

  return createElement('span', null,
    createElement('div', { className: 'dsys-search' },
      createElement('input', {
        ref: inputRef,
        className: 'dsys-search-input',
        type: 'text',
        placeholder: '从 ' + totalTokens + ' 个语义 Token 中搜索',
        value: query,
        onInput: function (e) { setQuery(e.target.value) },
      }),
      createElement('button', {
        type: 'button',
        className: 'dsys-search-copy-btn',
        onClick: function () {
          if (typeof navigator !== 'undefined' && navigator.clipboard) {
            navigator.clipboard.writeText('packages/client/ui-theme/src/styles/design-platform.css')
          }
          setCopied({ label: '文件路径', key: Date.now() })
        },
      }, '复制文件路径'),
    ),
    createElement('div', { className: 'dsys-color-group-list' },
      filteredGroups.map(function (gt) {
        return createElement(ColorGroup, {
          key: gt.group.id,
          group: gt.group,
          tokens: gt.tokens,
          scheme: getScheme(gt.group.id),
          onSchemeChange: function (s) { setScheme(gt.group.id, s) },
          onCopy: copyText,
        })
      }),
    ),
    copied !== null ? createElement(Toast, { key: copied.key, text: '已复制 ' + copied.label, onDone: function () { setCopied(null) } }) : null,
  )
}

/** One color group: title + light/dark sub-tabs + 3-column table. */
function ColorGroup({ group, tokens, scheme, onSchemeChange, onCopy }) {
  return createElement('div', { className: 'dsys-color-group' },
    createElement('div', { className: 'dsys-color-group-header' },
      createElement('span', { className: 'dsys-color-group-title' }, group.label.zh),
      createElement('div', { className: 'dsys-color-subtabs' },
        createElement('button', {
          type: 'button',
          className: 'dsys-color-subtab' + (scheme === 'light' ? ' dsys-color-subtab-active' : ''),
          onClick: function () { onSchemeChange('light') },
        }, '亮色'),
        createElement('button', {
          type: 'button',
          className: 'dsys-color-subtab' + (scheme === 'dark' ? ' dsys-color-subtab-active' : ''),
          onClick: function () { onSchemeChange('dark') },
        }, '暗色'),
      ),
    ),
    createElement('div', { className: 'dsys-color-table' },
      // Header row
      createElement('div', { className: 'dsys-color-header-row' },
        createElement('div', { className: 'dsys-color-col-swatch' },
          createElement('span', { className: 'dsys-color-header-text' }, 'Token'),
        ),
        createElement('div', { className: 'dsys-color-col-ref' },
          createElement('span', { className: 'dsys-color-header-text' }, '静态 Token'),
        ),
        createElement('div', { className: 'dsys-color-col-value' },
          createElement('span', { className: 'dsys-color-header-text' }, '色值'),
        ),
      ),
      tokens.map(function (token) {
        var data = scheme === 'dark' ? token.dark : token.light
        return createElement('div', {
          key: token.name,
          className: 'dsys-color-row',
          title: token.name,
          onClick: function (e) {
            var col = e.target.closest('[data-col]')
            if (!col) return
            var val = col.getAttribute('data-col')
            if (!val) return
            onCopy(val, val)
          },
        },
          // Col 1: swatch + token name
          createElement('div', {
            className: 'dsys-color-col-swatch',
            'data-col': token.name,
          },
            createElement('span', { className: 'dsys-color-swatch', style: { background: data.value } }),
            createElement('span', { className: 'dsys-color-token-name' }, token.displayName),
          ),
          // Col 2: swatch + static ref or "—"
          createElement('div', {
            className: 'dsys-color-col-ref',
            'data-col': data.ref || '',
          },
            data.ref
              ? [
                  createElement('span', { key: 's', className: 'dsys-color-swatch', style: { background: data.value } }),
                  createElement('span', { key: 'n', className: 'dsys-color-token-name' }, data.ref),
                ]
              : createElement('span', { className: 'dsys-color-no-ref' }, '\u2014'),
          ),
          // Col 3: value
          createElement('div', {
            className: 'dsys-color-col-value',
            'data-col': data.value,
          },
            createElement('span', { className: 'dsys-color-value-text' }, data.value),
          ),
        )
      }),
    ),
  )
}

/** Fonts tab content: search + two groups (UI, Markdown). */
function FontsTab() {
  var groups = useMemo(function () { return getFontGroups() }, [])
  var [query, setQuery] = useState('')
  var [copied, setCopied] = useState(null)
  var inputRef = useRef(null)
  var totalTokens = useMemo(function () {
    var count = 0
    groups.forEach(function (g) { count += g.tokens.length })
    return count
  }, [groups])

  useEffect(function () {
    if (inputRef.current) inputRef.current.focus()
  }, [])

  var copyText = useCallback(function (text) {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(text)
    }
    setCopied({ label: text, key: Date.now() })
  }, [])

  var lowerQuery = query.toLowerCase()

  var filteredGroups = groups.map(function (group) {
    if (!query) return { group: group, tokens: group.tokens }
    var matchedTokens = group.tokens.filter(function (token) {
      if (token.name.toLowerCase().indexOf(lowerQuery) !== -1) return true
      if (token.displayName.toLowerCase().indexOf(lowerQuery) !== -1) return true
      if (token.size.toLowerCase().indexOf(lowerQuery) !== -1) return true
      if (token.weight.toLowerCase().indexOf(lowerQuery) !== -1) return true
      if (token.lineHeight.toLowerCase().indexOf(lowerQuery) !== -1) return true
      return false
    })
    // Also match group label
    if (matchedTokens.length === 0) {
      if (group.label.zh.indexOf(query) !== -1 ||
          group.label.en.toLowerCase().indexOf(lowerQuery) !== -1 ||
          group.id.toLowerCase().indexOf(lowerQuery) !== -1) {
        matchedTokens = group.tokens
      }
    }
    return { group: group, tokens: matchedTokens }
  }).filter(function (gt) { return gt.tokens.length > 0 })

  return createElement('span', null,
    createElement('div', { className: 'dsys-search' },
      createElement('input', {
        ref: inputRef,
        className: 'dsys-search-input',
        type: 'text',
        placeholder: '从 ' + totalTokens + ' 个字体 Token 中搜索',
        value: query,
        onInput: function (e) { setQuery(e.target.value) },
      }),
      createElement('button', {
        type: 'button',
        className: 'dsys-search-copy-btn',
        onClick: function () {
          if (typeof navigator !== 'undefined' && navigator.clipboard) {
            navigator.clipboard.writeText('packages/client/ui-theme/src/styles/gradient-shadow-text.css')
          }
          setCopied({ label: '文件路径', key: Date.now() })
        },
      }, '复制文件路径'),
    ),
    createElement('div', { className: 'dsys-color-group-list' },
      filteredGroups.map(function (gt) {
        return createElement(FontGroup, {
          key: gt.group.id,
          group: gt.group,
          tokens: gt.tokens,
          onCopy: copyText,
        })
      }),
    ),
    copied !== null ? createElement(Toast, { key: copied.key, text: '已复制 ' + copied.label, onDone: function () { setCopied(null) } }) : null,
  )
}

/** One font group: title + 4-column table. */
function FontGroup({ group, tokens, onCopy }) {
  return createElement('div', { className: 'dsys-font-group' },
    createElement('div', { className: 'dsys-font-group-header' },
      createElement('span', { className: 'dsys-font-group-title' }, group.label.zh),
    ),
    createElement('div', { className: 'dsys-font-table' },
      createElement('div', { className: 'dsys-font-header-row' },
        createElement('div', { className: 'dsys-font-col-token' },
          createElement('span', { className: 'dsys-font-header-text' }, 'Token'),
        ),
        createElement('div', { className: 'dsys-font-col-size' },
          createElement('span', { className: 'dsys-font-header-text' }, 'Size'),
        ),
        createElement('div', { className: 'dsys-font-col-weight' },
          createElement('span', { className: 'dsys-font-header-text' }, 'Weight'),
        ),
        createElement('div', { className: 'dsys-font-col-leading' },
          createElement('span', { className: 'dsys-font-header-text' }, 'Line Height'),
        ),
      ),
      tokens.map(function (token) {
        return createElement('div', {
          key: token.name,
          className: 'dsys-font-row',
          title: token.name,
          onClick: function (e) {
            var col = e.target.closest('[data-col]')
            if (!col) return
            var val = col.getAttribute('data-col')
            if (!val) return
            onCopy(val)
          },
        },
          createElement('div', {
            className: 'dsys-font-col-token',
            'data-col': token.name,
          },
            createElement('span', { className: 'dsys-font-token-name' }, token.displayName),
          ),
          createElement('div', {
            className: 'dsys-font-col-size',
            'data-col': token.size,
          },
            createElement('span', { className: 'dsys-font-prop' }, token.size),
          ),
          createElement('div', {
            className: 'dsys-font-col-weight',
            'data-col': token.weight,
          },
            createElement('span', { className: 'dsys-font-prop' }, token.weight),
          ),
          createElement('div', {
            className: 'dsys-font-col-leading',
            'data-col': token.lineHeight,
          },
            createElement('span', { className: 'dsys-font-prop' }, token.lineHeight),
          ),
        )
      }),
    ),
  )
}

/** Tab bar row. */
function TabBar({ activeTab, onSelect, t }) {
  var tabs = [
    { id: 'icons', label: t('tab.icons') },
    { id: 'colors', label: t('tab.colors') },
    { id: 'fonts', label: t('tab.fonts') },
  ]
  return createElement('div', { className: 'dsys-tabs' },
    tabs.map(function (tab) {
      var active = tab.id === activeTab
      return createElement('button', {
        key: tab.id,
        type: 'button',
        className: 'dsys-tab' + (active ? ' dsys-tab-active' : ''),
        onClick: function () { onSelect(tab.id) },
      }, tab.label)
    }),
  )
}

/** The full-viewport overlay panel with tab navigation. */
function DesignPanel({ t, onClose }) {
  var [activeTab, setActiveTab] = useState('icons')

  useEffect(function () {
    var onKeyDown = function (e) { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKeyDown)
    return function () { document.removeEventListener('keydown', onKeyDown) }
  }, [onClose])

  return createElement('div', { className: 'dsys-overlay', role: 'presentation' },
    createElement('div', { className: 'dsys-mask', 'aria-hidden': 'true', onClick: onClose }),
    createElement('div', { className: 'dsys-panel', role: 'dialog', 'aria-modal': 'true', 'aria-label': t('panel.title') },
      createElement('div', { className: 'dsys-header' },
        createElement('span', { className: 'dsys-title' }, t('panel.title')),
        createElement('button', { type: 'button', className: 'dsys-close', onClick: onClose },
          createElement(CloseIcon, null),
          createElement('span', { className: 'dsys-hidden-label' }, t('panel.close')),
        ),
      ),
      createElement(TabBar, { activeTab: activeTab, onSelect: setActiveTab, t: t }),
      createElement('div', { className: 'dsys-body' },
        activeTab === 'icons' ? createElement(IconsTab) :
        activeTab === 'colors' ? createElement(ColorsTab) :
        activeTab === 'fonts' ? createElement(FontsTab) :
        null,
      ),
    ),
  )
}

export function apply(ctx) {
  injectStyle()

  var t = function (key) { return key }
  try {
    ctx.locale.register(ID, 'zh', ZH)
    ctx.locale.register(ID, 'en', EN)
    t = ctx.locale.bind(ID)
  } catch (error) {
    console.error(ID + ': locale registration failed: ' + String(error))
  }

  function DesignSystemButton(props) {
    var wide = props.wide
    var [open, setOpen] = useState(false)
    var [, setLocaleTick] = useState(0)

    useEffect(function () {
      return ctx.locale.subscribe(function () { setLocaleTick(function (x) { return x + 1 }) })
    }, [])

    var onOpen = useCallback(function () { setOpen(true) }, [])
    var onClose = useCallback(function () { setOpen(false) }, [])

    return createElement('span', { className: 'dsys-wrap' + (wide ? '' : ' dsys-wrap-rail') },
      createElement(TriggerButton, { wide: wide, open: open, onOpen: onOpen, t: t }),
      open ? createElement(DesignPanel, { t: t, onClose: onClose }) : null,
    )
  }

  ctx.slots.inject('sidebar.footer.action', function () {
    return ctx.slots.register(
      { name: 'sidebar.footer.action', id: 'design-system', order: 200, label: 'Design System' },
      function (props) { return createElement(DesignSystemButton, props) },
    )
  })
}
