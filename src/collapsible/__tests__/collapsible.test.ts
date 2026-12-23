import { describe, it, expect, afterEach } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { defineComponent, h, ref } from 'vue'
import CollapsibleRoot from '../CollapsibleRoot.vue'
import CollapsibleTrigger from '../CollapsibleTrigger.vue'
import CollapsibleContent from '../CollapsibleContent.vue'

enableAutoUnmount(afterEach)

function make(init: { open?: boolean; disabled?: boolean; forceMount?: boolean } = {}) {
  const open = ref(init.open ?? false)
  const Host = defineComponent({
    setup: () => () =>
      h(
        CollapsibleRoot,
        {
          class: 'root',
          open: open.value,
          disabled: init.disabled,
          'onUpdate:open': (next: boolean) => (open.value = next),
        },
        () => [
          h(CollapsibleTrigger, () => 'Details'),
          h(CollapsibleContent, { class: 'body', forceMount: init.forceMount }, () =>
            h('input'),
          ),
        ],
      ),
  })
  return { open, wrapper: mount(Host, { attachTo: document.body }) }
}

describe('Collapsible', () => {
  it('points the trigger at content that exists even while closed', () => {
    const { wrapper } = make()
    const trigger = wrapper.get('button')
    expect(trigger.attributes('aria-expanded')).toBe('false')
    expect(wrapper.get('.body').attributes('id')).toBe(
      trigger.attributes('aria-controls'),
    )
    expect(wrapper.get('.body').attributes('hidden')).toBeDefined()
    expect(wrapper.find('input').exists()).toBe(false)
  })

  it('opens and closes from the trigger', async () => {
    const { wrapper, open } = make()
    await wrapper.get('button').trigger('click')
    expect(open.value).toBe(true)
    expect(wrapper.get('button').attributes('aria-expanded')).toBe('true')
    expect(wrapper.get('.body').attributes('hidden')).toBeUndefined()
    expect(wrapper.get('.root').attributes('data-state')).toBe('open')

    await wrapper.get('button').trigger('click')
    expect(open.value).toBe(false)
  })

  it('keeps what was typed with forceMount', async () => {
    const { wrapper } = make({ open: true, forceMount: true })
    await wrapper.get('input').setValue('half-written')
    await wrapper.get('button').trigger('click')
    expect(wrapper.get('.body').attributes('hidden')).toBeDefined()
    await wrapper.get('button').trigger('click')
    expect(wrapper.get('input').element.value).toBe('half-written')
  })

  it('stays as it is while disabled', async () => {
    const { wrapper, open } = make({ open: true, disabled: true })
    expect(wrapper.get('button').attributes('disabled')).toBeDefined()
    await wrapper.get('button').trigger('click')
    expect(open.value).toBe(true)
  })
})
