window.__ModuleLoader__.load({
	id: "dsh-design-system",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		let react = require("react");
		let _deepseek_ai_dsh_client_ui_primitives = require("@deepseek-ai/dsh-client-ui-primitives");
		//#region src/client/color-data.js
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
		var GROUP_LABELS$1 = {
			bg: {
				zh: "背景",
				en: "Background"
			},
			border: {
				zh: "边框",
				en: "Border"
			},
			brand: {
				zh: "品牌",
				en: "Brand"
			},
			button: {
				zh: "按钮",
				en: "Button"
			},
			interactive: {
				zh: "交互",
				en: "Interactive"
			},
			label: {
				zh: "文本",
				en: "Text"
			},
			markdown: {
				zh: "Markdown",
				en: "Markdown"
			},
			scrollbar: {
				zh: "滚动条",
				en: "Scrollbar"
			},
			state: {
				zh: "状态",
				en: "State"
			},
			toast: {
				zh: "Toast",
				en: "Toast"
			},
			tooltip: {
				zh: "Tooltip",
				en: "Tooltip"
			},
			specific: {
				zh: "场景",
				en: "Specific"
			}
		};
		var GROUP_ORDER$1 = [
			"bg",
			"border",
			"brand",
			"button",
			"interactive",
			"label",
			"markdown",
			"scrollbar",
			"state",
			"toast",
			"tooltip",
			"specific"
		];
		var cachedGroups$1 = null;
		/**
		* Return the parsed semantic-token groups (cached after first call).
		* @returns {Array<{id: string, label: {zh: string, en: string}, tokens: Array}>}
		*/
		function getColorGroups() {
			if (cachedGroups$1) return cachedGroups$1;
			cachedGroups$1 = parseFromDOM$2();
			return cachedGroups$1;
		}
		function parseFromDOM$2() {
			if (typeof document === "undefined") return [];
			var style = document.querySelector("style[data-plugin-css$=\"design-platform.css\"]");
			if (!style) return [];
			return parseCSS$2(style.textContent);
		}
		function parseCSS$2(css) {
			var lightAliases = extractAliasBlock(css, false);
			var darkAliases = extractAliasBlock(css, true);
			var allNames = Object.create(null);
			var k;
			for (k in lightAliases) allNames[k] = true;
			for (k in darkAliases) allNames[k] = true;
			var groupMap = Object.create(null);
			for (k in allNames) {
				var g = getGroup(k);
				if (!groupMap[g]) groupMap[g] = [];
				groupMap[g].push(k);
			}
			var body = document.body;
			var computed = getComputedStyle(body);
			var groups = [];
			for (var gi = 0; gi < GROUP_ORDER$1.length; gi++) {
				var groupId = GROUP_ORDER$1[gi];
				var names = groupMap[groupId];
				if (!names || names.length === 0) continue;
				names.sort();
				var tokens = [];
				for (var ni = 0; ni < names.length; ni++) {
					var name = names[ni];
					var lightRaw = lightAliases[name] || "";
					var darkRaw = darkAliases[name] || "";
					var lightRef = resolveRef(lightRaw, lightAliases);
					var darkRef = resolveRef(darkRaw, darkAliases);
					var activeValue = computed.getPropertyValue(name).trim();
					var lightValue;
					var darkValue;
					if (lightRef) {
						var staticName = "--dsw-static-" + lightRef;
						lightValue = rgbToHex(computed.getPropertyValue(staticName).trim() || activeValue);
					} else lightValue = rgbToHex(lightRaw);
					if (darkRef) {
						var staticName = "--dsw-static-" + darkRef;
						darkValue = rgbToHex(computed.getPropertyValue(staticName).trim() || activeValue);
					} else darkValue = rgbToHex(darkRaw);
					tokens.push({
						name,
						displayName: name.replace(/^--dsw-(alias|specific)-/, ""),
						light: {
							ref: lightRef,
							value: lightValue
						},
						dark: {
							ref: darkRef,
							value: darkValue
						}
					});
				}
				groups.push({
					id: groupId,
					label: GROUP_LABELS$1[groupId] || {
						zh: groupId,
						en: groupId
					},
					tokens
				});
			}
			return groups;
		}
		/**
		* Extract the alias/specific block from the CSS.
		*/
		function extractAliasBlock(css, dark) {
			var re = new RegExp((dark ? "body\\[data-ds-dark-theme\\]" : "body") + "\\s*\\{([^}]*)\\}", "g");
			var blocks = [];
			var bm;
			while ((bm = re.exec(css)) !== null) blocks.push(bm[1]);
			var block = blocks[1] || "";
			var map = Object.create(null);
			var dr = /(--dsw-(?:alias|specific)-[^:]+):\s*([^;]+)/g;
			var dm;
			while ((dm = dr.exec(block)) !== null) map[dm[1].trim()] = dm[2].trim();
			return map;
		}
		function getGroup(name) {
			if (name.indexOf("--dsw-alias-") === 0) return name.slice(12).split("-")[0];
			if (name.indexOf("--dsw-specific-") === 0) return "specific";
			return "unknown";
		}
		/**
		* Resolve a raw CSS value to a human-readable static-token name (without the
		* --dsw-static- prefix). Returns null for direct literal values.
		*/
		function resolveRef(raw, aliases) {
			var varMatch = raw.match(/var\((--dsw-[^)]+)\)/);
			if (!varMatch) return null;
			var ref = varMatch[1];
			var seen = Object.create(null);
			for (var depth = 0; depth < 10; depth++) {
				if (seen[ref]) return ref.replace("--dsw-static-", "");
				seen[ref] = true;
				if (ref.indexOf("--dsw-static-") === 0) return ref.slice(13);
				var next = aliases[ref];
				if (!next) return ref;
				var nextVar = next.match(/var\((--dsw-[^)]+)\)/);
				if (!nextVar) return ref.indexOf("--dsw-static-") === 0 ? ref.slice(13) : ref;
				ref = nextVar[1];
			}
			return ref.indexOf("--dsw-static-") === 0 ? ref.slice(13) : ref;
		}
		/**
		* Convert an rgb() / rgba() string to HEX.
		* Non-matching values pass through unchanged.
		*/
		function rgbToHex(value) {
			var m = value.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+))?\s*\)/);
			if (!m) return value;
			var r = parseInt(m[1], 10);
			var g = parseInt(m[2], 10);
			var b = parseInt(m[3], 10);
			var a = m[4] !== void 0 ? parseFloat(m[4]) : 1;
			var hex = "#" + toHex(r) + toHex(g) + toHex(b);
			if (a < 1) hex += toHex(Math.round(a * 255));
			return hex.toUpperCase();
		}
		function toHex(n) {
			return (n < 16 ? "0" : "") + n.toString(16);
		}
		//#endregion
		//#region src/client/font-data.js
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
			ui: {
				zh: "UI 字体",
				en: "UI Fonts"
			},
			markdown: {
				zh: "Markdown 字体",
				en: "Markdown Fonts"
			}
		};
		var GROUP_ORDER = ["ui", "markdown"];
		var cachedGroups = null;
		/**
		* Return the parsed font-token groups (cached after first call).
		* @returns {Array<{id: string, label: {zh: string, en: string}, tokens: Array}>}
		*/
		function getFontGroups() {
			if (cachedGroups) return cachedGroups;
			cachedGroups = parseFromDOM$1();
			return cachedGroups;
		}
		function parseFromDOM$1() {
			if (typeof document === "undefined") return [];
			var style = document.querySelector("style[data-plugin-css$=\"gradient-shadow-text.css\"]");
			if (!style) return [];
			return parseCSS$1(style.textContent);
		}
		/**
		* Parse font shorthand declarations from the CSS.
		* The CSS is minified in production — comments are stripped, so we cannot
		* rely on the "字体" section comment. Instead we scan the entire CSS for
		* --dsw-font-* shorthand properties and skip the longhand duplicates.
		*/
		function parseCSS$1(css) {
			var shorthandRe = /(--dsw-font-(?:markdown-)?[a-z0-9-]+[a-z0-9]):\s*((?:italic\s+)?(?:\d+\s+)?\d+px\/\d+px\s+var\([^)]+\))/g;
			var uiTokens = [];
			var mdTokens = [];
			var seen = Object.create(null);
			var m;
			while ((m = shorthandRe.exec(css)) !== null) {
				var name = m[1].trim();
				if (seen[name]) continue;
				seen[name] = true;
				var parsed = parseShorthand(m[2].trim());
				if (!parsed) continue;
				var token = {
					name,
					displayName: formatDisplayName$1(name),
					size: parsed.size,
					weight: parsed.weight,
					lineHeight: parsed.lineHeight
				};
				if (name.indexOf("--dsw-font-markdown-") === 0) mdTokens.push(token);
				else uiTokens.push(token);
			}
			var groups = [];
			for (var gi = 0; gi < GROUP_ORDER.length; gi++) {
				var groupId = GROUP_ORDER[gi];
				var tokens = groupId === "ui" ? uiTokens : mdTokens;
				if (tokens.length === 0) continue;
				tokens.sort(function(a, b) {
					var sa = parseInt(a.size, 10);
					var sb = parseInt(b.size, 10);
					if (sa !== sb) return sb - sa;
					var wa = parseInt(a.weight, 10);
					var wb = parseInt(b.weight, 10);
					if (wa !== wb) return wb - wa;
					return a.name < b.name ? -1 : a.name > b.name ? 1 : 0;
				});
				groups.push({
					id: groupId,
					label: GROUP_LABELS[groupId] || {
						zh: groupId,
						en: groupId
					},
					tokens
				});
			}
			return groups;
		}
		/**
		* Parse a font shorthand value like:
		*   "700 24px/34px var(--dsw-font-family)"
		*   "italic 600 16px/28px var(--dsw-font-family)"
		* @returns {{size: string, weight: string, lineHeight: string}|null}
		*/
		function parseShorthand(raw) {
			var m = raw.match(/^(?:italic\s+)?(?:(\d+)\s+)?(\d+px)\/(\d+px)/);
			if (!m) return null;
			return {
				weight: m[1] || "400",
				size: m[2],
				lineHeight: m[3]
			};
		}
		/**
		* Format a full CSS custom property name into a human-readable display name.
		*   --dsw-font-xl-24          → xl-24
		*   --dsw-font-markdown-h1    → markdown-h1
		*   --dsw-font-base-strong-16 → base-strong-16
		*/
		function formatDisplayName$1(name) {
			return name.replace(/^--dsw-font-/, "");
		}
		//#endregion
		//#region src/client/animation-data.js
		/**
		* animation-data.js — runtime CSS parser for base.css motion tokens.
		*
		* Parses the <style> element injected by ui-theme at page load to extract
		* --ds-ease-* and --ds-transition-duration-* tokens from the :root block.
		*/
		var cachedTokens = null;
		/**
		* Return the parsed motion tokens (cached after first call).
		* @returns {Array<{name: string, displayName: string, value: string, category: string}>}
		*/
		function getMotionTokens() {
			if (cachedTokens) return cachedTokens;
			cachedTokens = parseFromDOM();
			return cachedTokens;
		}
		function parseFromDOM() {
			if (typeof document === "undefined") return FALLBACK_TOKENS;
			var style = document.querySelector("style[data-plugin-css$=\"base.css\"]");
			if (!style) return FALLBACK_TOKENS;
			return parseCSS(style.textContent);
		}
		function parseCSS(css) {
			var rootMatch = css.match(/:root\s*\{([^}]*)\}/);
			if (!rootMatch) return FALLBACK_TOKENS;
			var block = rootMatch[1];
			var tokens = [];
			var easeRe = /(--ds-ease-[^:]+):\s*([^;]+)/g;
			var em;
			while ((em = easeRe.exec(block)) !== null) tokens.push({
				name: em[1].trim(),
				displayName: formatDisplayName(em[1].trim()),
				value: em[2].trim(),
				category: "easing"
			});
			var durRe = /(--ds-transition-duration[^:]*):\s*([^;]+)/g;
			var dm;
			while ((dm = durRe.exec(block)) !== null) tokens.push({
				name: dm[1].trim(),
				displayName: formatDisplayName(dm[1].trim()),
				value: dm[2].trim(),
				category: "duration"
			});
			tokens.sort(function(a, b) {
				if (a.category !== b.category) return a.category < b.category ? -1 : 1;
				return a.name < b.name ? -1 : a.name > b.name ? 1 : 0;
			});
			return tokens.length > 0 ? tokens : FALLBACK_TOKENS;
		}
		function formatDisplayName(name) {
			return name.replace(/^--ds-/, "");
		}
		var FALLBACK_TOKENS = [
			{
				name: "--ds-ease-in-out",
				displayName: "ease-in-out",
				value: "cubic-bezier(0.4, 0, 0.2, 1)",
				category: "easing"
			},
			{
				name: "--ds-transition-duration",
				displayName: "transition-duration",
				value: "0.2s",
				category: "duration"
			},
			{
				name: "--ds-transition-duration-fast",
				displayName: "transition-duration-fast",
				value: "0.1s",
				category: "duration"
			},
			{
				name: "--ds-transition-duration-slow",
				displayName: "transition-duration-slow",
				value: "0.3s",
				category: "duration"
			}
		];
		//#endregion
		//#region src/client/shared.js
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
		/**
		* 复制到剪贴板并显示 Toast 反馈。
		* @returns {{ copy: (text: string, label?: string) => void, toast: ReactElement|null }}
		*/
		function useCopyToast() {
			var [copied, setCopied] = (0, react.useState)(null);
			return {
				copy: (0, react.useCallback)(function(text, label) {
					if (typeof navigator !== "undefined" && navigator.clipboard) navigator.clipboard.writeText(text);
					setCopied({
						label: label !== void 0 ? label : text,
						key: Date.now()
					});
				}, []),
				toast: copied !== null ? (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.Toast, {
					key: copied.key,
					text: "已复制 " + copied.label,
					onDone: function() {
						setCopied(null);
					}
				}) : null
			};
		}
		/**
		* 创建一个自动聚焦的 input ref。
		* @returns {React.RefObject}
		*/
		function useAutoFocus() {
			var ref = (0, react.useRef)(null);
			(0, react.useEffect)(function() {
				if (ref.current) ref.current.focus();
			}, []);
			return ref;
		}
		/**
		* 搜索栏：输入框 + "复制文件路径" 按钮。
		*/
		function SearchBar({ inputRef, placeholder, query, onQueryChange, onCopyFilePath }) {
			return (0, react.createElement)("div", { className: "dsys-search" }, (0, react.createElement)("input", {
				ref: inputRef,
				className: "dsys-search-input",
				type: "text",
				placeholder,
				value: query,
				onInput: function(e) {
					onQueryChange(e.target.value);
				}
			}), (0, react.createElement)("button", {
				type: "button",
				className: "dsys-search-copy-btn",
				onClick: onCopyFilePath
			}, "复制文件路径"));
		}
		/**
		* 筛选药丸按钮组。
		* @param {{ options: Array<{key: string, label: string, active: boolean}>, onChange: (key: string) => void }}
		*/
		function PillGroup({ options, onChange }) {
			return (0, react.createElement)("div", { className: "dsys-pill-group" }, options.map(function(opt) {
				return (0, react.createElement)("button", {
					key: opt.key,
					type: "button",
					className: "dsys-pill" + (opt.active ? " dsys-pill-active" : ""),
					onClick: function() {
						onChange(opt.key);
					}
				}, opt.label);
			}));
		}
		/**
		* 分组标题容器。
		* @param {{ title: string, headerRight?: ReactNode, children?: ReactNode }}
		*/
		function Group({ title, headerRight, children }) {
			return (0, react.createElement)("div", { className: "dsys-group" }, (0, react.createElement)("div", { className: "dsys-group-header" }, (0, react.createElement)("span", { className: "dsys-group-title" }, title), headerRight || null), children);
		}
		/**
		* 通用 Token 表格：渲染表头行 + 数据行容器。
		* @param {{ columns: Array<{key: string, label: string, className: string}>, children?: ReactNode }}
		*/
		function TokenTable({ columns, children }) {
			return (0, react.createElement)("div", { className: "dsys-table" }, (0, react.createElement)("div", { className: "dsys-table-header-row" }, columns.map(function(col) {
				return (0, react.createElement)("div", {
					key: col.key,
					className: col.className
				}, (0, react.createElement)("span", { className: "dsys-table-header-text" }, col.label));
			})), children);
		}
		/**
		* 可点击的表格行 — 点击任意 data-col 单元格时复制其值。
		* @param {{ title?: string, onCopy: (val: string) => void, children?: ReactNode }}
		*/
		function TokenRow({ title, onCopy, children }) {
			return (0, react.createElement)("div", {
				className: "dsys-table-row",
				title,
				onClick: function(e) {
					var col = e.target.closest("[data-col]");
					if (!col) return;
					var val = col.getAttribute("data-col");
					if (!val) return;
					onCopy(val);
				}
			}, children);
		}
		/**
		* 表格单元格。
		* @param {{ dataCol?: string, className?: string, children?: ReactNode }}
		*/
		function TokenCell({ dataCol, className, children }) {
			return (0, react.createElement)("div", {
				className,
				"data-col": dataCol
			}, children);
		}
		//#endregion
		//#region src/client/component-data.js
		/**
		* Component manifest for the "组件" (Components) tab.
		* Each entry describes one primitives component and its configurable props.
		*
		* @typedef {{ name: string, label: string, type: string, default?: *, options?: {value:*,label:string}[], content?: boolean }} PropDef
		* @typedef {{ name: string, label: string, category: string, props: PropDef[] }} ComponentManifest
		*/
		/** Icon choices for icon-select props. `none` means no icon. */
		const ICON_OPTIONS = [
			{
				value: "none",
				label: "无图标"
			},
			{
				value: "IconThinkOutline14",
				label: "IconThinkOutline14"
			},
			{
				value: "IconSearchOutline16",
				label: "IconSearchOutline16"
			},
			{
				value: "IconSettingsOutline14",
				label: "IconSettingsOutline14"
			},
			{
				value: "IconEditOutline16",
				label: "IconEditOutline16"
			},
			{
				value: "IconPlusOutline16",
				label: "IconPlusOutline16"
			},
			{
				value: "IconTrashOutline16",
				label: "IconTrashOutline16"
			},
			{
				value: "IconCopyOutline16",
				label: "IconCopyOutline16"
			},
			{
				value: "IconCheckOutline16",
				label: "IconCheckOutline16"
			},
			{
				value: "IconWarningOutline16",
				label: "IconWarningOutline16"
			}
		];
		/** @type {ComponentManifest[]} */
		const COMPONENT_MANIFESTS = [
			{
				name: "Button",
				label: "Button",
				category: "basic",
				props: [
					{
						name: "variant",
						label: "变体",
						type: "select",
						options: [
							{
								value: "ghost",
								label: "ghost (默认)"
							},
							{
								value: "primary",
								label: "primary"
							},
							{
								value: "outline",
								label: "outline"
							},
							{
								value: "toolbar",
								label: "toolbar"
							}
						],
						default: "ghost"
					},
					{
						name: "size",
						label: "尺寸",
						type: "select",
						options: [{
							value: "md",
							label: "md (默认)"
						}, {
							value: "sm",
							label: "sm"
						}],
						default: "md"
					},
					{
						name: "icon",
						label: "图标",
						type: "icon",
						options: ICON_OPTIONS,
						default: "none"
					},
					{
						name: "children",
						label: "文本",
						type: "text",
						default: "按钮"
					},
					{
						name: "disabled",
						label: "禁用",
						type: "boolean",
						default: false
					}
				]
			},
			{
				name: "Input",
				label: "Input",
				category: "basic",
				props: [
					{
						name: "placeholder",
						label: "占位符",
						type: "text",
						default: "请输入内容"
					},
					{
						name: "icon",
						label: "图标",
						type: "icon",
						options: ICON_OPTIONS,
						default: "none"
					},
					{
						name: "disabled",
						label: "禁用",
						type: "boolean",
						default: false
					}
				]
			},
			{
				name: "Pill",
				label: "Pill",
				category: "basic",
				props: [
					{
						name: "children",
						label: "文本",
						type: "text",
						default: "标签"
					},
					{
						name: "active",
						label: "激活",
						type: "boolean",
						default: false
					},
					{
						name: "interactive",
						label: "交互模式 (onClick)",
						type: "boolean",
						default: false,
						playgroundOnly: true
					}
				]
			},
			{
				name: "StateDot",
				label: "StateDot",
				category: "basic",
				props: [{
					name: "state",
					label: "状态",
					type: "select",
					options: [
						{
							value: "done",
							label: "done (完成)"
						},
						{
							value: "warning",
							label: "warning (警告)"
						},
						{
							value: "ongoing",
							label: "ongoing (进行中)"
						},
						{
							value: "error",
							label: "error (错误)"
						}
					],
					default: "done"
				}, {
					name: "size",
					label: "尺寸 (px)",
					type: "number",
					default: 10
				}]
			},
			{
				name: "DisclosureRow",
				label: "DisclosureRow",
				category: "basic",
				props: [
					{
						name: "icon",
						label: "图标",
						type: "icon",
						options: ICON_OPTIONS,
						default: "IconSettingsOutline14"
					},
					{
						name: "title",
						label: "标题",
						type: "text",
						default: "可折叠行"
					},
					{
						name: "expandable",
						label: "可展开",
						type: "boolean",
						default: true
					},
					{
						name: "expandOnRowClick",
						label: "整行点击展开",
						type: "boolean",
						default: false
					},
					{
						name: "previewChevron",
						label: "悬停显示箭头",
						type: "boolean",
						default: true
					},
					{
						name: "keepContentWhenOpen",
						label: "展开时保留折叠内容",
						type: "boolean",
						default: false
					},
					{
						name: "collapsedContent",
						label: "折叠内容",
						type: "text",
						default: "收起状态"
					},
					{
						name: "children",
						label: "展开内容",
						type: "text",
						default: "展开后的详细内容"
					}
				]
			},
			{
				name: "Modal",
				label: "Modal",
				category: "overlay",
				props: [
					{
						name: "title",
						label: "标题",
						type: "text",
						default: "弹窗标题"
					},
					{
						name: "description",
						label: "描述",
						type: "text",
						default: "这是一段描述文字"
					},
					{
						name: "children",
						label: "内容",
						type: "text",
						default: "弹窗主体内容区域"
					},
					{
						name: "headless",
						label: "无头模式",
						type: "boolean",
						default: false
					},
					{
						name: "closeLabel",
						label: "关闭按钮标签",
						type: "text",
						default: "关闭"
					},
					{
						name: "footer",
						label: "底部操作区 (预设)",
						type: "boolean",
						default: true,
						playgroundOnly: true
					}
				]
			},
			{
				name: "Toast",
				label: "Toast",
				category: "overlay",
				props: [{
					name: "text",
					label: "文本",
					type: "text",
					default: "操作成功"
				}, {
					name: "icon",
					label: "图标",
					type: "icon",
					options: ICON_OPTIONS,
					default: "none"
				}]
			},
			{
				name: "Tooltip",
				label: "Tooltip",
				category: "overlay",
				props: [
					{
						name: "label",
						label: "提示文本",
						type: "text",
						default: "这是一个提示"
					},
					{
						name: "side",
						label: "方向",
						type: "select",
						options: [
							{
								value: "right",
								label: "right (右侧)"
							},
							{
								value: "bottom",
								label: "bottom (下方)"
							},
							{
								value: "top",
								label: "top (上方)"
							}
						],
						default: "right"
					},
					{
						name: "delayMs",
						label: "延迟 (ms)",
						type: "number",
						default: 0
					},
					{
						name: "maxWidth",
						label: "最大宽度 (px, 留空=不限制)",
						type: "number",
						default: null
					},
					{
						name: "disabled",
						label: "禁用",
						type: "boolean",
						default: false
					}
				]
			},
			{
				name: "HoverCard",
				label: "HoverCard",
				category: "overlay",
				props: [
					{
						name: "content",
						label: "卡片内容",
						type: "text",
						default: "悬停卡片内容"
					},
					{
						name: "openDelayMs",
						label: "打开延迟 (ms)",
						type: "number",
						default: 500
					},
					{
						name: "disabled",
						label: "禁用",
						type: "boolean",
						default: false
					},
					{
						name: "copyText",
						label: "可复制文本",
						type: "text",
						default: ""
					},
					{
						name: "copyLabel",
						label: "复制按钮标签",
						type: "text",
						default: "复制"
					},
					{
						name: "copiedLabel",
						label: "复制成功标签",
						type: "text",
						default: "复制成功"
					}
				]
			},
			{
				name: "Menu",
				label: "Menu",
				category: "overlay",
				props: [
					{
						name: "align",
						label: "对齐",
						type: "select",
						options: [{
							value: "start",
							label: "start (左对齐)"
						}, {
							value: "end",
							label: "end (右对齐)"
						}],
						default: "start"
					},
					{
						name: "side",
						label: "方向",
						type: "select",
						options: [
							{
								value: "bottom",
								label: "bottom (下方)"
							},
							{
								value: "top",
								label: "top (上方)"
							},
							{
								value: "right",
								label: "right (右侧)"
							}
						],
						default: "bottom"
					},
					{
						name: "dense",
						label: "紧凑行高",
						type: "boolean",
						default: false
					},
					{
						name: "compact",
						label: "紧凑字体",
						type: "boolean",
						default: false
					},
					{
						name: "portal",
						label: "Portal 到 body",
						type: "boolean",
						default: false
					},
					{
						name: "closeOnPointerLeave",
						label: "鼠标离开关闭",
						type: "boolean",
						default: false
					}
				]
			}
		];
		/** Default menu items for the Menu demo. */
		const DEMO_MENU_ITEMS = [
			{
				id: "item1",
				label: "选项一"
			},
			{
				id: "item2",
				label: "选项二"
			},
			{
				type: "separator",
				id: "sep1"
			},
			{
				id: "item3",
				label: "选项三",
				danger: true
			},
			{
				id: "item4",
				label: "选项四",
				disabled: true
			}
		];
		//#endregion
		//#region src/client/component-playground.js
		/**
		* Component playground: interactive preview + prop config.
		* Renders a left/right split layout: preview on the left, prop controls on the
		* right.
		*
		* CSS is in the main index.js stylesheet (dsys-cp-* classes).
		*/
		var primitives = require("@deepseek-ai/dsh-client-ui-primitives");
		/** Resolve an icon name string to the actual React element, or null for 'none'. */
		function resolveIcon(iconName) {
			if (!iconName || iconName === "none") return null;
			var IconComponent = primitives[iconName];
			if (typeof IconComponent === "function") return (0, react.createElement)(IconComponent, { size: 16 });
			return null;
		}
		function findManifest(name) {
			return COMPONENT_MANIFESTS.find(function(m) {
				return m.name === name;
			});
		}
		/** Compute initial prop values from a manifest. */
		function defaultProps(manifest) {
			var result = {};
			manifest.props.forEach(function(p) {
				result[p.name] = p.default;
			});
			return result;
		}
		function SelectField(_a) {
			var label = _a.label, value = _a.value, options = _a.options, onChange = _a.onChange;
			return (0, react.createElement)("label", { className: "dsys-cp-field" }, (0, react.createElement)("span", { className: "dsys-cp-field-label" }, label), (0, react.createElement)("select", {
				className: "dsys-cp-field-select",
				value: String(value),
				onChange: function(e) {
					onChange(e.target.value);
				}
			}, options.map(function(opt) {
				return (0, react.createElement)("option", {
					key: String(opt.value),
					value: String(opt.value)
				}, opt.label);
			})));
		}
		function TextField(_a) {
			var label = _a.label, value = _a.value, onChange = _a.onChange;
			return (0, react.createElement)("label", { className: "dsys-cp-field" }, (0, react.createElement)("span", { className: "dsys-cp-field-label" }, label), (0, react.createElement)("input", {
				className: "dsys-cp-field-input",
				type: "text",
				value: String(value),
				onInput: function(e) {
					onChange(e.target.value);
				}
			}));
		}
		function NumberField(_a) {
			var label = _a.label, value = _a.value, onChange = _a.onChange;
			return (0, react.createElement)("label", { className: "dsys-cp-field" }, (0, react.createElement)("span", { className: "dsys-cp-field-label" }, label), (0, react.createElement)("input", {
				className: "dsys-cp-field-input",
				type: "number",
				value: value === null || value === void 0 ? "" : value,
				onInput: function(e) {
					onChange(e.target.value === "" ? null : Number(e.target.value));
				}
			}));
		}
		function ToggleField(_a) {
			var label = _a.label, value = _a.value, onChange = _a.onChange;
			return (0, react.createElement)("label", { className: "dsys-cp-field" }, (0, react.createElement)("div", { className: "dsys-cp-toggle-row" }, (0, react.createElement)("span", { className: "dsys-cp-field-label" }, label), (0, react.createElement)("button", {
				type: "button",
				className: "dsys-cp-toggle" + (value ? " dsys-cp-toggle-on" : ""),
				onClick: function() {
					onChange(!value);
				},
				"aria-pressed": value ? "true" : "false"
			}, (0, react.createElement)("span", { className: "dsys-cp-toggle-knob" }))));
		}
		function ConfigField(_a) {
			var prop = _a.prop, value = _a.value, onChange = _a.onChange;
			if (prop.type === "select" || prop.type === "icon") return (0, react.createElement)(SelectField, {
				label: prop.label,
				value,
				options: prop.options,
				onChange
			});
			if (prop.type === "boolean") return (0, react.createElement)(ToggleField, {
				label: prop.label,
				value,
				onChange
			});
			if (prop.type === "number") return (0, react.createElement)(NumberField, {
				label: prop.label,
				value,
				onChange
			});
			return (0, react.createElement)(TextField, {
				label: prop.label,
				value,
				onChange
			});
		}
		function PreviewButton(props) {
			var icon = resolveIcon(props.icon);
			return (0, react.createElement)(primitives.Button, {
				variant: props.variant,
				size: props.size,
				icon,
				disabled: props.disabled
			}, props.children);
		}
		function PreviewInput(props) {
			var icon = resolveIcon(props.icon);
			return (0, react.createElement)(primitives.Input, {
				placeholder: props.placeholder,
				icon,
				disabled: props.disabled
			});
		}
		function PreviewPill(props) {
			return (0, react.createElement)(primitives.Pill, {
				active: props.active,
				onClick: props.interactive ? function() {} : void 0
			}, props.children);
		}
		function PreviewStateDot(props) {
			return (0, react.createElement)(primitives.StateDot, {
				state: props.state,
				size: props.size
			});
		}
		function PreviewDisclosureRow(props) {
			var _b = (0, react.useState)(false), open = _b[0], setOpen = _b[1];
			var icon = resolveIcon(props.icon);
			return (0, react.createElement)(primitives.DisclosureRow, {
				icon,
				title: props.title,
				open,
				expandable: props.expandable,
				onToggle: function() {
					setOpen(function(o) {
						return !o;
					});
				},
				expandOnRowClick: props.expandOnRowClick,
				previewChevron: props.previewChevron,
				keepContentWhenOpen: props.keepContentWhenOpen,
				collapsedContent: props.collapsedContent || void 0,
				children: props.children || void 0
			});
		}
		function PreviewModal(props) {
			var _c = (0, react.useState)(false), open = _c[0], setOpen = _c[1];
			return (0, react.createElement)("span", null, (0, react.createElement)(primitives.Button, {
				variant: "primary",
				onClick: function() {
					setOpen(true);
				}
			}, "打开弹窗"), (0, react.createElement)(primitives.Modal, {
				open,
				onClose: function() {
					setOpen(false);
				},
				title: props.title,
				description: props.description,
				closeLabel: props.closeLabel,
				headless: props.headless,
				children: props.children || void 0,
				footer: props.footer ? (0, react.createElement)("div", { style: {
					display: "flex",
					gap: "8px",
					justifyContent: "flex-end"
				} }, (0, react.createElement)(primitives.Button, {
					variant: "outline",
					onClick: function() {
						setOpen(false);
					}
				}, "取消"), (0, react.createElement)(primitives.Button, {
					variant: "primary",
					onClick: function() {
						setOpen(false);
					}
				}, "确认")) : void 0
			}));
		}
		function PreviewToast(props) {
			var _d = (0, react.useState)(0), key = _d[0], setKey = _d[1];
			var icon = resolveIcon(props.icon);
			return (0, react.createElement)("span", null, (0, react.createElement)(primitives.Button, {
				variant: "outline",
				onClick: function() {
					setKey(function(k) {
						return k + 1;
					});
				}
			}, "显示 Toast"), key > 0 ? (0, react.createElement)(primitives.Toast, {
				key,
				text: props.text,
				icon,
				onDone: function() {}
			}) : null);
		}
		function PreviewTooltip(props) {
			return (0, react.createElement)(primitives.Tooltip, {
				label: props.label,
				side: props.side,
				delayMs: props.delayMs,
				maxWidth: props.maxWidth === null || props.maxWidth === void 0 ? void 0 : props.maxWidth,
				disabled: props.disabled
			}, (0, react.createElement)("span", { style: {
				display: "inline-flex",
				alignItems: "center",
				justifyContent: "center",
				width: "80px",
				height: "32px",
				borderRadius: "8px",
				border: "1px dashed var(--dsw-alias-border-l2)",
				fontSize: "13px",
				color: "var(--dsw-alias-label-secondary)",
				cursor: "pointer",
				userSelect: "none"
			} }, "悬停我"));
		}
		function PreviewHoverCard(props) {
			return (0, react.createElement)(primitives.HoverCard, {
				anchor: (0, react.createElement)("span", { style: {
					display: "inline-flex",
					alignItems: "center",
					justifyContent: "center",
					width: "100px",
					height: "36px",
					borderRadius: "8px",
					border: "1px dashed var(--dsw-alias-border-l2)",
					fontSize: "13px",
					color: "var(--dsw-alias-label-secondary)",
					cursor: "pointer",
					userSelect: "none"
				} }, "悬停我"),
				content: props.content,
				openDelayMs: props.openDelayMs,
				disabled: props.disabled,
				copyText: props.copyText === "" ? void 0 : props.copyText,
				copyLabel: props.copyLabel === "" ? void 0 : props.copyLabel,
				copiedLabel: props.copiedLabel === "" ? void 0 : props.copiedLabel
			});
		}
		function PreviewMenu(props) {
			var _e = (0, react.useState)(false), open = _e[0], setOpen = _e[1];
			var _f = (0, react.useState)(null), selectedId = _f[0], setSelectedId = _f[1];
			return (0, react.createElement)(primitives.Menu, {
				open,
				anchor: (0, react.createElement)(primitives.Button, {
					variant: "outline",
					onClick: function() {
						setOpen(function(o) {
							return !o;
						});
					}
				}, "打开菜单"),
				items: DEMO_MENU_ITEMS,
				selectedId,
				onSelect: function(id) {
					setSelectedId(id);
					setOpen(false);
				},
				onClose: function() {
					setOpen(false);
				},
				align: props.align,
				side: props.side,
				dense: props.dense,
				compact: props.compact,
				portal: props.portal,
				closeOnPointerLeave: props.closeOnPointerLeave
			});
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
			Menu: PreviewMenu
		};
		function ComponentPlayground() {
			var _g = (0, react.useState)(COMPONENT_MANIFESTS[0].name), activeName = _g[0], setActiveName = _g[1];
			var manifest = (0, react.useMemo)(function() {
				return findManifest(activeName);
			}, [activeName]);
			var _h = (0, react.useState)(function() {
				return defaultProps(manifest);
			}), props = _h[0], setProps = _h[1];
			var _j = (0, react.useState)(false), promptCopied = _j[0], setPromptCopied = _j[1];
			var prevNameRef = (0, react.useRef)(activeName);
			(0, react.useEffect)(function() {
				if (prevNameRef.current !== activeName) {
					prevNameRef.current = activeName;
					setProps(defaultProps(findManifest(activeName)));
				}
			}, [activeName]);
			var setProp = (0, react.useCallback)(function(name, value) {
				setProps(function(prev) {
					var next = {};
					for (var k in prev) next[k] = prev[k];
					next[name] = value;
					return next;
				});
			}, []);
			/**
			* Build a prompt snippet that tells AI how to import and use this component.
			* The intent is copy → paste into an AI chat → the AI knows which module to
			* import from and which component name to use, without props details.
			*/
			var promptText = (0, react.useMemo)(function() {
				return "使用 @deepseek-ai/dsh-client-ui-primitives 中的 " + activeName + " 组件";
			}, [activeName]);
			var copyPrompt = (0, react.useCallback)(function() {
				if (typeof navigator !== "undefined" && navigator.clipboard) navigator.clipboard.writeText(promptText);
				setPromptCopied(true);
				setTimeout(function() {
					setPromptCopied(false);
				}, 1500);
			}, [promptText]);
			var PreviewComponent = PREVIEW_MAP[activeName];
			var categories = (0, react.useMemo)(function() {
				var cats = [];
				COMPONENT_MANIFESTS.forEach(function(m) {
					var found = cats.find(function(c) {
						return c.key === m.category;
					});
					if (!found) {
						found = {
							key: m.category,
							label: m.category === "basic" ? "基础控件" : "弹层/浮层",
							items: []
						};
						cats.push(found);
					}
					found.items.push(m);
				});
				return cats;
			}, []);
			return (0, react.createElement)("div", { className: "dsys-cp-root" }, (0, react.createElement)("div", { className: "dsys-cp-tabs" }, categories.map(function(cat) {
				return (0, react.createElement)("span", { key: cat.key }, (0, react.createElement)("span", { className: "dsys-cp-cat" }, cat.label), cat.items.map(function(m) {
					var active = m.name === activeName;
					return (0, react.createElement)("button", {
						key: m.name,
						type: "button",
						className: "dsys-cp-tab" + (active ? " dsys-cp-tab-active" : ""),
						onClick: function() {
							setActiveName(m.name);
						}
					}, m.label);
				}));
			})), (0, react.createElement)("div", { className: "dsys-cp-body" }, (0, react.createElement)("div", { className: "dsys-cp-preview" }, (0, react.createElement)("div", { className: "dsys-cp-preview-inner" }, PreviewComponent ? (0, react.createElement)(PreviewComponent, props) : null)), (0, react.createElement)("div", { className: "dsys-cp-config" }, manifest.props.map(function(prop) {
				return (0, react.createElement)(ConfigField, {
					key: prop.name,
					prop,
					value: props[prop.name],
					onChange: function(v) {
						setProp(prop.name, v);
					}
				});
			}), (0, react.createElement)("div", { className: "dsys-cp-config-footer" }, (0, react.createElement)("button", {
				type: "button",
				className: "dsys-cp-prompt-copy",
				onClick: copyPrompt
			}, promptCopied ? "已复制 ✓" : "复制组件引用提示")))));
		}
		//#endregion
		//#region src/client/index.js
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
		const inject = ["slots", "locale"];
		const ID = "dsh-design-system";
		const ZH = {
			"trigger.label": "设计系统",
			"panel.title": "设计系统",
			"panel.close": "关闭",
			"tab.icons": "图标",
			"tab.colors": "颜色",
			"tab.fonts": "字体",
			"tab.animation": "动画",
			"tab.components": "组件",
			"anim.easing": "缓动函数",
			"anim.duration": "过渡时长"
		};
		const EN = {
			"trigger.label": "Design System",
			"panel.title": "Design System",
			"panel.close": "Close",
			"tab.icons": "Icons",
			"tab.colors": "Colors",
			"tab.fonts": "Fonts",
			"tab.animation": "Animation",
			"tab.components": "Components",
			"anim.easing": "Easing",
			"anim.duration": "Duration"
		};
		/** Inline CSS scoped under a plugin-owned data attribute on the overlay root. */
		const CSS = [
			".dsys-trigger {",
			"  flex: none; display: flex; align-items: center; gap: 8px;",
			"  width: calc(100% + 4px); height: 42px; margin: 4px -2px;",
			"  padding: 0 10px 0 8px; box-sizing: border-box;",
			"  border: none; border-radius: 12px;",
			"  background: transparent; cursor: pointer; overflow: hidden;",
			"  color: var(--dsw-alias-label-primary);",
			"  font-family: inherit; font-size: 14px; line-height: 22px;",
			"}",
			".dsys-trigger:hover { background: var(--dsw-alias-interactive-bg-hover); }",
			".dsys-trigger-rail {",
			"  width: 36px; height: 36px; margin: 8px 0 10px;",
			"  justify-content: center; gap: 0; padding: 0; border-radius: 50%;",
			"}",
			".dsys-trigger-label { overflow: hidden; white-space: nowrap; }",
			".dsys-overlay {",
			"  position: fixed; inset: 0; z-index: 90;",
			"  display: flex; align-items: center; justify-content: center;",
			"}",
			".dsys-mask {",
			"  position: absolute; inset: 0;",
			"  background: var(--dsw-alias-bg-mask-1);",
			"  backdrop-filter: var(--dsw-mask-blur);",
			"}",
			".dsys-panel {",
			"  position: relative; z-index: 1; display: flex; flex-direction: column;",
			"  width: 800px; height: min(800px, calc(100vh - 48px));",
			"  max-width: calc(100vw - 48px);",
			"  border-radius: 24px; overflow: hidden;",
			"  background: var(--dsw-alias-bg-layer-2);",
			"  box-shadow: var(--dsw-shadow-lv3);",
			"  --dsh-scrollbar-thumb: var(--dsw-alias-scrollbar-bg-l2);",
			"  --dsh-scrollbar-thumb-hover: var(--dsw-alias-scrollbar-hover-l2);",
			"}",
			".dsys-header {",
			"  flex: none; display: flex; align-items: flex-start; justify-content: space-between;",
			"  gap: 8px; height: 54px; padding: 20px 14px 8px 24px; box-sizing: border-box;",
			"}",
			".dsys-title {",
			"  font-size: 16px; font-weight: 500; line-height: 24px;",
			"  color: var(--dsw-alias-label-primary);",
			"}",
			".dsys-close {",
			"  display: inline-flex; align-items: center; justify-content: center;",
			"  width: 28px; height: 28px; padding: 0;",
			"  border: none; border-radius: 28px; background: transparent; cursor: pointer;",
			"  color: var(--dsw-alias-label-primary);",
			"}",
			".dsys-close:hover { background: var(--dsw-alias-interactive-bg-hover); }",
			".dsys-hidden-label {",
			"  position: absolute; width: 1px; height: 1px; overflow: hidden;",
			"  clip: rect(0 0 0 0); white-space: nowrap;",
			"}",
			".dsys-tabs {",
			"  flex: none; display: flex; gap: 0;",
			"  padding: 0 24px;",
			"  border-bottom: 1px solid var(--dsw-alias-border-l2);",
			"}",
			".dsys-tab {",
			"  padding: 8px 16px; border: none; background: transparent; cursor: pointer;",
			"  font-family: inherit; font-size: 14px; line-height: 22px;",
			"  color: var(--dsw-alias-label-secondary);",
			"  border-bottom: 2px solid transparent;",
			"  margin-bottom: -1px;",
			"}",
			".dsys-tab:hover { color: var(--dsw-alias-label-primary); }",
			".dsys-tab-active {",
			"  color: var(--dsw-alias-label-primary);",
			"  border-bottom-color: var(--dsw-alias-label-primary);",
			"}",
			".dsys-body {",
			"  flex: 1; min-height: 0; padding: 0 24px 24px; overflow-y: auto;",
			"}",
			".dsys-body-nopad {",
			"  padding: 0; display: flex; flex-direction: column;",
			"}",
			".dsys-search {",
			"  padding: 16px 0 0; display: flex; gap: 8px;",
			"}",
			".dsys-search-input {",
			"  flex: 1; min-width: 0; height: 36px;",
			"  padding: 0 12px; box-sizing: border-box;",
			"  border: 1px solid var(--dsw-alias-border-l2);",
			"  border-radius: 8px;",
			"  background: var(--dsw-alias-bg-layer-1);",
			"  color: var(--dsw-alias-label-primary);",
			"  font-family: inherit; font-size: 14px; line-height: 36px;",
			"  outline: none;",
			"}",
			".dsys-search-input:focus {",
			"  border-color: var(--dsw-alias-label-primary);",
			"}",
			".dsys-search-copy-btn {",
			"  flex: none; display: flex; align-items: center; gap: 4px;",
			"  height: 36px; padding: 0 12px;",
			"  border: 1px solid var(--dsw-alias-border-l2);",
			"  border-radius: 8px; background: var(--dsw-alias-bg-layer-1);",
			"  color: var(--dsw-alias-label-secondary); cursor: pointer;",
			"  font-family: inherit; font-size: 13px; line-height: 36px;",
			"  white-space: nowrap;",
			"}",
			".dsys-search-copy-btn:hover {",
			"  background: var(--dsw-alias-interactive-bg-hover);",
			"  color: var(--dsw-alias-label-primary);",
			"}",
			".dsys-pill-group {",
			"  display: flex; gap: 8px; padding-top: 12px; flex-wrap: wrap;",
			"}",
			".dsys-pill {",
			"  padding: 4px 12px; border: 1px solid var(--dsw-alias-border-l2);",
			"  border-radius: 999px; background: transparent; cursor: pointer;",
			"  font-family: inherit; font-size: 13px; line-height: 20px;",
			"  color: var(--dsw-alias-label-secondary);",
			"}",
			".dsys-pill:hover {",
			"  background: var(--dsw-alias-interactive-bg-hover);",
			"  color: var(--dsw-alias-label-primary);",
			"}",
			".dsys-pill-active {",
			"  background: var(--dsw-alias-label-primary);",
			"  color: var(--dsw-alias-bg-layer-2);",
			"  border-color: var(--dsw-alias-label-primary);",
			"}",
			".dsys-group-header .dsys-pill-group { padding-top: 0; }",
			".dsys-icon-grid {",
			"  display: grid;",
			"  grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));",
			"  gap: 16px; padding-top: 16px;",
			"}",
			".dsys-icon-card {",
			"  position: relative;",
			"  display: flex; flex-direction: column; align-items: center; gap: 8px;",
			"  padding: 16px 8px 12px;",
			"  border-radius: 12px;",
			"  border: 1px solid var(--dsw-alias-border-l2);",
			"  background: var(--dsw-alias-bg-layer-1);",
			"  cursor: pointer;",
			"  transition: background .12s ease, border-color .12s ease;",
			"}",
			".dsys-icon-card:hover {",
			"  background: var(--dsw-alias-interactive-bg-hover);",
			"  border-color: var(--dsw-alias-border-l1);",
			"}",
			".dsys-icon-card:active {",
			"  background: var(--dsw-alias-interactive-bg-active);",
			"}",
			".dsys-icon-svg-btn {",
			"  position: absolute; top: 2px; right: 2px;",
			"  display: none; align-items: center; gap: 4px;",
			"  height: 24px; padding: 0 8px;",
			"  border: 1px solid var(--dsw-alias-border-l2);",
			"  border-radius: 8px;",
			"  background: var(--dsw-alias-bg-layer-2);",
			"  color: var(--dsw-alias-label-secondary);",
			"  font-family: inherit; font-size: 11px; line-height: 24px;",
			"  cursor: pointer; white-space: nowrap;",
			"}",
			".dsys-icon-svg-btn:hover {",
			"  background: var(--dsw-alias-interactive-bg-hover);",
			"  color: var(--dsw-alias-label-primary);",
			"}",
			".dsys-icon-card:hover .dsys-icon-svg-btn {",
			"  display: inline-flex;",
			"}",
			".dsys-icon-preview {",
			"  display: flex; align-items: center; justify-content: center;",
			"  width: 48px; height: 48px;",
			"  color: var(--dsw-alias-label-primary);",
			"}",
			".dsys-icon-name {",
			"  font-size: 11px; line-height: 16px;",
			"  color: var(--dsw-alias-label-secondary);",
			"  text-align: center; word-break: break-all;",
			"  max-width: 100%; overflow: hidden;",
			"}",
			".dsys-group {",
			"  padding-top: 20px;",
			"}",
			".dsys-group-header {",
			"  display: flex; align-items: center;",
			"  gap: 8px; padding-bottom: 12px;",
			"}",
			".dsys-group-title {",
			"  font-size: 14px; font-weight: 500; line-height: 22px;",
			"  color: var(--dsw-alias-label-primary);",
			"}",
			".dsys-table {",
			"  width: 100%;",
			"}",
			".dsys-table-header-row {",
			"  display: flex; align-items: center; height: 32px;",
			"  border-bottom: 1px solid var(--dsw-alias-border-l2);",
			"}",
			".dsys-table-header-text {",
			"  font-size: 12px; line-height: 18px; font-weight: 500;",
			"  color: var(--dsw-alias-label-tertiary);",
			"}",
			".dsys-table-row {",
			"  display: flex; align-items: center; height: 40px;",
			"  border-bottom: 1px solid var(--dsw-alias-border-l1);",
			"  cursor: pointer; border-radius: 4px;",
			"}",
			".dsys-table-row:hover {",
			"  background: var(--dsw-alias-interactive-bg-hover);",
			"}",
			".dsys-token-name {",
			"  font-size: 13px; line-height: 20px;",
			"  color: var(--dsw-alias-label-primary);",
			"  overflow: hidden; white-space: nowrap; text-overflow: ellipsis;",
			"  font-family: var(--ds-font-family-code);",
			"}",
			".dsys-token-prop {",
			"  font-size: 13px; line-height: 20px;",
			"  color: var(--dsw-alias-label-primary);",
			"  font-family: var(--ds-font-family-code);",
			"  white-space: nowrap;",
			"}",
			".dsys-color-col-swatch {",
			"  flex: 1; display: flex; align-items: center; align-self: stretch; gap: 10px;",
			"  padding: 0 12px; box-sizing: border-box; min-width: 0;",
			"}",
			".dsys-color-col-ref {",
			"  flex: 1; display: flex; align-items: center; align-self: stretch; gap: 10px;",
			"  padding: 0 12px; box-sizing: border-box; min-width: 0;",
			"}",
			".dsys-color-col-value {",
			"  flex: none; display: flex; align-items: center; align-self: stretch;",
			"  width: 140px; padding: 0 12px; box-sizing: border-box;",
			"}",
			".dsys-color-swatch {",
			"  flex: none; width: 16px; height: 16px; border-radius: 4px;",
			"  border: 1px solid var(--dsw-alias-border-l2);",
			"}",
			".dsys-color-no-ref {",
			"  font-size: 13px; line-height: 20px;",
			"  color: var(--dsw-alias-label-dimmed);",
			"}",
			".dsys-font-col-token {",
			"  flex: 1; display: flex; align-items: center; align-self: stretch;",
			"  padding: 0 12px; box-sizing: border-box; min-width: 0;",
			"}",
			".dsys-font-col-size {",
			"  flex: none; display: flex; align-items: center; align-self: stretch;",
			"  width: 80px; padding: 0 12px; box-sizing: border-box;",
			"}",
			".dsys-font-col-weight {",
			"  flex: none; display: flex; align-items: center; align-self: stretch;",
			"  width: 80px; padding: 0 12px; box-sizing: border-box;",
			"}",
			".dsys-font-col-leading {",
			"  flex: none; display: flex; align-items: center; align-self: stretch;",
			"  width: 100px; padding: 0 12px; box-sizing: border-box;",
			"}",
			".dsys-anim-col-token {",
			"  flex: 1; display: flex; align-items: center; align-self: stretch;",
			"  padding: 0 12px; box-sizing: border-box; min-width: 0;",
			"}",
			".dsys-anim-col-value {",
			"  flex: none; display: flex; align-items: center; align-self: stretch;",
			"  width: 280px; padding: 0 12px; box-sizing: border-box;",
			"}",
			".dsys-cp-root {",
			"  display: flex; flex-direction: column;",
			"  height: 100%; min-height: 0;",
			"}",
			".dsys-cp-tabs {",
			"  flex: none; display: flex; gap: 0;",
			"  padding: 16px 24px 0; border-bottom: 1px solid var(--dsw-alias-border-l2);",
			"}",
			".dsys-cp-tab {",
			"  padding: 8px 16px; border: none; background: transparent; cursor: pointer;",
			"  font-family: inherit; font-size: 14px; line-height: 22px;",
			"  color: var(--dsw-alias-label-secondary);",
			"  border-bottom: 2px solid transparent; margin-bottom: -1px;",
			"}",
			".dsys-cp-tab:hover { color: var(--dsw-alias-label-primary); }",
			".dsys-cp-tab-active {",
			"  color: var(--dsw-alias-label-primary); border-bottom-color: var(--dsw-alias-label-primary);",
			"}",
			".dsys-cp-cat {",
			"  padding: 8px 12px 8px 0; font-size: 11px; line-height: 22px;",
			"  color: var(--dsw-alias-label-tertiary); border-bottom: 2px solid transparent;",
			"  margin-bottom: -1px;",
			"}",
			".dsys-cp-body {",
			"  flex: 1; min-height: 0; display: flex; gap: 0;",
			"}",
			".dsys-cp-preview {",
			"  flex: 1; min-width: 0; padding: 24px;",
			"  display: flex; align-items: center; justify-content: center;",
			"  background: var(--dsw-specific-sidebar-fill);",
			"  border-right: 1px solid var(--dsw-alias-border-l2);",
			"  overflow: auto;",
			"}",
			".dsys-cp-preview-inner {",
			"  display: flex; flex-direction: column; align-items: center; gap: 16px;",
			"  padding: 32px;",
			"  max-width: 360px; width: 100%;",
			"}",
			".dsys-cp-config {",
			"  flex: none; width: 280px; padding: 20px 16px;",
			"  overflow-y: auto;",
			"  display: flex; flex-direction: column; gap: 16px;",
			"}",
			".dsys-cp-field {",
			"  display: flex; flex-direction: column; gap: 4px;",
			"}",
			".dsys-cp-field-label {",
			"  font-size: 12px; line-height: 18px; font-weight: 500;",
			"  color: var(--dsw-alias-label-secondary);",
			"}",
			".dsys-cp-field-select {",
			"  height: 32px; padding: 0 8px; border: 1px solid var(--dsw-alias-border-l2);",
			"  border-radius: 6px; background: var(--dsw-alias-bg-layer-1);",
			"  color: var(--dsw-alias-label-primary); font-family: inherit; font-size: 13px;",
			"  outline: none;",
			"}",
			".dsys-cp-field-select:focus { border-color: var(--dsw-alias-label-primary); }",
			".dsys-cp-field-input {",
			"  height: 32px; padding: 0 8px; border: 1px solid var(--dsw-alias-border-l2);",
			"  border-radius: 6px; background: var(--dsw-alias-bg-layer-1);",
			"  color: var(--dsw-alias-label-primary); font-family: inherit; font-size: 13px;",
			"  outline: none;",
			"}",
			".dsys-cp-field-input:focus { border-color: var(--dsw-alias-label-primary); }",
			".dsys-cp-toggle-row {",
			"  display: flex; align-items: center; justify-content: space-between;",
			"}",
			".dsys-cp-toggle {",
			"  width: 36px; height: 20px; padding: 0; border: none;",
			"  border-radius: 999px; cursor: pointer; position: relative;",
			"  background: var(--dsw-alias-border-l2); transition: background .15s ease;",
			"}",
			".dsys-cp-toggle-on { background: var(--dsw-alias-label-primary); }",
			".dsys-cp-toggle-knob {",
			"  position: absolute; top: 2px; left: 2px; width: 16px; height: 16px;",
			"  border-radius: 50%; background: #fff; transition: transform .15s ease;",
			"}",
			".dsys-cp-toggle-on .dsys-cp-toggle-knob { transform: translateX(16px); }",
			".dsys-cp-config-footer {",
			"  padding-top: 12px; border-top: 1px solid var(--dsw-alias-border-l2);",
			"  margin-top: 4px;",
			"}",
			".dsys-cp-prompt-copy {",
			"  width: 100%; height: 36px; padding: 0 12px;",
			"  border: 1px solid var(--dsw-alias-border-l2);",
			"  border-radius: 8px; background: var(--dsw-alias-bg-layer-1); cursor: pointer;",
			"  font-family: inherit; font-size: 13px; font-weight: 500;",
			"  color: var(--dsw-alias-label-primary);",
			"  display: flex; align-items: center; justify-content: center;",
			"  transition: background .15s ease, border-color .15s ease;",
			"}",
			".dsys-cp-prompt-copy:hover {",
			"  background: var(--dsw-alias-interactive-bg-hover);",
			"  border-color: var(--dsw-alias-label-primary);",
			"}"
		].join("\n");
		function injectStyle() {
			const tagId = ID + "/panel.css";
			if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=\"" + tagId + "\"]") === null) {
				const tag = document.createElement("style");
				tag.dataset.plugin = ID;
				tag.dataset.pluginCss = tagId;
				tag.textContent = CSS;
				document.head.appendChild(tag);
			}
		}
		/** Close icon (14×14). */
		function CloseIcon() {
			return (0, react.createElement)("svg", {
				width: 14,
				height: 14,
				viewBox: "0 0 16 16",
				fill: "none",
				"aria-hidden": "true"
			}, (0, react.createElement)("path", {
				d: "M14.1168 13.197L13.197 14.1167L1.8833 2.80303L2.80309 1.88324L14.1168 13.197Z",
				fill: "currentColor"
			}), (0, react.createElement)("path", {
				d: "M13.197 1.88326L14.1168 2.80305L2.80309 14.1168L1.8833 13.197L13.197 1.88326Z",
				fill: "currentColor"
			}));
		}
		/**
		* Load all Icon* components from the shared primitives module.
		*/
		function useIcons() {
			return (0, react.useMemo)(function() {
				var primitives = require("@deepseek-ai/dsh-client-ui-primitives");
				var result = [];
				for (var key in primitives) if (typeof primitives[key] === "function" && key.indexOf("Icon") === 0) result.push({
					name: key,
					displayName: key.replace(/^Icon/, "").replace(/\d+$/, ""),
					component: primitives[key]
				});
				result.sort(function(a, b) {
					return a.name < b.name ? -1 : a.name > b.name ? 1 : 0;
				});
				return result;
			}, []);
		}
		var IconCopyOutline16 = require("@deepseek-ai/dsh-client-ui-primitives").IconCopyOutline16;
		var IconGlobeOutline14 = require("@deepseek-ai/dsh-client-ui-primitives").IconGlobeOutline14;
		/** The trigger button rendered in the sidebar footer action row. */
		function TriggerButton({ wide, open, onOpen, t }) {
			return (0, react.createElement)("button", {
				type: "button",
				className: "dsys-trigger" + (wide ? "" : " dsys-trigger-rail"),
				"aria-haspopup": "dialog",
				"aria-expanded": open ? "true" : "false",
				title: t("trigger.label"),
				onClick: onOpen
			}, (0, react.createElement)(IconGlobeOutline14, { size: 16 }), wide ? (0, react.createElement)("span", { className: "dsys-trigger-label" }, t("trigger.label")) : null);
		}
		/** One icon preview card. */
		function IconCard({ name, displayName, component: IconComponent, onCopy, onCopySvg }) {
			var svgRef = (0, react.useRef)(null);
			var copySvg = (0, react.useCallback)(function(e) {
				e.stopPropagation();
				if (svgRef.current) {
					var svg = svgRef.current.querySelector("svg");
					if (svg) {
						if (typeof navigator !== "undefined" && navigator.clipboard) navigator.clipboard.writeText(svg.outerHTML);
						onCopySvg();
					}
				}
			}, [onCopySvg]);
			return (0, react.createElement)("div", {
				className: "dsys-icon-card",
				title: name,
				onClick: function() {
					onCopy(name);
				}
			}, (0, react.createElement)("button", {
				type: "button",
				className: "dsys-icon-svg-btn",
				onClick: copySvg
			}, (0, react.createElement)(IconCopyOutline16, { size: 12 }), (0, react.createElement)("span", null, "SVG")), (0, react.createElement)("div", {
				className: "dsys-icon-preview",
				ref: svgRef
			}, (0, react.createElement)(IconComponent, { size: 24 })), (0, react.createElement)("span", { className: "dsys-icon-name" }, displayName));
		}
		function IconsTab() {
			var icons = useIcons();
			var [query, setQuery] = (0, react.useState)("");
			var [sizeFilter, setSizeFilter] = (0, react.useState)("all");
			var inputRef = useAutoFocus();
			var { copy, toast } = useCopyToast();
			var sizes = (0, react.useMemo)(function() {
				var set = {};
				icons.forEach(function(icon) {
					var m = icon.name.match(/(\d+)$/);
					if (m) set[m[1]] = true;
				});
				return Object.keys(set).sort(function(a, b) {
					return Number(a) - Number(b);
				});
			}, [icons]);
			var filtered = icons.filter(function(icon) {
				if (query && icon.name.toLowerCase().indexOf(query.toLowerCase()) === -1) return false;
				if (sizeFilter !== "all") {
					var m = icon.name.match(/(\d+)$/);
					if (!m || m[1] !== sizeFilter) return false;
				}
				return true;
			});
			var pillOptions = (0, react.useMemo)(function() {
				var opts = [{
					key: "all",
					label: "全部 (" + icons.length + ")",
					active: sizeFilter === "all"
				}];
				sizes.forEach(function(sz) {
					var count = icons.filter(function(icon) {
						return icon.name.match(new RegExp(sz + "$"));
					}).length;
					opts.push({
						key: sz,
						label: sz + "px (" + count + ")",
						active: sizeFilter === sz
					});
				});
				return opts;
			}, [
				icons,
				sizes,
				sizeFilter
			]);
			return (0, react.createElement)("span", null, (0, react.createElement)(SearchBar, {
				inputRef,
				placeholder: "从 " + icons.length + " 个图标中搜索",
				query,
				onQueryChange: setQuery,
				onCopyFilePath: function() {
					copy("packages/client/ui-primitives/src/icons/index.tsx", "文件路径");
				}
			}), (0, react.createElement)(PillGroup, {
				options: pillOptions,
				onChange: setSizeFilter
			}), (0, react.createElement)("div", { className: "dsys-icon-grid" }, filtered.map(function(icon) {
				return (0, react.createElement)(IconCard, {
					key: icon.name,
					name: icon.name,
					displayName: icon.displayName,
					component: icon.component,
					onCopy: function(n) {
						copy(n);
					},
					onCopySvg: function() {
						copy("SVG", "SVG");
					}
				});
			})), toast);
		}
		function ColorsTab() {
			var groups = (0, react.useMemo)(function() {
				return getColorGroups();
			}, []);
			var [query, setQuery] = (0, react.useState)("");
			var [schemeMap, setSchemeMap] = (0, react.useState)({});
			var inputRef = useAutoFocus();
			var { copy, toast } = useCopyToast();
			var totalTokens = (0, react.useMemo)(function() {
				var count = 0;
				groups.forEach(function(g) {
					count += g.tokens.length;
				});
				return count;
			}, [groups]);
			var setScheme = (0, react.useCallback)(function(groupId, scheme) {
				setSchemeMap(function(prev) {
					var next = {};
					var k;
					for (k in prev) next[k] = prev[k];
					next[groupId] = scheme;
					return next;
				});
			}, []);
			var getScheme = (0, react.useCallback)(function(groupId) {
				return schemeMap[groupId] || "light";
			}, [schemeMap]);
			var lowerQuery = query.toLowerCase();
			var filteredGroups = groups.map(function(group) {
				if (!query) return {
					group,
					tokens: group.tokens
				};
				var matchedTokens = group.tokens.filter(function(token) {
					if (token.name.toLowerCase().indexOf(lowerQuery) !== -1) return true;
					if (token.light.ref && token.light.ref.toLowerCase().indexOf(lowerQuery) !== -1) return true;
					if (token.dark.ref && token.dark.ref.toLowerCase().indexOf(lowerQuery) !== -1) return true;
					if (token.displayName.toLowerCase().indexOf(lowerQuery) !== -1) return true;
					return false;
				});
				if (matchedTokens.length === 0) {
					if (group.label.zh.indexOf(query) !== -1 || group.label.en.toLowerCase().indexOf(lowerQuery) !== -1 || group.id.toLowerCase().indexOf(lowerQuery) !== -1) matchedTokens = group.tokens;
				}
				return {
					group,
					tokens: matchedTokens
				};
			}).filter(function(gt) {
				return gt.tokens.length > 0;
			});
			return (0, react.createElement)("span", null, (0, react.createElement)(SearchBar, {
				inputRef,
				placeholder: "从 " + totalTokens + " 个语义 Token 中搜索",
				query,
				onQueryChange: setQuery,
				onCopyFilePath: function() {
					copy("packages/client/ui-theme/src/styles/design-platform.css", "文件路径");
				}
			}), (0, react.createElement)("div", null, filteredGroups.map(function(gt) {
				return (0, react.createElement)(ColorGroup, {
					key: gt.group.id,
					group: gt.group,
					tokens: gt.tokens,
					scheme: getScheme(gt.group.id),
					onSchemeChange: function(s) {
						setScheme(gt.group.id, s);
					},
					onCopy: function(val, label) {
						copy(val, label);
					}
				});
			})), toast);
		}
		/** One color group: title + light/dark sub-tabs + 3-column table. */
		function ColorGroup({ group, tokens, scheme, onSchemeChange, onCopy }) {
			var subTabs = [{
				key: "light",
				label: "亮色",
				active: scheme === "light"
			}, {
				key: "dark",
				label: "暗色",
				active: scheme === "dark"
			}];
			return (0, react.createElement)(Group, {
				title: group.label.zh,
				headerRight: (0, react.createElement)(PillGroup, {
					options: subTabs,
					onChange: onSchemeChange
				})
			}, (0, react.createElement)(TokenTable, { columns: [
				{
					key: "token",
					label: "Token",
					className: "dsys-color-col-swatch"
				},
				{
					key: "ref",
					label: "静态 Token",
					className: "dsys-color-col-ref"
				},
				{
					key: "value",
					label: "色值",
					className: "dsys-color-col-value"
				}
			] }, tokens.map(function(token) {
				var data = scheme === "dark" ? token.dark : token.light;
				return (0, react.createElement)(TokenRow, {
					key: token.name,
					title: token.name,
					onCopy: function(val) {
						onCopy(val, val);
					}
				}, (0, react.createElement)(TokenCell, {
					className: "dsys-color-col-swatch",
					dataCol: token.name
				}, (0, react.createElement)("span", {
					className: "dsys-color-swatch",
					style: { background: data.value }
				}), (0, react.createElement)("span", { className: "dsys-token-name" }, token.displayName)), (0, react.createElement)(TokenCell, {
					className: "dsys-color-col-ref",
					dataCol: data.ref || ""
				}, data.ref ? [(0, react.createElement)("span", {
					key: "s",
					className: "dsys-color-swatch",
					style: { background: data.value }
				}), (0, react.createElement)("span", {
					key: "n",
					className: "dsys-token-name"
				}, data.ref)] : (0, react.createElement)("span", { className: "dsys-color-no-ref" }, "—")), (0, react.createElement)(TokenCell, {
					className: "dsys-color-col-value",
					dataCol: data.value
				}, (0, react.createElement)("span", {
					className: "dsys-token-prop",
					style: { textTransform: "uppercase" }
				}, data.value)));
			})));
		}
		function FontsTab() {
			var groups = (0, react.useMemo)(function() {
				return getFontGroups();
			}, []);
			var [query, setQuery] = (0, react.useState)("");
			var inputRef = useAutoFocus();
			var { copy, toast } = useCopyToast();
			var totalTokens = (0, react.useMemo)(function() {
				var count = 0;
				groups.forEach(function(g) {
					count += g.tokens.length;
				});
				return count;
			}, [groups]);
			var lowerQuery = query.toLowerCase();
			var filteredGroups = groups.map(function(group) {
				if (!query) return {
					group,
					tokens: group.tokens
				};
				var matchedTokens = group.tokens.filter(function(token) {
					if (token.name.toLowerCase().indexOf(lowerQuery) !== -1) return true;
					if (token.displayName.toLowerCase().indexOf(lowerQuery) !== -1) return true;
					if (token.size.toLowerCase().indexOf(lowerQuery) !== -1) return true;
					if (token.weight.toLowerCase().indexOf(lowerQuery) !== -1) return true;
					if (token.lineHeight.toLowerCase().indexOf(lowerQuery) !== -1) return true;
					return false;
				});
				if (matchedTokens.length === 0) {
					if (group.label.zh.indexOf(query) !== -1 || group.label.en.toLowerCase().indexOf(lowerQuery) !== -1 || group.id.toLowerCase().indexOf(lowerQuery) !== -1) matchedTokens = group.tokens;
				}
				return {
					group,
					tokens: matchedTokens
				};
			}).filter(function(gt) {
				return gt.tokens.length > 0;
			});
			return (0, react.createElement)("span", null, (0, react.createElement)(SearchBar, {
				inputRef,
				placeholder: "从 " + totalTokens + " 个字体 Token 中搜索",
				query,
				onQueryChange: setQuery,
				onCopyFilePath: function() {
					copy("packages/client/ui-theme/src/styles/gradient-shadow-text.css", "文件路径");
				}
			}), (0, react.createElement)("div", null, filteredGroups.map(function(gt) {
				return (0, react.createElement)(FontGroup, {
					key: gt.group.id,
					group: gt.group,
					tokens: gt.tokens,
					onCopy: function(val) {
						copy(val);
					}
				});
			})), toast);
		}
		/** One font group: title + 4-column table. */
		function FontGroup({ group, tokens, onCopy }) {
			return (0, react.createElement)(Group, { title: group.label.zh }, (0, react.createElement)(TokenTable, { columns: [
				{
					key: "token",
					label: "Token",
					className: "dsys-font-col-token"
				},
				{
					key: "size",
					label: "Size",
					className: "dsys-font-col-size"
				},
				{
					key: "weight",
					label: "Weight",
					className: "dsys-font-col-weight"
				},
				{
					key: "leading",
					label: "Line Height",
					className: "dsys-font-col-leading"
				}
			] }, tokens.map(function(token) {
				return (0, react.createElement)(TokenRow, {
					key: token.name,
					title: token.name,
					onCopy
				}, (0, react.createElement)(TokenCell, {
					className: "dsys-font-col-token",
					dataCol: token.name
				}, (0, react.createElement)("span", { className: "dsys-token-name" }, token.displayName)), (0, react.createElement)(TokenCell, {
					className: "dsys-font-col-size",
					dataCol: token.size
				}, (0, react.createElement)("span", { className: "dsys-token-prop" }, token.size)), (0, react.createElement)(TokenCell, {
					className: "dsys-font-col-weight",
					dataCol: token.weight
				}, (0, react.createElement)("span", { className: "dsys-token-prop" }, token.weight)), (0, react.createElement)(TokenCell, {
					className: "dsys-font-col-leading",
					dataCol: token.lineHeight
				}, (0, react.createElement)("span", { className: "dsys-token-prop" }, token.lineHeight)));
			})));
		}
		function AnimationTab() {
			var tokens = (0, react.useMemo)(function() {
				return getMotionTokens();
			}, []);
			var [query, setQuery] = (0, react.useState)("");
			var inputRef = useAutoFocus();
			var { copy, toast } = useCopyToast();
			var lowerQuery = query.toLowerCase();
			var easingTokens = tokens.filter(function(t) {
				if (t.category !== "easing") return false;
				if (query && t.name.toLowerCase().indexOf(lowerQuery) === -1) return false;
				return true;
			});
			var durationTokens = tokens.filter(function(t) {
				if (t.category !== "duration") return false;
				if (query && t.name.toLowerCase().indexOf(lowerQuery) === -1) return false;
				return true;
			});
			return (0, react.createElement)("span", null, (0, react.createElement)(SearchBar, {
				inputRef,
				placeholder: "从 " + tokens.length + " 个动画 Token 中搜索",
				query,
				onQueryChange: setQuery,
				onCopyFilePath: function() {
					copy("packages/client/ui-theme/src/styles/base.css", "文件路径");
				}
			}), easingTokens.length > 0 ? (0, react.createElement)(AnimGroup, {
				key: "easing",
				title: "缓动函数",
				tokens: easingTokens,
				onCopy: function(val) {
					copy(val);
				}
			}) : null, durationTokens.length > 0 ? (0, react.createElement)(AnimGroup, {
				key: "duration",
				title: "过渡时长",
				tokens: durationTokens,
				onCopy: function(val) {
					copy(val);
				}
			}) : null, toast);
		}
		/** One group of animation tokens: title + 2-column table. */
		function AnimGroup({ title, tokens, onCopy }) {
			return (0, react.createElement)(Group, { title }, (0, react.createElement)(TokenTable, { columns: [{
				key: "token",
				label: "Token",
				className: "dsys-anim-col-token"
			}, {
				key: "value",
				label: "Value",
				className: "dsys-anim-col-value"
			}] }, tokens.map(function(token) {
				return (0, react.createElement)(TokenRow, {
					key: token.name,
					title: token.name,
					onCopy
				}, (0, react.createElement)(TokenCell, {
					className: "dsys-anim-col-token",
					dataCol: token.name
				}, (0, react.createElement)("span", { className: "dsys-token-name" }, token.displayName)), (0, react.createElement)(TokenCell, {
					className: "dsys-anim-col-value",
					dataCol: token.value
				}, (0, react.createElement)("span", { className: "dsys-token-prop" }, token.value)));
			})));
		}
		/** Tab bar row. */
		function TabBar({ activeTab, onSelect, t }) {
			var tabs = [
				{
					id: "icons",
					label: t("tab.icons")
				},
				{
					id: "colors",
					label: t("tab.colors")
				},
				{
					id: "fonts",
					label: t("tab.fonts")
				},
				{
					id: "animation",
					label: t("tab.animation")
				},
				{
					id: "components",
					label: t("tab.components")
				}
			];
			return (0, react.createElement)("div", { className: "dsys-tabs" }, tabs.map(function(tab) {
				var active = tab.id === activeTab;
				return (0, react.createElement)("button", {
					key: tab.id,
					type: "button",
					className: "dsys-tab" + (active ? " dsys-tab-active" : ""),
					onClick: function() {
						onSelect(tab.id);
					}
				}, tab.label);
			}));
		}
		/** The full-viewport overlay panel with tab navigation. */
		function DesignPanel({ t, onClose }) {
			var [activeTab, setActiveTab] = (0, react.useState)("icons");
			(0, react.useEffect)(function() {
				var onKeyDown = function(e) {
					if (e.key === "Escape") onClose();
				};
				document.addEventListener("keydown", onKeyDown);
				return function() {
					document.removeEventListener("keydown", onKeyDown);
				};
			}, [onClose]);
			return (0, react.createElement)("div", {
				className: "dsys-overlay",
				role: "presentation"
			}, (0, react.createElement)("div", {
				className: "dsys-mask",
				"aria-hidden": "true",
				onClick: onClose
			}), (0, react.createElement)("div", {
				className: "dsys-panel",
				role: "dialog",
				"aria-modal": "true",
				"aria-label": t("panel.title")
			}, (0, react.createElement)("div", { className: "dsys-header" }, (0, react.createElement)("span", { className: "dsys-title" }, t("panel.title")), (0, react.createElement)("button", {
				type: "button",
				className: "dsys-close",
				onClick: onClose
			}, (0, react.createElement)(CloseIcon, null), (0, react.createElement)("span", { className: "dsys-hidden-label" }, t("panel.close")))), (0, react.createElement)(TabBar, {
				activeTab,
				onSelect: setActiveTab,
				t
			}), (0, react.createElement)("div", { className: "dsys-body" + (activeTab === "components" ? " dsys-body-nopad" : "") }, activeTab === "icons" ? (0, react.createElement)(IconsTab) : activeTab === "colors" ? (0, react.createElement)(ColorsTab) : activeTab === "fonts" ? (0, react.createElement)(FontsTab) : activeTab === "animation" ? (0, react.createElement)(AnimationTab) : activeTab === "components" ? (0, react.createElement)(ComponentPlayground) : null)));
		}
		function apply(ctx) {
			injectStyle();
			var t = function(key) {
				return key;
			};
			try {
				ctx.locale.register(ID, "zh", ZH);
				ctx.locale.register(ID, "en", EN);
				t = ctx.locale.bind(ID);
			} catch (error) {
				console.error(ID + ": locale registration failed: " + String(error));
			}
			function DesignSystemButton(props) {
				var wide = props.wide;
				var [open, setOpen] = (0, react.useState)(false);
				var [, setLocaleTick] = (0, react.useState)(0);
				(0, react.useEffect)(function() {
					return ctx.locale.subscribe(function() {
						setLocaleTick(function(x) {
							return x + 1;
						});
					});
				}, []);
				var onOpen = (0, react.useCallback)(function() {
					setOpen(true);
				}, []);
				var onClose = (0, react.useCallback)(function() {
					setOpen(false);
				}, []);
				return (0, react.createElement)(react.Fragment, null, (0, react.createElement)(TriggerButton, {
					wide,
					open,
					onOpen,
					t
				}), open ? (0, react.createElement)(DesignPanel, {
					t,
					onClose
				}) : null);
			}
			ctx.slots.inject("sidebar.footer.action", function() {
				return ctx.slots.register({
					name: "sidebar.footer.action",
					id: "design-system",
					order: 200,
					label: "Design System"
				}, function(props) {
					return (0, react.createElement)(DesignSystemButton, props);
				});
			});
		}
		//#endregion
		exports.apply = apply;
		exports.inject = inject;
		return module.exports;
	}
});

//# sourceMappingURL=client.js.map