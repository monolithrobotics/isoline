import type { ComputedRef, Ref } from 'vue'
import { createContext } from '../shared/createContext'
import type { Listbox } from '../shared/listbox'

export interface MenuContext extends Pick<
  Listbox,
  | 'activeId'
  | 'register'
  | 'unregister'
  | 'items'
  | 'highlight'
  | 'moveHighlight'
  | 'typeahead'
> {
  open: ComputedRef<boolean>
  triggerId: string
  contentId: string
  triggerEl: Ref<HTMLElement | null>
  /** Open with focus on the first or last item. */
  openAt: (end: 'first' | 'last') => void
  /**
   * Close. `returnFocus` puts focus back on the trigger — after Escape or a
   * pick, where focus would otherwise fall to `<body>`; not after a press
   * outside, where the user has already put it somewhere.
   */
  close: (options?: { returnFocus?: boolean }) => void
}

export const [provideMenuContext, injectMenuContext] = createContext<MenuContext>('Menu')
