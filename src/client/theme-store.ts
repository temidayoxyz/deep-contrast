/**
 * Reactive bridge between the slot component and the Harness theme runtime:
 * an external store (`useSyncExternalStore` shape) that re-emits on the
 * runtime's `theme/change` event.
 *
 * @module dsh-deep-contrast/client/theme-store
 */
import type { ClientContextLike, ThemeRuntime, ThemeSnapshot } from '../harness-types.js'

/** External-store face of the theme runtime handed to the toggle component. */
export interface ThemeStore {
  subscribe(listener: () => void): () => void
  getSnapshot(): ThemeSnapshot
}

/**
 * Bind one store to the runtime. The `theme/change` subscription is owned by
 * a `ctx.effect`, so plugin disposal unsubscribes it with the rest of the
 * plugin lifetime; the store's own disposer only manages the component-side
 * listener set.
 * @param theme - the Harness theme runtime from the client context.
 * @param ctx - context carrying the `theme/change` event.
 * @returns the store.
 */
export function bindThemeStore(theme: ThemeRuntime, ctx: ClientContextLike): ThemeStore {
  const listeners = new Set<() => void>()
  // Cache the snapshot: `useSyncExternalStore` requires getSnapshot to return
  // the same reference until something actually changes, and the runtime may
  // mint a fresh object per call. The bridge refreshes the cache from the
  // event that already carries the new snapshot.
  let snapshot: ThemeSnapshot = theme.getTheme()
  ctx.effect(
    () => ctx.on('theme/change', (next) => {
      snapshot = next ?? theme.getTheme()
      for (const listener of [...listeners]) listener()
    }),
    'deep-contrast: theme change bridge',
  )
  return {
    subscribe(listener: () => void): () => void {
      listeners.add(listener)
      return () => { listeners.delete(listener) }
    },
    getSnapshot: () => snapshot,
  }
}
