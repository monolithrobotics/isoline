import type { ComputedRef, Ref } from 'vue'
import { createContext } from '../shared/createContext'
import type { Listbox } from '../shared/listbox'

export interface ComboboxContext extends Pick<
  Listbox,
  'activeId' | 'register' | 'unregister' | 'items' | 'highlight' | 'moveHighlight'
> {
  /** The selected value, or `undefined` while nothing is selected. */
  value: ComputedRef<string | undefined>
  /** What is typed in the input. */
  query: ComputedRef<string>
  open: ComputedRef<boolean>
  disabled: ComputedRef<boolean>
  inputId: string
  contentId: string
  inputEl: Ref<HTMLElement | null>
  setQuery: (query: string) => void
  setOpen: (open: boolean) => void
  /** Pick an option: sets the value and the query to its text, then closes. */
  select: (value: string) => void
}

export const [provideComboboxContext, injectComboboxContext] =
  createContext<ComboboxContext>('Combobox')
