/**
 * Component manifest for the "组件" (Components) tab.
 * Each entry describes one primitives component and its configurable props.
 *
 * @typedef {{ name: string, label: string, type: string, default?: *, options?: {value:*,label:string}[], content?: boolean }} PropDef
 * @typedef {{ name: string, label: string, category: string, props: PropDef[] }} ComponentManifest
 */

/** Icon choices for icon-select props. `none` means no icon. */
const ICON_OPTIONS = [
  { value: 'none', label: '无图标' },
  { value: 'IconThinkOutline14', label: 'IconThinkOutline14' },
  { value: 'IconSearchOutline16', label: 'IconSearchOutline16' },
  { value: 'IconSettingsOutline14', label: 'IconSettingsOutline14' },
  { value: 'IconEditOutline16', label: 'IconEditOutline16' },
  { value: 'IconPlusOutline16', label: 'IconPlusOutline16' },
  { value: 'IconTrashOutline16', label: 'IconTrashOutline16' },
  { value: 'IconCopyOutline16', label: 'IconCopyOutline16' },
  { value: 'IconCheckOutline16', label: 'IconCheckOutline16' },
  { value: 'IconWarningOutline16', label: 'IconWarningOutline16' },
]

/** @type {ComponentManifest[]} */
export const COMPONENT_MANIFESTS = [
  // ── Basic controls ──
  {
    name: 'Button',
    label: 'Button',
    category: 'basic',
    props: [
      { name: 'variant', label: '变体', type: 'select', options: [
        { value: 'ghost', label: 'ghost (默认)' },
        { value: 'primary', label: 'primary' },
        { value: 'outline', label: 'outline' },
        { value: 'toolbar', label: 'toolbar' },
      ], default: 'ghost' },
      { name: 'size', label: '尺寸', type: 'select', options: [
        { value: 'md', label: 'md (默认)' },
        { value: 'sm', label: 'sm' },
      ], default: 'md' },
      { name: 'icon', label: '图标', type: 'icon', options: ICON_OPTIONS, default: 'none' },
      { name: 'children', label: '文本', type: 'text', default: '按钮' },
      { name: 'disabled', label: '禁用', type: 'boolean', default: false },
    ],
  },
  {
    name: 'Input',
    label: 'Input',
    category: 'basic',
    props: [
      { name: 'placeholder', label: '占位符', type: 'text', default: '请输入内容' },
      { name: 'icon', label: '图标', type: 'icon', options: ICON_OPTIONS, default: 'none' },
      { name: 'disabled', label: '禁用', type: 'boolean', default: false },
    ],
  },
  {
    name: 'Pill',
    label: 'Pill',
    category: 'basic',
    props: [
      { name: 'children', label: '文本', type: 'text', default: '标签' },
      { name: 'active', label: '激活', type: 'boolean', default: false },
      { name: 'interactive', label: '交互模式 (onClick)', type: 'boolean', default: false, playgroundOnly: true },
    ],
  },
  {
    name: 'StateDot',
    label: 'StateDot',
    category: 'basic',
    props: [
      { name: 'state', label: '状态', type: 'select', options: [
        { value: 'done', label: 'done (完成)' },
        { value: 'warning', label: 'warning (警告)' },
        { value: 'ongoing', label: 'ongoing (进行中)' },
        { value: 'error', label: 'error (错误)' },
      ], default: 'done' },
      { name: 'size', label: '尺寸 (px)', type: 'number', default: 10 },
    ],
  },
  {
    name: 'DisclosureRow',
    label: 'DisclosureRow',
    category: 'basic',
    props: [
      { name: 'icon', label: '图标', type: 'icon', options: ICON_OPTIONS, default: 'IconSettingsOutline14' },
      { name: 'title', label: '标题', type: 'text', default: '可折叠行' },
      { name: 'expandable', label: '可展开', type: 'boolean', default: true },
      { name: 'expandOnRowClick', label: '整行点击展开', type: 'boolean', default: false },
      { name: 'previewChevron', label: '悬停显示箭头', type: 'boolean', default: true },
      { name: 'keepContentWhenOpen', label: '展开时保留折叠内容', type: 'boolean', default: false },
      { name: 'collapsedContent', label: '折叠内容', type: 'text', default: '收起状态' },
      { name: 'children', label: '展开内容', type: 'text', default: '展开后的详细内容' },
    ],
  },

  // ── Overlays ──
  {
    name: 'Modal',
    label: 'Modal',
    category: 'overlay',
    props: [
      { name: 'title', label: '标题', type: 'text', default: '弹窗标题' },
      { name: 'description', label: '描述', type: 'text', default: '这是一段描述文字' },
      { name: 'children', label: '内容', type: 'text', default: '弹窗主体内容区域' },
      { name: 'headless', label: '无头模式', type: 'boolean', default: false },
      { name: 'closeLabel', label: '关闭按钮标签', type: 'text', default: '关闭' },
      { name: 'footer', label: '底部操作区 (预设)', type: 'boolean', default: true, playgroundOnly: true },
    ],
  },
  {
    name: 'Toast',
    label: 'Toast',
    category: 'overlay',
    props: [
      { name: 'text', label: '文本', type: 'text', default: '操作成功' },
      { name: 'icon', label: '图标', type: 'icon', options: ICON_OPTIONS, default: 'none' },
    ],
  },
  {
    name: 'Tooltip',
    label: 'Tooltip',
    category: 'overlay',
    props: [
      { name: 'label', label: '提示文本', type: 'text', default: '这是一个提示' },
      { name: 'side', label: '方向', type: 'select', options: [
        { value: 'right', label: 'right (右侧)' },
        { value: 'bottom', label: 'bottom (下方)' },
        { value: 'top', label: 'top (上方)' },
      ], default: 'right' },
      { name: 'delayMs', label: '延迟 (ms)', type: 'number', default: 0 },
      { name: 'maxWidth', label: '最大宽度 (px, 留空=不限制)', type: 'number', default: null },
      { name: 'disabled', label: '禁用', type: 'boolean', default: false },
    ],
  },
  {
    name: 'HoverCard',
    label: 'HoverCard',
    category: 'overlay',
    props: [
      { name: 'content', label: '卡片内容', type: 'text', default: '悬停卡片内容' },
      { name: 'openDelayMs', label: '打开延迟 (ms)', type: 'number', default: 500 },
      { name: 'disabled', label: '禁用', type: 'boolean', default: false },
      { name: 'copyText', label: '可复制文本', type: 'text', default: '' },
      { name: 'copyLabel', label: '复制按钮标签', type: 'text', default: '复制' },
      { name: 'copiedLabel', label: '复制成功标签', type: 'text', default: '复制成功' },
    ],
  },
  {
    name: 'Menu',
    label: 'Menu',
    category: 'overlay',
    props: [
      { name: 'align', label: '对齐', type: 'select', options: [
        { value: 'start', label: 'start (左对齐)' },
        { value: 'end', label: 'end (右对齐)' },
      ], default: 'start' },
      { name: 'side', label: '方向', type: 'select', options: [
        { value: 'bottom', label: 'bottom (下方)' },
        { value: 'top', label: 'top (上方)' },
        { value: 'right', label: 'right (右侧)' },
      ], default: 'bottom' },
      { name: 'dense', label: '紧凑行高', type: 'boolean', default: false },
      { name: 'compact', label: '紧凑字体', type: 'boolean', default: false },
      { name: 'portal', label: 'Portal 到 body', type: 'boolean', default: false },
      { name: 'closeOnPointerLeave', label: '鼠标离开关闭', type: 'boolean', default: false },
    ],
  },
]

/** Default menu items for the Menu demo. */
export const DEMO_MENU_ITEMS = [
  { id: 'item1', label: '选项一' },
  { id: 'item2', label: '选项二' },
  { type: 'separator', id: 'sep1' },
  { id: 'item3', label: '选项三', danger: true },
  { id: 'item4', label: '选项四', disabled: true },
]