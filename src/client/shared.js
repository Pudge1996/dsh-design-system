/**
 * shared.js —共用 React 组件和 hooks，消除各 Tab 间的重复代码。
 *
 *   useCopyToast()   → { copy, toast }  一键复制 + Toast 反馈
 *   useAutoFocus()   → inputRef         自动聚焦的 input ref
 *   SearchBar        → 搜索输入框 + "复制文件路径" 按钮
 *   PillGroup        → 筛选药丸按钮组
 *   Group            → 分组标题容器
 *   TokenTable       → 通用 Token 表格（表头 + 行容器）
 *   TokenRow         → 可点击的表格行（data-col 复制）
 *   TokenCell        → 表格单元格
 */

import { createElement, useCallback, useEffect, useRef, useState } from 'react'
import { Toast } from '@deepseek-ai/dsh-client-ui-primitives'

// ── hooks ──────────────────────────────────────────────────────────

/**
 * 复制到剪贴板并显示 Toast 反馈。
 * @returns {{ copy: (text: string, label?: string) => void, toast: ReactElement|null }}
 */
export function useCopyToast() {
  var [copied, setCopied] = useState(null)

  var copy = useCallback(function (text, label) {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(text)
    }
    setCopied({ label: label !== undefined ? label : text, key: Date.now() })
  }, [])

  var toast = copied !== null
    ? createElement(Toast, {
        key: copied.key,
        text: '已复制 ' + copied.label,
        onDone: function () { setCopied(null) },
      })
    : null

  return { copy: copy, toast: toast }
}

/**
 * 创建一个自动聚焦的 input ref。
 * @returns {React.RefObject}
 */
export function useAutoFocus() {
  var ref = useRef(null)
  useEffect(function () {
    if (ref.current) ref.current.focus()
  }, [])
  return ref
}

// ── components ─────────────────────────────────────────────────────

/**
 * 搜索栏：输入框 + "复制文件路径" 按钮。
 */
export function SearchBar({ inputRef, placeholder, query, onQueryChange, onCopyFilePath }) {
  return createElement('div', { className: 'dsys-search' },
    createElement('input', {
      ref: inputRef,
      className: 'dsys-search-input',
      type: 'text',
      placeholder: placeholder,
      value: query,
      onInput: function (e) { onQueryChange(e.target.value) },
    }),
    createElement('button', {
      type: 'button',
      className: 'dsys-search-copy-btn',
      onClick: onCopyFilePath,
    }, '复制文件路径'),
  )
}

/**
 * 筛选药丸按钮组。
 * @param {{ options: Array<{key: string, label: string, active: boolean}>, onChange: (key: string) => void }}
 */
export function PillGroup({ options, onChange }) {
  return createElement('div', { className: 'dsys-pill-group' },
    options.map(function (opt) {
      return createElement('button', {
        key: opt.key,
        type: 'button',
        className: 'dsys-pill' + (opt.active ? ' dsys-pill-active' : ''),
        onClick: function () { onChange(opt.key) },
      }, opt.label)
    }),
  )
}

/**
 * 分组标题容器。
 * @param {{ title: string, headerRight?: ReactNode, children?: ReactNode }}
 */
export function Group({ title, headerRight, children }) {
  return createElement('div', { className: 'dsys-group' },
    createElement('div', { className: 'dsys-group-header' },
      createElement('span', { className: 'dsys-group-title' }, title),
      headerRight || null,
    ),
    children,
  )
}

/**
 * 通用 Token 表格：渲染表头行 + 数据行容器。
 * @param {{ columns: Array<{key: string, label: string, className: string}>, children?: ReactNode }}
 */
export function TokenTable({ columns, children }) {
  return createElement('div', { className: 'dsys-table' },
    createElement('div', { className: 'dsys-table-header-row' },
      columns.map(function (col) {
        return createElement('div', { key: col.key, className: col.className },
          createElement('span', { className: 'dsys-table-header-text' }, col.label),
        )
      }),
    ),
    children,
  )
}

/**
 * 可点击的表格行 — 点击任意 data-col 单元格时复制其值。
 * @param {{ title?: string, onCopy: (val: string) => void, children?: ReactNode }}
 */
export function TokenRow({ title, onCopy, children }) {
  return createElement('div', {
    className: 'dsys-table-row',
    title: title,
    onClick: function (e) {
      var col = e.target.closest('[data-col]')
      if (!col) return
      var val = col.getAttribute('data-col')
      if (!val) return
      onCopy(val)
    },
  }, children)
}

/**
 * 表格单元格。
 * @param {{ dataCol?: string, className?: string, children?: ReactNode }}
 */
export function TokenCell({ dataCol, className, children }) {
  return createElement('div', {
    className: className,
    'data-col': dataCol,
  }, children)
}