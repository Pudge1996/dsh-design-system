/**
 * dsh-design-system — host half.
 *
 * The browser half owns the entire UI (sidebar footer action button + overlay
 * panel) through the `sidebar.footer.action` slot. There are no commands,
 * services, or session hooks to register here, but the bundle manifest expects
 * `lib/index.js` to exist, so this file is a minimal apply() stub.
 */
export function apply() {
  // no-op: the client half is self-contained.
}
