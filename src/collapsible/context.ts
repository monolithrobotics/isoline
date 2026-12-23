import type { ComputedRef } from 'vue'
import { createContext } from '../shared/createContext'

export interface CollapsibleContext {
  open: ComputedRef<boolean>
  disabled: ComputedRef<boolean>
  contentId: string
  /** Open it if closed, close it if open. Ignored while disabled. */
  toggle: () => void
}

export const [provideCollapsibleContext, injectCollapsibleContext] =
  createContext<CollapsibleContext>('Collapsible')
