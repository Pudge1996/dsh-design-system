/**
 * Component playground: interactive preview + prop config.
 * Renders a left/right split layout: preview on the left, prop controls on the
 * right.
 *
 * CSS is in the main index.js stylesheet (dsys-cp-* classes).
 */
import { createElement, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { COMPONENT_MANIFESTS, DEMO_MENU_ITEMS } from './component-data.js'

// ── Helpers ─────────────────────────────────────────────────────────────────

var primitives = require('@deepseek-ai/dsh-client-ui-primitives')

/** Resolve an icon name string to the actual React element, or null for 'none'. */
function resolveIcon(iconName) {
  if (!iconName || iconName === 'none') return null
  var IconComponent = primitives[iconName]
  if (typeof IconComponent === 'function') return createElement(IconComponent, { size: 16 })
  return null
}

function findManifest(name) {
  return COMPONENT_MANIFESTS.find(function (m) { return m.name === name })
}

/** Compute initial prop values from a manifest. */
function defaultProps(manifest) {
  var result = {}
  manifest.props.forEach(function (p) {
    result[p.name] = p.default
  })
  return result
}

// ── Config field components ─────────────────────────────────────────────────

function SelectField(_a) {
  var label = _a.label, value = _a.value, options = _a.options, onChange = _a.onChange
  return createElement('label', { className: 'dsys-cp-field' },
    createElement('span', { className: 'dsys-cp-field-label' }, label),
    createElement('select', {
      className: 'dsys-cp-field-select',
      value: String(value),
      onChange: function (e) { onChange(e.target.value) },
    },
      options.map(function (opt) {
        return createElement('option', { key: String(opt.value), value: String(opt.value) }, opt.label)
      }),
    ),
  )
}

function TextField(_a) {
  var label = _a.label, value = _a.value, onChange = _a.onChange
  return createElement('label', { className: 'dsys-cp-field' },
    createElement('span', { className: 'dsys-cp-field-label' }, label),
    createElement('input', {
      className: 'dsys-cp-field-input',
      type: 'text',
      value: String(value),
      onInput: function (e) { onChange(e.target.value) },
    }),
  )
}

function NumberField(_a) {
  var label = _a.label, value = _a.value, onChange = _a.onChange
  return createElement('label', { className: 'dsys-cp-field' },
    createElement('span', { className: 'dsys-cp-field-label' }, label),
    createElement('input', {
      className: 'dsys-cp-field-input',
      type: 'number',
      value: value === null || value === undefined ? '' : value,
      onInput: function (e) { onChange(e.target.value === '' ? null : Number(e.target.value)) },
    }),
  )
}

function ToggleField(_a) {
  var label = _a.label, value = _a.value, onChange = _a.onChange
  return createElement('label', { className: 'dsys-cp-field' },
    createElement('div', { className: 'dsys-cp-toggle-row' },
      createElement('span', { className: 'dsys-cp-field-label' }, label),
      createElement('button', {
        type: 'button',
        className: 'dsys-cp-toggle' + (value ? ' dsys-cp-toggle-on' : ''),
        onClick: function () { onChange(!value) },
        'aria-pressed': value ? 'true' : 'false',
      },
        createElement('span', { className: 'dsys-cp-toggle-knob' }),
      ),
    ),
  )
}

function ConfigField(_a) {
  var prop = _a.prop, value = _a.value, onChange = _a.onChange
  if (prop.type === 'select' || prop.type === 'icon') {
    return createElement(SelectField, { label: prop.label, value: value, options: prop.options, onChange: onChange })
  }
  if (prop.type === 'boolean') {
    return createElement(ToggleField, { label: prop.label, value: value, onChange: onChange })
  }
  if (prop.type === 'number') {
    return createElement(NumberField, { label: prop.label, value: value, onChange: onChange })
  }
  return createElement(TextField, { label: prop.label, value: value, onChange: onChange })
}

// ── Preview helpers for each component ──────────────────────────────────────

function PreviewButton(props) {
  var icon = resolveIcon(props.icon)
  return createElement(primitives.Button, {
    variant: props.variant,
    size: props.size,
    icon: icon,
    disabled: props.disabled,
  }, props.children)
}

function PreviewInput(props) {
  var icon = resolveIcon(props.icon)
  return createElement(primitives.Input, {
    placeholder: props.placeholder,
    icon: icon,
    disabled: props.disabled,
  })
}

function PreviewPill(props) {
  return createElement(primitives.Pill, {
    active: props.active,
    onClick: props.interactive ? function () {} : undefined,
  }, props.children)
}

function PreviewStateDot(props) {
  return createElement(primitives.StateDot, { state: props.state, size: props.size })
}

function PreviewDisclosureRow(props) {
  var _b = useState(false), open = _b[0], setOpen = _b[1]
  var icon = resolveIcon(props.icon)

  return createElement(primitives.DisclosureRow, {
    icon: icon,
    title: props.title,
    open: open,
    expandable: props.expandable,
    onToggle: function () { setOpen(function (o) { return !o }) },
    expandOnRowClick: props.expandOnRowClick,
    previewChevron: props.previewChevron,
    keepContentWhenOpen: props.keepContentWhenOpen,
    collapsedContent: props.collapsedContent || undefined,
    children: props.children || undefined,
  })
}

function PreviewModal(props) {
  var _c = useState(false), open = _c[0], setOpen = _c[1]
  return createElement('span', null,
    createElement(primitives.Button, {
      variant: 'primary',
      onClick: function () { setOpen(true) },
    }, '打开弹窗'),
    createElement(primitives.Modal, {
      open: open,
      onClose: function () { setOpen(false) },
      title: props.title,
      description: props.description,
      closeLabel: props.closeLabel,
      headless: props.headless,
      children: props.children || undefined,
      footer: props.footer ? createElement('div', { style: { display: 'flex', gap: '8px', justifyContent: 'flex-end' } },
        createElement(primitives.Button, { variant: 'outline', onClick: function () { setOpen(false) } }, '取消'),
        createElement(primitives.Button, { variant: 'primary', onClick: function () { setOpen(false) } }, '确认'),
      ) : undefined,
    }),
  )
}

function PreviewToast(props) {
  var _d = useState(0), key = _d[0], setKey = _d[1]
  var icon = resolveIcon(props.icon)
  return createElement('span', null,
    createElement(primitives.Button, {
      variant: 'outline',
      onClick: function () { setKey(function (k) { return k + 1 }) },
    }, '显示 Toast'),
    key > 0 ? createElement(primitives.Toast, {
      key: key,
      text: props.text,
      icon: icon,
      onDone: function () {},
    }) : null,
  )
}

function PreviewTooltip(props) {
  return createElement(primitives.Tooltip, {
    label: props.label,
    side: props.side,
    delayMs: props.delayMs,
    maxWidth: props.maxWidth === null || props.maxWidth === undefined ? undefined : props.maxWidth,
    disabled: props.disabled,
  },
    createElement('span', {
      style: {
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        width: '80px', height: '32px', borderRadius: '8px',
        border: '1px dashed var(--dsw-alias-border-l2)',
        fontSize: '13px', color: 'var(--dsw-alias-label-secondary)', cursor: 'pointer',
        userSelect: 'none',
      },
    }, '悬停我'),
  )
}

function PreviewHoverCard(props) {
  return createElement(primitives.HoverCard, {
    anchor: createElement('span', {
      style: {
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        width: '100px', height: '36px', borderRadius: '8px',
        border: '1px dashed var(--dsw-alias-border-l2)',
        fontSize: '13px', color: 'var(--dsw-alias-label-secondary)', cursor: 'pointer',
        userSelect: 'none',
      },
    }, '悬停我'),
    content: props.content,
    openDelayMs: props.openDelayMs,
    disabled: props.disabled,
    copyText: props.copyText === '' ? undefined : props.copyText,
    copyLabel: props.copyLabel === '' ? undefined : props.copyLabel,
    copiedLabel: props.copiedLabel === '' ? undefined : props.copiedLabel,
  })
}

function PreviewMenu(props) {
  var _e = useState(false), open = _e[0], setOpen = _e[1]
  var _f = useState(null), selectedId = _f[0], setSelectedId = _f[1]

  return createElement(primitives.Menu, {
    open: open,
    anchor: createElement(primitives.Button, {
      variant: 'outline',
      onClick: function () { setOpen(function (o) { return !o }) },
    }, '打开菜单'),
    items: DEMO_MENU_ITEMS,
    selectedId: selectedId,
    onSelect: function (id) { setSelectedId(id); setOpen(false) },
    onClose: function () { setOpen(false) },
    align: props.align,
    side: props.side,
    dense: props.dense,
    compact: props.compact,
    portal: props.portal,
    closeOnPointerLeave: props.closeOnPointerLeave,
  })
}

var PREVIEW_MAP = {
  Button: PreviewButton,
  Input: PreviewInput,
  Pill: PreviewPill,
  StateDot: PreviewStateDot,
  DisclosureRow: PreviewDisclosureRow,
  Modal: PreviewModal,
  Toast: PreviewToast,
  Tooltip: PreviewTooltip,
  HoverCard: PreviewHoverCard,
  Menu: PreviewMenu,
}

// ── Main playground component ───────────────────────────────────────────────

export function ComponentPlayground() {
  var _g = useState(COMPONENT_MANIFESTS[0].name), activeName = _g[0], setActiveName = _g[1]
  var manifest = useMemo(function () { return findManifest(activeName) }, [activeName])

  var _h = useState(function () { return defaultProps(manifest) }), props = _h[0], setProps = _h[1]
  var _j = useState(false), promptCopied = _j[0], setPromptCopied = _j[1]

  // Reset props when switching components
  var prevNameRef = useRef(activeName)
  useEffect(function () {
    if (prevNameRef.current !== activeName) {
      prevNameRef.current = activeName
      setProps(defaultProps(findManifest(activeName)))
    }
  }, [activeName])

  var setProp = useCallback(function (name, value) {
    setProps(function (prev) {
      var next = {}
      for (var k in prev) next[k] = prev[k]
      next[name] = value
      return next
    })
  }, [])

  /**
   * Build a prompt snippet that tells AI how to import and use this component.
   * The intent is copy → paste into an AI chat → the AI knows which module to
   * import from and which component name to use, without props details.
   */
  var promptText = useMemo(function () {
    return (
      '使用 @deepseek-ai/dsh-client-ui-primitives 中的 ' + activeName + ' 组件'
    )
  }, [activeName])

  var copyPrompt = useCallback(function () {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(promptText)
    }
    setPromptCopied(true)
    setTimeout(function () { setPromptCopied(false) }, 1500)
  }, [promptText])

  var PreviewComponent = PREVIEW_MAP[activeName]

  // Group manifests by category
  var categories = useMemo(function () {
    var cats = []
    COMPONENT_MANIFESTS.forEach(function (m) {
      var found = cats.find(function (c) { return c.key === m.category })
      if (!found) {
        found = { key: m.category, label: m.category === 'basic' ? '基础控件' : '弹层/浮层', items: [] }
        cats.push(found)
      }
      found.items.push(m)
    })
    return cats
  }, [])

  return createElement('div', { className: 'dsys-cp-root' },
    // ── selector tabs ──
    createElement('div', { className: 'dsys-cp-tabs' },
      categories.map(function (cat) {
        return createElement('span', { key: cat.key },
          createElement('span', { className: 'dsys-cp-cat' }, cat.label),
          cat.items.map(function (m) {
            var active = m.name === activeName
            return createElement('button', {
              key: m.name,
              type: 'button',
              className: 'dsys-cp-tab' + (active ? ' dsys-cp-tab-active' : ''),
              onClick: function () { setActiveName(m.name) },
            }, m.label)
          }),
        )
      }),
    ),
    // ── body: preview + config ──
    createElement('div', { className: 'dsys-cp-body' },
      createElement('div', { className: 'dsys-cp-preview' },
        createElement('div', { className: 'dsys-cp-preview-inner' },
          PreviewComponent ? createElement(PreviewComponent, props) : null,
        ),
      ),
      createElement('div', { className: 'dsys-cp-config' },
        manifest.props.map(function (prop) {
          return createElement(ConfigField, {
            key: prop.name,
            prop: prop,
            value: props[prop.name],
            onChange: function (v) { setProp(prop.name, v) },
          })
        }),
        createElement('div', { className: 'dsys-cp-config-footer' },
          createElement('button', {
            type: 'button',
            className: 'dsys-cp-prompt-copy',
            onClick: copyPrompt,
          }, promptCopied ? '已复制 ✓' : '复制组件引用提示'),
        ),
      ),
    ),
  )
}