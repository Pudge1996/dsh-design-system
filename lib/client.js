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
			cachedGroups$1 = parseFromDOM$1();
			return cachedGroups$1;
		}
		function parseFromDOM$1() {
			if (typeof document === "undefined") return [];
			var style = document.querySelector("style[data-plugin-css$=\"design-platform.css\"]");
			if (!style) return [];
			return parseCSS$1(style.textContent);
		}
		function parseCSS$1(css) {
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
			cachedGroups = parseFromDOM();
			return cachedGroups;
		}
		function parseFromDOM() {
			if (typeof document === "undefined") return [];
			var style = document.querySelector("style[data-plugin-css$=\"gradient-shadow-text.css\"]");
			if (!style) return [];
			return parseCSS(style.textContent);
		}
		/**
		* Parse font shorthand declarations from the CSS.
		* The CSS is minified in production — comments are stripped, so we cannot
		* rely on the "字体" section comment. Instead we scan the entire CSS for
		* --dsw-font-* shorthand properties and skip the longhand duplicates.
		*/
		function parseCSS(css) {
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
					displayName: formatDisplayName(name),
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
		function formatDisplayName(name) {
			return name.replace(/^--dsw-font-/, "");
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
		* Panel has two tabs: 图标 (Icons) — a flat grid of all 70 ic_ds_* glyphs
		* from @deepseek-ai/dsh-client-ui-primitives — and 颜色 (Colors), empty for now.
		*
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
			"tab.fonts": "字体"
		};
		const EN = {
			"trigger.label": "Design System",
			"panel.title": "Design System",
			"panel.close": "Close",
			"tab.icons": "Icons",
			"tab.colors": "Colors",
			"tab.fonts": "Fonts"
		};
		/** Inline CSS scoped under a plugin-owned data attribute on the overlay root. */
		const CSS = [
			".dsys-wrap { flex: 1; min-width: 0; display: flex; }",
			".dsys-wrap-rail { flex: none; }",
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
			"  position: fixed; inset: 0; z-index: 1000;",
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
			".dsys-size-filters {",
			"  display: flex; gap: 8px; padding-top: 12px; flex-wrap: wrap;",
			"}",
			".dsys-size-btn {",
			"  padding: 4px 12px; border: 1px solid var(--dsw-alias-border-l2);",
			"  border-radius: 999px; background: transparent; cursor: pointer;",
			"  font-family: inherit; font-size: 13px; line-height: 20px;",
			"  color: var(--dsw-alias-label-secondary);",
			"}",
			".dsys-size-btn:hover {",
			"  background: var(--dsw-alias-interactive-bg-hover);",
			"  color: var(--dsw-alias-label-primary);",
			"}",
			".dsys-size-btn-active {",
			"  background: var(--dsw-alias-label-primary);",
			"  color: var(--dsw-alias-bg-layer-2);",
			"  border-color: var(--dsw-alias-label-primary);",
			"}",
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
			".dsys-color-group {",
			"  padding-top: 20px;",
			"}",
			".dsys-color-group-header {",
			"  display: flex; align-items: center;",
			"  gap: 8px; padding-bottom: 12px;",
			"}",
			".dsys-color-group-title {",
			"  font-size: 14px; font-weight: 500; line-height: 22px;",
			"  color: var(--dsw-alias-label-primary); flex: none;",
			"}",
			".dsys-color-subtabs {",
			"  display: flex; gap: 4px;",
			"}",
			".dsys-color-subtab {",
			"  padding: 2px 12px; border: 1px solid var(--dsw-alias-border-l2);",
			"  border-radius: 999px; background: transparent; cursor: pointer;",
			"  font-family: inherit; font-size: 12px; line-height: 18px;",
			"  color: var(--dsw-alias-label-secondary);",
			"}",
			".dsys-color-subtab:hover {",
			"  background: var(--dsw-alias-interactive-bg-hover);",
			"  color: var(--dsw-alias-label-primary);",
			"}",
			".dsys-color-subtab-active {",
			"  background: var(--dsw-alias-label-primary);",
			"  color: var(--dsw-alias-bg-layer-2);",
			"  border-color: var(--dsw-alias-label-primary);",
			"}",
			".dsys-color-table {",
			"  width: 100%;",
			"}",
			".dsys-color-row {",
			"  display: flex; align-items: center; height: 40px;",
			"  border-bottom: 1px solid var(--dsw-alias-border-l1);",
			"  cursor: pointer; border-radius: 4px;",
			"}",
			".dsys-color-row:hover {",
			"  background: var(--dsw-alias-interactive-bg-hover);",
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
			".dsys-color-token-name {",
			"  font-size: 13px; line-height: 20px;",
			"  color: var(--dsw-alias-label-primary);",
			"  overflow: hidden; white-space: nowrap; text-overflow: ellipsis;",
			"  font-family: var(--ds-font-family-code);",
			"}",
			".dsys-color-value-text {",
			"  font-size: 13px; line-height: 20px;",
			"  color: var(--dsw-alias-label-primary);",
			"  font-family: var(--ds-font-family-code);",
			"  white-space: nowrap; text-transform: uppercase;",
			"}",
			".dsys-color-no-ref {",
			"  font-size: 13px; line-height: 20px;",
			"  color: var(--dsw-alias-label-dimmed);",
			"}",
			".dsys-color-header-row {",
			"  display: flex; align-items: center; height: 32px;",
			"  border-bottom: 1px solid var(--dsw-alias-border-l2);",
			"}",
			".dsys-color-header-text {",
			"  font-size: 12px; line-height: 18px; font-weight: 500;",
			"  color: var(--dsw-alias-label-tertiary);",
			"}",
			".dsys-font-group {",
			"  padding-top: 20px;",
			"}",
			".dsys-font-group-header {",
			"  display: flex; align-items: center;",
			"  gap: 8px; padding-bottom: 12px;",
			"}",
			".dsys-font-group-title {",
			"  font-size: 14px; font-weight: 500; line-height: 22px;",
			"  color: var(--dsw-alias-label-primary);",
			"}",
			".dsys-font-table {",
			"  width: 100%;",
			"}",
			".dsys-font-row {",
			"  display: flex; align-items: center; height: 40px;",
			"  border-bottom: 1px solid var(--dsw-alias-border-l1);",
			"  cursor: pointer; border-radius: 4px;",
			"}",
			".dsys-font-row:hover {",
			"  background: var(--dsw-alias-interactive-bg-hover);",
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
			".dsys-font-token-name {",
			"  font-size: 13px; line-height: 20px;",
			"  color: var(--dsw-alias-label-primary);",
			"  overflow: hidden; white-space: nowrap; text-overflow: ellipsis;",
			"  font-family: var(--ds-font-family-code);",
			"}",
			".dsys-font-prop {",
			"  font-size: 13px; line-height: 20px;",
			"  color: var(--dsw-alias-label-primary);",
			"  font-family: var(--ds-font-family-code);",
			"  white-space: nowrap;",
			"}",
			".dsys-font-header-row {",
			"  display: flex; align-items: center; height: 32px;",
			"  border-bottom: 1px solid var(--dsw-alias-border-l2);",
			"}",
			".dsys-font-header-text {",
			"  font-size: 12px; line-height: 18px; font-weight: 500;",
			"  color: var(--dsw-alias-label-tertiary);",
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
		/** Palette icon (16×16) — hand-authored glyph for the design-system trigger. */
		function PaletteIcon() {
			return (0, react.createElement)("svg", {
				width: 16,
				height: 16,
				viewBox: "0 0 16 16",
				fill: "none",
				"aria-hidden": "true"
			}, (0, react.createElement)("path", {
				d: "M8 0C3.58172 0 0 3.58172 0 8C0 12.4183 3.58172 16 8 16C8.28408 16 8.5641 15.9868 8.84082 15.9606C9.1803 15.9286 9.48433 15.7963 9.71777 15.5866C9.95139 15.3767 10.0938 15.1067 10.124 14.8184C10.1563 14.5091 10.0652 14.2026 9.86816 13.9641C9.76953 13.8444 9.6709 13.7237 9.57422 13.6016L9.57324 13.6006C9.47631 13.4782 9.38129 13.358 9.28809 13.2399C9.13376 13.0422 9.05374 12.8182 9.04395 12.5898C9.03223 12.3051 9.14163 12.0315 9.33887 11.834C9.53812 11.6345 9.80151 11.5258 10.0811 11.5254L10.0977 11.5254H10.0986C12.3184 11.5254 14.1172 9.72658 14.1172 7.50684C14.1172 3.36026 11.3797 0 8 0ZM8 1.35156C10.7065 1.35156 12.7656 4.0327 12.7656 7.50684C12.7656 8.9787 11.5717 10.1748 10.0996 10.1748C9.49749 10.1749 8.93015 10.3886 8.49805 10.7764C8.05963 11.1702 7.80638 11.7048 7.79004 12.2734C7.78701 12.3799 7.79094 12.4847 7.7998 12.5879C7.82061 12.8099 7.9168 13.0158 8.06934 13.1689C8.19288 13.2929 8.3191 13.4144 8.44727 13.5332C8.60279 13.6775 8.70657 13.8011 8.7627 13.9199C8.81738 14.0364 8.83255 14.1481 8.82324 14.2373C8.79367 14.5195 8.60322 14.6504 8.41699 14.6699C8.2793 14.6829 8.14003 14.6895 8 14.6895C4.30479 14.6895 1.31055 11.6952 1.31055 8C1.31055 4.30479 4.30479 1.31055 8 1.31055V1.35156Z",
				fill: "currentColor"
			}), (0, react.createElement)("circle", {
				cx: "5",
				cy: "5",
				r: "1.5",
				fill: "currentColor"
			}), (0, react.createElement)("circle", {
				cx: "9.5",
				cy: "4",
				r: "1.5",
				fill: "currentColor"
			}), (0, react.createElement)("circle", {
				cx: "4",
				cy: "9.5",
				r: "1.5",
				fill: "currentColor"
			}), (0, react.createElement)("circle", {
				cx: "9",
				cy: "10.5",
				r: "1.5",
				fill: "currentColor"
			}));
		}
		/** Close icon (14×14) — matches IconCloseOutline16 from @deepseek-ai/dsh-client-ui-primitives. */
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
		* Returns a sorted array of { name, displayName, component }.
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
		/** The trigger button rendered in the sidebar footer action row. */
		function TriggerButton({ wide, open, onOpen, t }) {
			return (0, react.createElement)("button", {
				type: "button",
				className: "dsys-trigger" + (wide ? "" : " dsys-trigger-rail"),
				"aria-haspopup": "dialog",
				"aria-expanded": open ? "true" : "false",
				title: t("trigger.label"),
				onClick: onOpen
			}, (0, react.createElement)(PaletteIcon, null), wide ? (0, react.createElement)("span", { className: "dsys-trigger-label" }, t("trigger.label")) : null);
		}
		/** One icon preview card. Click body copies component name; SVG button copies SVG. */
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
		/** Icons tab content: search + size filter + grid. */
		function IconsTab() {
			var icons = useIcons();
			var [query, setQuery] = (0, react.useState)("");
			var [sizeFilter, setSizeFilter] = (0, react.useState)("all");
			var [copied, setCopied] = (0, react.useState)(null);
			var inputRef = (0, react.useRef)(null);
			(0, react.useEffect)(function() {
				if (inputRef.current) inputRef.current.focus();
			}, []);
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
			var placeholder = "从 " + icons.length + " 个图标中搜索";
			var onCopy = (0, react.useCallback)(function(name) {
				if (typeof navigator !== "undefined" && navigator.clipboard) navigator.clipboard.writeText(name);
				setCopied({
					label: name,
					key: Date.now()
				});
			}, []);
			var onCopySvg = (0, react.useCallback)(function() {
				setCopied({
					label: "SVG",
					key: Date.now()
				});
			}, []);
			var onCopyFilePath = (0, react.useCallback)(function() {
				if (typeof navigator !== "undefined" && navigator.clipboard) navigator.clipboard.writeText("packages/client/ui-primitives/src/icons/index.tsx");
				setCopied({
					label: "文件路径",
					key: Date.now()
				});
			}, []);
			return (0, react.createElement)("span", null, (0, react.createElement)("div", { className: "dsys-search" }, (0, react.createElement)("input", {
				ref: inputRef,
				className: "dsys-search-input",
				type: "text",
				placeholder,
				value: query,
				onInput: function(e) {
					setQuery(e.target.value);
				}
			}), (0, react.createElement)("button", {
				type: "button",
				className: "dsys-search-copy-btn",
				onClick: onCopyFilePath
			}, "复制文件路径")), (0, react.createElement)("div", { className: "dsys-size-filters" }, (0, react.createElement)("button", {
				type: "button",
				className: "dsys-size-btn" + (sizeFilter === "all" ? " dsys-size-btn-active" : ""),
				onClick: function() {
					setSizeFilter("all");
				}
			}, "全部 (" + icons.length + ")"), sizes.map(function(sz) {
				var count = icons.filter(function(icon) {
					return icon.name.match(new RegExp(sz + "$"));
				}).length;
				return (0, react.createElement)("button", {
					key: sz,
					type: "button",
					className: "dsys-size-btn" + (sizeFilter === sz ? " dsys-size-btn-active" : ""),
					onClick: function() {
						setSizeFilter(sz);
					}
				}, sz + "px (" + count + ")");
			})), (0, react.createElement)("div", { className: "dsys-icon-grid" }, filtered.map(function(icon) {
				return (0, react.createElement)(IconCard, {
					key: icon.name,
					name: icon.name,
					displayName: icon.displayName,
					component: icon.component,
					onCopy,
					onCopySvg
				});
			})), copied !== null ? (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.Toast, {
				key: copied.key,
				text: "已复制 " + copied.label,
				onDone: function() {
					setCopied(null);
				}
			}) : null);
		}
		/** Colors tab content: search + groups with light/dark sub-tabs. */
		function ColorsTab() {
			var groups = (0, react.useMemo)(function() {
				return getColorGroups();
			}, []);
			var [query, setQuery] = (0, react.useState)("");
			var [schemeMap, setSchemeMap] = (0, react.useState)({});
			var [copied, setCopied] = (0, react.useState)(null);
			var inputRef = (0, react.useRef)(null);
			var totalTokens = (0, react.useMemo)(function() {
				var count = 0;
				groups.forEach(function(g) {
					count += g.tokens.length;
				});
				return count;
			}, [groups]);
			(0, react.useEffect)(function() {
				if (inputRef.current) inputRef.current.focus();
			}, []);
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
			var copyText = (0, react.useCallback)(function(text, label) {
				if (typeof navigator !== "undefined" && navigator.clipboard) navigator.clipboard.writeText(text);
				setCopied({
					label,
					key: Date.now()
				});
			}, []);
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
			return (0, react.createElement)("span", null, (0, react.createElement)("div", { className: "dsys-search" }, (0, react.createElement)("input", {
				ref: inputRef,
				className: "dsys-search-input",
				type: "text",
				placeholder: "从 " + totalTokens + " 个语义 Token 中搜索",
				value: query,
				onInput: function(e) {
					setQuery(e.target.value);
				}
			}), (0, react.createElement)("button", {
				type: "button",
				className: "dsys-search-copy-btn",
				onClick: function() {
					if (typeof navigator !== "undefined" && navigator.clipboard) navigator.clipboard.writeText("packages/client/ui-theme/src/styles/design-platform.css");
					setCopied({
						label: "文件路径",
						key: Date.now()
					});
				}
			}, "复制文件路径")), (0, react.createElement)("div", { className: "dsys-color-group-list" }, filteredGroups.map(function(gt) {
				return (0, react.createElement)(ColorGroup, {
					key: gt.group.id,
					group: gt.group,
					tokens: gt.tokens,
					scheme: getScheme(gt.group.id),
					onSchemeChange: function(s) {
						setScheme(gt.group.id, s);
					},
					onCopy: copyText
				});
			})), copied !== null ? (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.Toast, {
				key: copied.key,
				text: "已复制 " + copied.label,
				onDone: function() {
					setCopied(null);
				}
			}) : null);
		}
		/** One color group: title + light/dark sub-tabs + 3-column table. */
		function ColorGroup({ group, tokens, scheme, onSchemeChange, onCopy }) {
			return (0, react.createElement)("div", { className: "dsys-color-group" }, (0, react.createElement)("div", { className: "dsys-color-group-header" }, (0, react.createElement)("span", { className: "dsys-color-group-title" }, group.label.zh), (0, react.createElement)("div", { className: "dsys-color-subtabs" }, (0, react.createElement)("button", {
				type: "button",
				className: "dsys-color-subtab" + (scheme === "light" ? " dsys-color-subtab-active" : ""),
				onClick: function() {
					onSchemeChange("light");
				}
			}, "亮色"), (0, react.createElement)("button", {
				type: "button",
				className: "dsys-color-subtab" + (scheme === "dark" ? " dsys-color-subtab-active" : ""),
				onClick: function() {
					onSchemeChange("dark");
				}
			}, "暗色"))), (0, react.createElement)("div", { className: "dsys-color-table" }, (0, react.createElement)("div", { className: "dsys-color-header-row" }, (0, react.createElement)("div", { className: "dsys-color-col-swatch" }, (0, react.createElement)("span", { className: "dsys-color-header-text" }, "Token")), (0, react.createElement)("div", { className: "dsys-color-col-ref" }, (0, react.createElement)("span", { className: "dsys-color-header-text" }, "静态 Token")), (0, react.createElement)("div", { className: "dsys-color-col-value" }, (0, react.createElement)("span", { className: "dsys-color-header-text" }, "色值"))), tokens.map(function(token) {
				var data = scheme === "dark" ? token.dark : token.light;
				return (0, react.createElement)("div", {
					key: token.name,
					className: "dsys-color-row",
					title: token.name,
					onClick: function(e) {
						var col = e.target.closest("[data-col]");
						if (!col) return;
						var val = col.getAttribute("data-col");
						if (!val) return;
						onCopy(val, val);
					}
				}, (0, react.createElement)("div", {
					className: "dsys-color-col-swatch",
					"data-col": token.name
				}, (0, react.createElement)("span", {
					className: "dsys-color-swatch",
					style: { background: data.value }
				}), (0, react.createElement)("span", { className: "dsys-color-token-name" }, token.displayName)), (0, react.createElement)("div", {
					className: "dsys-color-col-ref",
					"data-col": data.ref || ""
				}, data.ref ? [(0, react.createElement)("span", {
					key: "s",
					className: "dsys-color-swatch",
					style: { background: data.value }
				}), (0, react.createElement)("span", {
					key: "n",
					className: "dsys-color-token-name"
				}, data.ref)] : (0, react.createElement)("span", { className: "dsys-color-no-ref" }, "—")), (0, react.createElement)("div", {
					className: "dsys-color-col-value",
					"data-col": data.value
				}, (0, react.createElement)("span", { className: "dsys-color-value-text" }, data.value)));
			})));
		}
		/** Fonts tab content: search + two groups (UI, Markdown). */
		function FontsTab() {
			var groups = (0, react.useMemo)(function() {
				return getFontGroups();
			}, []);
			var [query, setQuery] = (0, react.useState)("");
			var [copied, setCopied] = (0, react.useState)(null);
			var inputRef = (0, react.useRef)(null);
			var totalTokens = (0, react.useMemo)(function() {
				var count = 0;
				groups.forEach(function(g) {
					count += g.tokens.length;
				});
				return count;
			}, [groups]);
			(0, react.useEffect)(function() {
				if (inputRef.current) inputRef.current.focus();
			}, []);
			var copyText = (0, react.useCallback)(function(text) {
				if (typeof navigator !== "undefined" && navigator.clipboard) navigator.clipboard.writeText(text);
				setCopied({
					label: text,
					key: Date.now()
				});
			}, []);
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
			return (0, react.createElement)("span", null, (0, react.createElement)("div", { className: "dsys-search" }, (0, react.createElement)("input", {
				ref: inputRef,
				className: "dsys-search-input",
				type: "text",
				placeholder: "从 " + totalTokens + " 个字体 Token 中搜索",
				value: query,
				onInput: function(e) {
					setQuery(e.target.value);
				}
			}), (0, react.createElement)("button", {
				type: "button",
				className: "dsys-search-copy-btn",
				onClick: function() {
					if (typeof navigator !== "undefined" && navigator.clipboard) navigator.clipboard.writeText("packages/client/ui-theme/src/styles/gradient-shadow-text.css");
					setCopied({
						label: "文件路径",
						key: Date.now()
					});
				}
			}, "复制文件路径")), (0, react.createElement)("div", { className: "dsys-color-group-list" }, filteredGroups.map(function(gt) {
				return (0, react.createElement)(FontGroup, {
					key: gt.group.id,
					group: gt.group,
					tokens: gt.tokens,
					onCopy: copyText
				});
			})), copied !== null ? (0, react.createElement)(_deepseek_ai_dsh_client_ui_primitives.Toast, {
				key: copied.key,
				text: "已复制 " + copied.label,
				onDone: function() {
					setCopied(null);
				}
			}) : null);
		}
		/** One font group: title + 4-column table. */
		function FontGroup({ group, tokens, onCopy }) {
			return (0, react.createElement)("div", { className: "dsys-font-group" }, (0, react.createElement)("div", { className: "dsys-font-group-header" }, (0, react.createElement)("span", { className: "dsys-font-group-title" }, group.label.zh)), (0, react.createElement)("div", { className: "dsys-font-table" }, (0, react.createElement)("div", { className: "dsys-font-header-row" }, (0, react.createElement)("div", { className: "dsys-font-col-token" }, (0, react.createElement)("span", { className: "dsys-font-header-text" }, "Token")), (0, react.createElement)("div", { className: "dsys-font-col-size" }, (0, react.createElement)("span", { className: "dsys-font-header-text" }, "Size")), (0, react.createElement)("div", { className: "dsys-font-col-weight" }, (0, react.createElement)("span", { className: "dsys-font-header-text" }, "Weight")), (0, react.createElement)("div", { className: "dsys-font-col-leading" }, (0, react.createElement)("span", { className: "dsys-font-header-text" }, "Line Height"))), tokens.map(function(token) {
				return (0, react.createElement)("div", {
					key: token.name,
					className: "dsys-font-row",
					title: token.name,
					onClick: function(e) {
						var col = e.target.closest("[data-col]");
						if (!col) return;
						var val = col.getAttribute("data-col");
						if (!val) return;
						onCopy(val);
					}
				}, (0, react.createElement)("div", {
					className: "dsys-font-col-token",
					"data-col": token.name
				}, (0, react.createElement)("span", { className: "dsys-font-token-name" }, token.displayName)), (0, react.createElement)("div", {
					className: "dsys-font-col-size",
					"data-col": token.size
				}, (0, react.createElement)("span", { className: "dsys-font-prop" }, token.size)), (0, react.createElement)("div", {
					className: "dsys-font-col-weight",
					"data-col": token.weight
				}, (0, react.createElement)("span", { className: "dsys-font-prop" }, token.weight)), (0, react.createElement)("div", {
					className: "dsys-font-col-leading",
					"data-col": token.lineHeight
				}, (0, react.createElement)("span", { className: "dsys-font-prop" }, token.lineHeight)));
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
			}), (0, react.createElement)("div", { className: "dsys-body" }, activeTab === "icons" ? (0, react.createElement)(IconsTab) : activeTab === "colors" ? (0, react.createElement)(ColorsTab) : activeTab === "fonts" ? (0, react.createElement)(FontsTab) : null)));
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
				return (0, react.createElement)("span", { className: "dsys-wrap" + (wide ? "" : " dsys-wrap-rail") }, (0, react.createElement)(TriggerButton, {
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