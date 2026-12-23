import { describe, it, expect, afterEach, vi } from 'vitest'
import { enableAutoUnmount, mount, flushPromises } from '@vue/test-utils'
import { defineComponent, h, nextTick } from 'vue'
import ConfirmRoot from '../ConfirmRoot.vue'
import ConfirmContent from '../ConfirmContent.vue'
import ConfirmCancel from '../ConfirmCancel.vue'
import ConfirmAccept from '../ConfirmAccept.vue'
import { cancelAllConfirms, requestConfirm, type ConfirmOptions } from '../queue'
import DialogTitle from '../../dialog/DialogTitle.vue'

enableAutoUnmount(afterEach)
afterEach(() => cancelAllConfirms())

function mountHost() {
  const Host = defineComponent({
    setup: () => () =>
      h(ConfirmRoot, null, {
        default: ({ options }: { options: ConfirmOptions }) =>
          h(ConfirmContent, () => [
            h(DialogTitle, () => options.title),
            h(ConfirmAccept, () => options.confirmLabel ?? 'OK'),
            h(ConfirmCancel, () => 'Cancel'),
          ]),
      }),
  })
  return mount(Host, { attachTo: document.body })
}

async function settle() {
  await flushPromises()
  await nextTick()
}

const dialog = () => document.querySelector('[role="alertdialog"]') as HTMLElement | null
const button = (text: string) =>
  [...document.querySelectorAll('button')].find((b) => b.textContent === text)!

describe('Confirm', () => {
  it('renders the request as an alertdialog with focus on cancel', async () => {
    mountHost()
    void requestConfirm({ title: 'Delete the route?', confirmLabel: 'Delete' })
    await settle()

    expect(dialog()?.getAttribute('aria-modal')).toBe('true')
    expect(dialog()?.textContent).toContain('Delete the route?')
    expect(document.activeElement).toBe(button('Cancel'))
  })

  it('resolves true on accept and false on cancel', async () => {
    mountHost()
    const first = requestConfirm({ title: 'One' })
    await settle()
    button('OK').click()
    await expect(first).resolves.toBe(true)
    await settle()
    expect(dialog()).toBeNull()

    const second = requestConfirm({ title: 'Two' })
    await settle()
    button('Cancel').click()
    await expect(second).resolves.toBe(false)
  })

  it('treats Escape as cancel', async () => {
    mountHost()
    const answer = requestConfirm({ title: 'Leave?' })
    await settle()
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await expect(answer).resolves.toBe(false)
  })

  it('shows queued requests one after another', async () => {
    mountHost()
    const first = requestConfirm({ title: 'First' })
    const second = requestConfirm({ title: 'Second' })
    await settle()
    expect(dialog()?.textContent).toContain('First')

    button('OK').click()
    await expect(first).resolves.toBe(true)
    await settle()
    expect(dialog()?.textContent).toContain('Second')
    button('Cancel').click()
    await expect(second).resolves.toBe(false)
  })

  it('returns focus to where it was', async () => {
    const outside = document.createElement('button')
    document.body.appendChild(outside)
    outside.focus()
    mountHost()
    const answer = requestConfirm({ title: 'Sure?' })
    await settle()
    button('OK').click()
    await answer
    await settle()
    expect(document.activeElement).toBe(outside)
    outside.remove()
  })

  it('resolves false at once, with a warning, when no host is mounted', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    await expect(requestConfirm({ title: 'Nobody home' })).resolves.toBe(false)
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('<ConfirmRoot>'))
    warn.mockRestore()
  })

  it('cancels pending requests when the last host unmounts', async () => {
    const wrapper = mountHost()
    const answer = requestConfirm({ title: 'Orphan' })
    await settle()
    wrapper.unmount()
    await expect(answer).resolves.toBe(false)
  })
})
