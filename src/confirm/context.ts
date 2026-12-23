import { createContext } from '../shared/createContext'

export interface ConfirmContext {
  accept: () => void
  cancel: () => void
}

export const [provideConfirmContext, injectConfirmContext] =
  createContext<ConfirmContext>('Confirm')
