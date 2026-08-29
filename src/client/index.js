/**
 * dsh-design-system — client half.
 *
 * Registers a "设计系统" (Design System) button into the sidebar footer action
 * row (above Settings), matching the DSH sidebar footer button style. Clicking
 * opens a full-viewport overlay panel styled after the Settings panel.
 *
 * Tabs: 图标 (Icons), 颜色 (Colors), 字体 (Fonts), 动画 (Animation).
 * UI text is localized through the harness `locale` service (zh + en).
 */
import { createElement, Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { getColorGroups } from './color-data.js'
import { getFontGroups } from './font-data.js'
import { getMotionTokens } from './animation-data.js'
import { useCopyToast, useAutoFocus, SearchBar, PillGroup, Group, TokenTable, TokenRow, TokenCell } from './shared.js'
import { ComponentPlayground } from './component-playground.js'

export const inject = ['slots', 'locale']

const ID = 'dsh-design-system'

const ZH = {
  'trigger.label': '设计系统',
  'panel.title': '设计系统',
  'panel.close': '关闭',
  'tab.icons': '图标',
  'tab.colors': '颜色',
  'tab.fonts': '字体',
  'tab.animation': '动画',
  'tab.components': '组件',
  'anim.easing': '缓动函数',
  'anim.duration': '过渡时长',
}
const EN = {
  'trigger.label': 'Design System',
  'panel.title': 'Design System',
  'panel.close': 'Close',
  'tab.icons': 'Icons',
  'tab.colors': 'Colors',
  'tab.fonts': 'Fonts',
  'tab.animation': 'Animation',
  'tab.components': 'Components',
  'anim.easing': 'Easing',
  'anim.duration': 'Duration',
}

/** Inline CSS scoped under a plugin-owned data attribute on the overlay root. */
const CSS = [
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

  /* ── Overlay ── */
  '.dsys-overlay {',
  '  position: fixed; inset: 0; z-index: 90;',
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
  '.dsys-body-nopad {',
  '  padding: 0; display: flex; flex-direction: column;',
  '}',

  /* ── Search ── */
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

  /* ── Pill filters (unified: size filter + sub-tabs) ── */
  '.dsys-pill-group {',
  '  display: flex; gap: 8px; padding-top: 12px; flex-wrap: wrap;',
  '}',
  '.dsys-pill {',
  '  padding: 4px 12px; border: 1px solid var(--dsw-alias-border-l2);',
  '  border-radius: 999px; background: transparent; cursor: pointer;',
  '  font-family: inherit; font-size: 13px; line-height: 20px;',
  '  color: var(--dsw-alias-label-secondary);',
  '}',
  '.dsys-pill:hover {',
  '  background: var(--dsw-alias-interactive-bg-hover);',
  '  color: var(--dsw-alias-label-primary);',
  '}',
  '.dsys-pill-active {',
  '  background: var(--dsw-alias-label-primary);',
  '  color: var(--dsw-alias-bg-layer-2);',
  '  border-color: var(--dsw-alias-label-primary);',
  '}',
  /* Pill group inside a group header loses its top padding so it
     stays vertically aligned with the title text. */
  '.dsys-group-header .dsys-pill-group { padding-top: 0; }',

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

  /* ── Group (unified: colors, fonts, animation) ── */
  '.dsys-group {',
  '  padding-top: 20px;',
  '}',
  '.dsys-group-header {',
  '  display: flex; align-items: center;',
  '  gap: 8px; padding-bottom: 12px;',
  '}',
  '.dsys-group-title {',
  '  font-size: 14px; font-weight: 500; line-height: 22px;',
  '  color: var(--dsw-alias-label-primary);',
  '}',

  /* ── Table (unified: colors, fonts, animation) ── */
  '.dsys-table {',
  '  width: 100%;',
  '}',
  '.dsys-table-header-row {',
  '  display: flex; align-items: center; height: 32px;',
  '  border-bottom: 1px solid var(--dsw-alias-border-l2);',
  '}',
  '.dsys-table-header-text {',
  '  font-size: 12px; line-height: 18px; font-weight: 500;',
  '  color: var(--dsw-alias-label-tertiary);',
  '}',
  '.dsys-table-row {',
  '  display: flex; align-items: center; height: 40px;',
  '  border-bottom: 1px solid var(--dsw-alias-border-l1);',
  '  cursor: pointer; border-radius: 4px;',
  '}',
  '.dsys-table-row:hover {',
  '  background: var(--dsw-alias-interactive-bg-hover);',
  '}',

  /* ── Token name / prop (unified across all tabs) ── */
  '.dsys-token-name {',
  '  font-size: 13px; line-height: 20px;',
  '  color: var(--dsw-alias-label-primary);',
  '  overflow: hidden; white-space: nowrap; text-overflow: ellipsis;',
  '  font-family: var(--ds-font-family-code);',
  '}',
  '.dsys-token-prop {',
  '  font-size: 13px; line-height: 20px;',
  '  color: var(--dsw-alias-label-primary);',
  '  font-family: var(--ds-font-family-code);',
  '  white-space: nowrap;',
  '}',

  /* ── Color tab: per-column widths ── */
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
  '.dsys-color-no-ref {',
  '  font-size: 13px; line-height: 20px;',
  '  color: var(--dsw-alias-label-dimmed);',
  '}',

  /* ── Font tab: per-column widths ── */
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

  /* ── Animation tab: per-column widths ── */
  '.dsys-anim-col-token {',
  '  flex: 1; display: flex; align-items: center; align-self: stretch;',
  '  padding: 0 12px; box-sizing: border-box; min-width: 0;',
  '}',
  '.dsys-anim-col-value {',
  '  flex: none; display: flex; align-items: center; align-self: stretch;',
  '  width: 280px; padding: 0 12px; box-sizing: border-box;',
  '}',

  /* ── Component playground ── */
  '.dsys-cp-root {',
  '  display: flex; flex-direction: column;',
  '  height: 100%; min-height: 0;',
  '}',
  '.dsys-cp-tabs {',
  '  flex: none; display: flex; gap: 0;',
  '  padding: 16px 24px 0; border-bottom: 1px solid var(--dsw-alias-border-l2);',
  '}',
  '.dsys-cp-tab {',
  '  padding: 8px 16px; border: none; background: transparent; cursor: pointer;',
  '  font-family: inherit; font-size: 14px; line-height: 22px;',
  '  color: var(--dsw-alias-label-secondary);',
  '  border-bottom: 2px solid transparent; margin-bottom: -1px;',
  '}',
  '.dsys-cp-tab:hover { color: var(--dsw-alias-label-primary); }',
  '.dsys-cp-tab-active {',
  '  color: var(--dsw-alias-label-primary); border-bottom-color: var(--dsw-alias-label-primary);',
  '}',
  '.dsys-cp-cat {',
  '  padding: 8px 12px 8px 0; font-size: 11px; line-height: 22px;',
  '  color: var(--dsw-alias-label-tertiary); border-bottom: 2px solid transparent;',
  '  margin-bottom: -1px;',
  '}',
  '.dsys-cp-body {',
  '  flex: 1; min-height: 0; display: flex; gap: 0;',
  '}',
  '.dsys-cp-preview {',
  '  flex: 1; min-width: 0; padding: 24px;',
  '  display: flex; align-items: center; justify-content: center;',
  '  background: var(--dsw-specific-sidebar-fill);',
  '  border-right: 1px solid var(--dsw-alias-border-l2);',
  '  overflow: auto;',
  '}',
  '.dsys-cp-preview-inner {',
  '  display: flex; flex-direction: column; align-items: center; gap: 16px;',
  '  padding: 32px;',
  '  max-width: 360px; width: 100%;',
  '}',
  '.dsys-cp-config {',
  '  flex: none; width: 280px; padding: 20px 16px;',
  '  overflow-y: auto;',
  '  display: flex; flex-direction: column; gap: 16px;',
  '}',
  '.dsys-cp-field {',
  '  display: flex; flex-direction: column; gap: 4px;',
  '}',
  '.dsys-cp-field-label {',
  '  font-size: 12px; line-height: 18px; font-weight: 500;',
  '  color: var(--dsw-alias-label-secondary);',
  '}',
  '.dsys-cp-field-select {',
  '  height: 32px; padding: 0 8px; border: 1px solid var(--dsw-alias-border-l2);',
  '  border-radius: 6px; background: var(--dsw-alias-bg-layer-1);',
  '  color: var(--dsw-alias-label-primary); font-family: inherit; font-size: 13px;',
  '  outline: none;',
  '}',
  '.dsys-cp-field-select:focus { border-color: var(--dsw-alias-label-primary); }',
  '.dsys-cp-field-input {',
  '  height: 32px; padding: 0 8px; border: 1px solid var(--dsw-alias-border-l2);',
  '  border-radius: 6px; background: var(--dsw-alias-bg-layer-1);',
  '  color: var(--dsw-alias-label-primary); font-family: inherit; font-size: 13px;',
  '  outline: none;',
  '}',
  '.dsys-cp-field-input:focus { border-color: var(--dsw-alias-label-primary); }',
  '.dsys-cp-toggle-row {',
  '  display: flex; align-items: center; justify-content: space-between;',
  '}',
  '.dsys-cp-toggle {',
  '  width: 36px; height: 20px; padding: 0; border: none;',
  '  border-radius: 999px; cursor: pointer; position: relative;',
  '  background: var(--dsw-alias-border-l2); transition: background .15s ease;',
  '}',
  '.dsys-cp-toggle-on { background: var(--dsw-alias-label-primary); }',
  '.dsys-cp-toggle-knob {',
  '  position: absolute; top: 2px; left: 2px; width: 16px; height: 16px;',
  '  border-radius: 50%; background: #fff; transition: transform .15s ease;',
  '}',
  '.dsys-cp-toggle-on .dsys-cp-toggle-knob { transform: translateX(16px); }',
  '.dsys-cp-config-footer {',
  '  padding-top: 12px; border-top: 1px solid var(--dsw-alias-border-l2);',
  '  margin-top: 4px;',
  '}',
  '.dsys-cp-prompt-copy {',
  '  width: 100%; height: 36px; padding: 0 12px;',
  '  border: 1px solid var(--dsw-alias-border-l2);',
  '  border-radius: 8px; background: var(--dsw-alias-bg-layer-1); cursor: pointer;',
  '  font-family: inherit; font-size: 13px; font-weight: 500;',
  '  color: var(--dsw-alias-label-primary);',
  '  display: flex; align-items: center; justify-content: center;',
  '  transition: background .15s ease, border-color .15s ease;',
  '}',
  '.dsys-cp-prompt-copy:hover {',
  '  background: var(--dsw-alias-interactive-bg-hover);',
  '  border-color: var(--dsw-alias-label-primary);',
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

/** Close icon (14×14). */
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
var IconGlobeOutline14 = require('@deepseek-ai/dsh-client-ui-primitives').IconGlobeOutline14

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
    createElement(IconGlobeOutline14, { size: 16 }),
    wide ? createElement('span', { className: 'dsys-trigger-label' }, t('trigger.label')) : null,
  )
}

/** One icon preview card. */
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

// ── Icons Tab ──────────────────────────────────────────────────────

function IconsTab() {
  var icons = useIcons()
  var [query, setQuery] = useState('')
  var [sizeFilter, setSizeFilter] = useState('all')
  var inputRef = useAutoFocus()
  var { copy, toast } = useCopyToast()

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

  var pillOptions = useMemo(function () {
    var opts = [{ key: 'all', label: '全部 (' + icons.length + ')', active: sizeFilter === 'all' }]
    sizes.forEach(function (sz) {
      var count = icons.filter(function (icon) { return icon.name.match(new RegExp(sz + '$')) }).length
      opts.push({ key: sz, label: sz + 'px (' + count + ')', active: sizeFilter === sz })
    })
    return opts
  }, [icons, sizes, sizeFilter])

  return createElement('span', null,
    createElement(SearchBar, {
      inputRef: inputRef,
      placeholder: '从 ' + icons.length + ' 个图标中搜索',
      query: query,
      onQueryChange: setQuery,
      onCopyFilePath: function () {
        copy('packages/client/ui-primitives/src/icons/index.tsx', '文件路径')
      },
    }),
    createElement(PillGroup, { options: pillOptions, onChange: setSizeFilter }),
    createElement('div', { className: 'dsys-icon-grid' },
      filtered.map(function (icon) {
        return createElement(IconCard, {
          key: icon.name, name: icon.name, displayName: icon.displayName,
          component: icon.component, onCopy: function (n) { copy(n) }, onCopySvg: function () { copy('SVG', 'SVG') },
        })
      }),
    ),
    toast,
  )
}

// ── Colors Tab ─────────────────────────────────────────────────────

function ColorsTab() {
  var groups = useMemo(function () { return getColorGroups() }, [])
  var [query, setQuery] = useState('')
  var [schemeMap, setSchemeMap] = useState({})
  var inputRef = useAutoFocus()
  var { copy, toast } = useCopyToast()

  var totalTokens = useMemo(function () {
    var count = 0
    groups.forEach(function (g) { count += g.tokens.length })
    return count
  }, [groups])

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

  var lowerQuery = query.toLowerCase()

  var filteredGroups = groups.map(function (group) {
    if (!query) return { group: group, tokens: group.tokens }
    var matchedTokens = group.tokens.filter(function (token) {
      if (token.name.toLowerCase().indexOf(lowerQuery) !== -1) return true
      if (token.light.ref && token.light.ref.toLowerCase().indexOf(lowerQuery) !== -1) return true
      if (token.dark.ref && token.dark.ref.toLowerCase().indexOf(lowerQuery) !== -1) return true
      if (token.displayName.toLowerCase().indexOf(lowerQuery) !== -1) return true
      return false
    })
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
    createElement(SearchBar, {
      inputRef: inputRef,
      placeholder: '从 ' + totalTokens + ' 个语义 Token 中搜索',
      query: query,
      onQueryChange: setQuery,
      onCopyFilePath: function () {
        copy('packages/client/ui-theme/src/styles/design-platform.css', '文件路径')
      },
    }),
    createElement('div', null,
      filteredGroups.map(function (gt) {
        return createElement(ColorGroup, {
          key: gt.group.id,
          group: gt.group,
          tokens: gt.tokens,
          scheme: getScheme(gt.group.id),
          onSchemeChange: function (s) { setScheme(gt.group.id, s) },
          onCopy: function (val, label) { copy(val, label) },
        })
      }),
    ),
    toast,
  )
}

/** One color group: title + light/dark sub-tabs + 3-column table. */
function ColorGroup({ group, tokens, scheme, onSchemeChange, onCopy }) {
  var subTabs = [
    { key: 'light', label: '亮色', active: scheme === 'light' },
    { key: 'dark', label: '暗色', active: scheme === 'dark' },
  ]

  var columns = [
    { key: 'token', label: 'Token', className: 'dsys-color-col-swatch' },
    { key: 'ref', label: '静态 Token', className: 'dsys-color-col-ref' },
    { key: 'value', label: '色值', className: 'dsys-color-col-value' },
  ]

  return createElement(Group, {
    title: group.label.zh,
    headerRight: createElement(PillGroup, { options: subTabs, onChange: onSchemeChange }),
  },
    createElement(TokenTable, { columns: columns },
      tokens.map(function (token) {
        var data = scheme === 'dark' ? token.dark : token.light
        return createElement(TokenRow, {
          key: token.name,
          title: token.name,
          onCopy: function (val) { onCopy(val, val) },
        },
          createElement(TokenCell, { className: 'dsys-color-col-swatch', dataCol: token.name },
            createElement('span', { className: 'dsys-color-swatch', style: { background: data.value } }),
            createElement('span', { className: 'dsys-token-name' }, token.displayName),
          ),
          createElement(TokenCell, { className: 'dsys-color-col-ref', dataCol: data.ref || '' },
            data.ref
              ? [
                  createElement('span', { key: 's', className: 'dsys-color-swatch', style: { background: data.value } }),
                  createElement('span', { key: 'n', className: 'dsys-token-name' }, data.ref),
                ]
              : createElement('span', { className: 'dsys-color-no-ref' }, '\u2014'),
          ),
          createElement(TokenCell, { className: 'dsys-color-col-value', dataCol: data.value },
            createElement('span', { className: 'dsys-token-prop', style: { textTransform: 'uppercase' } }, data.value),
          ),
        )
      }),
    ),
  )
}

// ── Fonts Tab ──────────────────────────────────────────────────────

function FontsTab() {
  var groups = useMemo(function () { return getFontGroups() }, [])
  var [query, setQuery] = useState('')
  var inputRef = useAutoFocus()
  var { copy, toast } = useCopyToast()

  var totalTokens = useMemo(function () {
    var count = 0
    groups.forEach(function (g) { count += g.tokens.length })
    return count
  }, [groups])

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
    createElement(SearchBar, {
      inputRef: inputRef,
      placeholder: '从 ' + totalTokens + ' 个字体 Token 中搜索',
      query: query,
      onQueryChange: setQuery,
      onCopyFilePath: function () {
        copy('packages/client/ui-theme/src/styles/gradient-shadow-text.css', '文件路径')
      },
    }),
    createElement('div', null,
      filteredGroups.map(function (gt) {
        return createElement(FontGroup, {
          key: gt.group.id,
          group: gt.group,
          tokens: gt.tokens,
          onCopy: function (val) { copy(val) },
        })
      }),
    ),
    toast,
  )
}

/** One font group: title + 4-column table. */
function FontGroup({ group, tokens, onCopy }) {
  var columns = [
    { key: 'token', label: 'Token', className: 'dsys-font-col-token' },
    { key: 'size', label: 'Size', className: 'dsys-font-col-size' },
    { key: 'weight', label: 'Weight', className: 'dsys-font-col-weight' },
    { key: 'leading', label: 'Line Height', className: 'dsys-font-col-leading' },
  ]

  return createElement(Group, { title: group.label.zh },
    createElement(TokenTable, { columns: columns },
      tokens.map(function (token) {
        return createElement(TokenRow, {
          key: token.name,
          title: token.name,
          onCopy: onCopy,
        },
          createElement(TokenCell, { className: 'dsys-font-col-token', dataCol: token.name },
            createElement('span', { className: 'dsys-token-name' }, token.displayName),
          ),
          createElement(TokenCell, { className: 'dsys-font-col-size', dataCol: token.size },
            createElement('span', { className: 'dsys-token-prop' }, token.size),
          ),
          createElement(TokenCell, { className: 'dsys-font-col-weight', dataCol: token.weight },
            createElement('span', { className: 'dsys-token-prop' }, token.weight),
          ),
          createElement(TokenCell, { className: 'dsys-font-col-leading', dataCol: token.lineHeight },
            createElement('span', { className: 'dsys-token-prop' }, token.lineHeight),
          ),
        )
      }),
    ),
  )
}

// ── Animation Tab ──────────────────────────────────────────────────

function AnimationTab() {
  var tokens = useMemo(function () { return getMotionTokens() }, [])
  var [query, setQuery] = useState('')
  var inputRef = useAutoFocus()
  var { copy, toast } = useCopyToast()

  var lowerQuery = query.toLowerCase()

  var easingTokens = tokens.filter(function (t) {
    if (t.category !== 'easing') return false
    if (query && t.name.toLowerCase().indexOf(lowerQuery) === -1) return false
    return true
  })

  var durationTokens = tokens.filter(function (t) {
    if (t.category !== 'duration') return false
    if (query && t.name.toLowerCase().indexOf(lowerQuery) === -1) return false
    return true
  })

  return createElement('span', null,
    createElement(SearchBar, {
      inputRef: inputRef,
      placeholder: '从 ' + tokens.length + ' 个动画 Token 中搜索',
      query: query,
      onQueryChange: setQuery,
      onCopyFilePath: function () {
        copy('packages/client/ui-theme/src/styles/base.css', '文件路径')
      },
    }),

    easingTokens.length > 0 ? createElement(AnimGroup, {
      key: 'easing',
      title: '缓动函数',
      tokens: easingTokens,
      onCopy: function (val) { copy(val) },
    }) : null,

    durationTokens.length > 0 ? createElement(AnimGroup, {
      key: 'duration',
      title: '过渡时长',
      tokens: durationTokens,
      onCopy: function (val) { copy(val) },
    }) : null,

    toast,
  )
}

/** One group of animation tokens: title + 2-column table. */
function AnimGroup({ title, tokens, onCopy }) {
  var columns = [
    { key: 'token', label: 'Token', className: 'dsys-anim-col-token' },
    { key: 'value', label: 'Value', className: 'dsys-anim-col-value' },
  ]

  return createElement(Group, { title: title },
    createElement(TokenTable, { columns: columns },
      tokens.map(function (token) {
        return createElement(TokenRow, {
          key: token.name,
          title: token.name,
          onCopy: onCopy,
        },
          createElement(TokenCell, { className: 'dsys-anim-col-token', dataCol: token.name },
            createElement('span', { className: 'dsys-token-name' }, token.displayName),
          ),
          createElement(TokenCell, { className: 'dsys-anim-col-value', dataCol: token.value },
            createElement('span', { className: 'dsys-token-prop' }, token.value),
          ),
        )
      }),
    ),
  )
}

// ── Panel shell ────────────────────────────────────────────────────

/** Tab bar row. */
function TabBar({ activeTab, onSelect, t }) {
  var tabs = [
    { id: 'icons', label: t('tab.icons') },
    { id: 'colors', label: t('tab.colors') },
    { id: 'fonts', label: t('tab.fonts') },
    { id: 'animation', label: t('tab.animation') },
    { id: 'components', label: t('tab.components') },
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
      createElement('div', { className: 'dsys-body' + (activeTab === 'components' ? ' dsys-body-nopad' : '') },
        activeTab === 'icons' ? createElement(IconsTab) :
        activeTab === 'colors' ? createElement(ColorsTab) :
        activeTab === 'fonts' ? createElement(FontsTab) :
        activeTab === 'animation' ? createElement(AnimationTab) :
        activeTab === 'components' ? createElement(ComponentPlayground) :
        null,
      ),
    ),
  )
}

// ── Entry point ────────────────────────────────────────────────────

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

    return createElement(Fragment, null,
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