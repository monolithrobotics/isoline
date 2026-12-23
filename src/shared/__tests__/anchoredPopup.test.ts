import { describe, it, expect, afterEach, vi } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { h, nextTick, ref } from 'vue'
import MenuRoot from '../../menu/MenuRoot.vue'
import MenuTrigger from '../../menu/MenuTrigger.vue'
import MenuContent from '../../menu/MenuContent.vue'
import SelectRoot from '../../select/SelectRoot.vue'
import SelectTrigger from '../../select/SelectTrigger.vue'
import SelectItem from '../../select/SelectItem.vue'
import ListboxContent from '../../listbox/ListboxContent.vue'
import DialogRoot from '../../dialog/DialogRoot.vue'
import DialogContent from '../../dialog/DialogContent.vue'

enableAutoUnmount(afterEach)
afterEach(() => vi.restoreAllMocks())

describe('popups', () => {
  it('are out of the page flow before they are measured', async () => {
    let positionWhenMeasured: string | undefined
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(function (
      this: HTMLElement,
    ) {
      if (this.getAttribute('role') === 'menu') {
        positionWhenMeasured ??= this.style.position
      }
      return 0
    })
    mount(MenuRoot, {
      props: { open: true },
      slots: { default: () => [h(MenuTrigger), h(MenuContent)] },
      attachTo: document.body,
    })
    await nextTick()
    expect(positionWhenMeasured).toBe('fixed')
  })

  it('take Escape before the dialog they are in', async () => {
    const menu = ref(true)
    const onDialog = vi.fn()
    const wrapper = mount(
      () =>
        h(DialogRoot, { open: true, 'onUpdate:open': onDialog }, () =>
          h(DialogContent, { 'aria-label': 'Edit' }, () =>
            h(
              MenuRoot,
              { open: menu.value, 'onUpdate:open': (v: boolean) => (menu.value = v) },
              () => [h(MenuTrigger), h(MenuContent)],
            ),
          ),
        ),
      { attachTo: document.body },
    )
    await nextTick()
    await wrapper.get('[role="menu"]').trigger('keydown', { key: 'Escape' })
    expect(menu.value).toBe(false)
    expect(onDialog).not.toHaveBeenCalled()

    await wrapper.get('button').trigger('keydown', { key: 'Escape' })
    expect(onDialog).toHaveBeenCalledWith(false)
  })

  it('leave focus on the trigger when a list is used with the mouse', async () => {
    const wrapper = mount(SelectRoot, {
      props: { open: true },
      slots: {
        default: () => [
          h(SelectTrigger),
          h(ListboxContent, () => h(SelectItem, { value: 'a' }, () => 'a')),
        ],
      },
      attachTo: document.body,
    })
    const event = new MouseEvent('mousedown', { bubbles: true, cancelable: true })
    wrapper.get('[role="option"]').element.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(true)
  })
})
