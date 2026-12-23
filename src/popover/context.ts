import type { ComputedRef, Ref } from 'vue'
import { createContext } from '../shared/createContext'

export interface PopoverContext {
  open: ComputedRef<boolean>
  triggerId: string
  contentId: string
  triggerEl: Ref<HTMLElement | null>
  show: () => void
  close: () => void
}

export const [providePopoverContext, injectPopoverContext] =
  createContext<PopoverContext>('Popover')
