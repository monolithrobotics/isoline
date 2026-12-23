import { computed, shallowRef } from 'vue'

/**
 * What a confirmation asks. The library renders none of it — these are the
 * fields every confirm prompt ends up with, typed so a host's template can
 * read them, plus anything else the host wants to pass through.
 */
export interface ConfirmOptions {
  title?: string
  description?: string
  confirmLabel?: string
  cancelLabel?: string
  /** For the host to style the confirm button as dangerous. */
  destructive?: boolean
  [key: string]: unknown
}

export interface ConfirmRequest {
  id: number
  options: ConfirmOptions
  resolve: (confirmed: boolean) => void
}

/**
 * The pending confirmations, oldest first. Module-level rather than provided:
 * the code that needs to ask is often not a component at all — an API
 * interceptor, a router guard, a store action — and has no tree to inject from.
 */
const queue = shallowRef<ConfirmRequest[]>([])
let nextId = 1
let hosts = 0

/** The request on screen now: the oldest. Later ones wait their turn. */
export const currentRequest = computed(() => queue.value[0])

/**
 * Count a mounted `<ConfirmRoot>`. The returned function un-counts it and,
 * when it was the last one, cancels whatever is pending: a request with no
 * host can never be answered, and its caller would await it forever.
 */
export function registerHost() {
  hosts += 1
  return () => {
    hosts -= 1
    if (hosts === 0) cancelAllConfirms()
  }
}

/**
 * Ask, and wait for the answer: `true` for confirm, `false` for cancel,
 * Escape, or the host going away.
 *
 * ```ts
 * if (await requestConfirm({ title: 'Delete the route?', destructive: true })) remove()
 * ```
 *
 * Needs one `<ConfirmRoot>` mounted somewhere in the app to render it. Without
 * one the promise resolves `false` straight away, with a warning, rather than
 * hanging forever with nothing on screen.
 */
export function requestConfirm(options: ConfirmOptions = {}): Promise<boolean> {
  if (hosts === 0) {
    console.warn(
      '[isoline] requestConfirm() was called with no <ConfirmRoot> mounted. ' +
        'Mount one near the root of the app; the request was treated as cancelled.',
    )
    return Promise.resolve(false)
  }

  return new Promise((resolve) => {
    const request: ConfirmRequest = {
      id: nextId++,
      options,
      resolve: (confirmed) => {
        queue.value = queue.value.filter((item) => item !== request)
        resolve(confirmed)
      },
    }
    queue.value = [...queue.value, request]
  })
}

/** Cancel everything pending. For a logout, or a test's teardown. */
export function cancelAllConfirms() {
  for (const request of queue.value) request.resolve(false)
}
