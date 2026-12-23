import type { ComputedRef } from 'vue'
import { createContext } from '../shared/createContext'

export interface TabsContext {
  /** The active tab's value, or `undefined` before one is chosen. */
  value: ComputedRef<string | undefined>
  orientation: ComputedRef<'horizontal' | 'vertical'>
  /** `automatic` selects on arrow focus; `manual` waits for Enter or Space. */
  activationMode: ComputedRef<'automatic' | 'manual'>
  /** Whether arrow navigation wraps past the ends. */
  loop: ComputedRef<boolean>
  /** Activate a tab. */
  select: (value: string) => void
  /** Stable ids that tie a trigger to its panel. */
  triggerId: (value: string) => string
  contentId: (value: string) => string
  /** Triggers report their element so the list can order and move focus. */
  register: (el: HTMLElement) => void
  unregister: (el: HTMLElement) => void
  /** Registered triggers in document order, disabled ones included. */
  triggers: () => HTMLElement[]
}

export const [provideTabsContext, injectTabsContext] = createContext<TabsContext>('Tabs')
