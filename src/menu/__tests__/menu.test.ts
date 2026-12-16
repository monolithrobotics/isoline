import { describe, it, expect, afterEach, vi } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { defineComponent, h, nextTick, ref } from 'vue'
import MenuRoot from '../MenuRoot.vue'
import MenuTrigger from '../MenuTrigger.vue'
import MenuContent from '../MenuContent.vue'
import MenuItem from '../MenuItem.vue'
import MenuSeparator from '../MenuSeparator.vue'
import MenuPortal from '../../portal/Portal.vue'

enableAutoUnmount(afterEach)

type Item = { label: string; disabled?: boolean; closeOnSelect?: boolean }
const ITEMS: Item[] = [{ label: 'Edit' }, { label: 'Export' }, { label: 'Delete' }]

function makeMenu(init: { open?: boolean; items?: Item[] } = {}) {
  const open = ref(init.open ?? false)
  const picked: string[] = []
  const items = init.items ?? ITEMS
  const Host = defineComponent({
    setup: () => () =>
      h(
        MenuRoot,
        { open: open.value, 'onUpdate:open': (next: boolean) => (open.value = next) },
        () => [
          h(MenuTrigger, { 'aria-label': 'More' }, () => '⋯'),
          h(MenuPortal, { disabled: true }, () =>
            h(MenuContent, () => [
              ...items.map((item) =>
                h(
                  MenuItem,
                  {
                    key: item.label,
                    disabled: item.disabled,
                    closeOnSelect: item.closeOnSelect,
                    onSelect: () => picked.push(item.label),
                  },
                  () => item.label,
                ),
              ),
              h(MenuSeparator),
            ]),
          ),
        ],
      ),
  })
  return { open, picked, wrapper: mount(Host, { attachTo: document.body }) }
}

async function settle() {
  await nextTick()
  await nextTick()
}

const focusedText = () => (document.activeElement as HTMLElement | null)?.textContent

describe('Menu', () => {
  it('wires the trigger to the menu', async () => {
    const { wrapper } = makeMenu()
    const button = wrapper.get('button')
    expect(button.attributes('aria-haspopup')).toBe('menu')
    expect(button.attributes('aria-expanded')).toBe('false')
    expect(wrapper.find('[role="menu"]').exists()).toBe(false)

    await button.trigger('click')
    await settle()
    const menu = wrapper.get('[role="menu"]')
    expect(button.attributes('aria-expanded')).toBe('true')
    expect(button.attributes('aria-controls')).toBe(menu.attributes('id'))
    expect(menu.attributes('aria-labelledby')).toBe(button.attributes('id'))
    expect(wrapper.find('[role="separator"]').exists()).toBe(true)
  })

  it('opens on ArrowDown at the first item and on ArrowUp at the last', async () => {
    const { wrapper, open } = makeMenu()
    await wrapper.get('button').trigger('keydown', { key: 'ArrowDown' })
    await settle()
    expect(focusedText()).toBe('Edit')

    open.value = false
    await settle()
    await wrapper.get('button').trigger('keydown', { key: 'ArrowUp' })
    await settle()
    expect(focusedText()).toBe('Delete')
  })

  it('moves focus with the arrows and skips disabled items', async () => {
    const { wrapper } = makeMenu({
      items: [
        { label: 'Edit' },
        { label: 'Export', disabled: true },
        { label: 'Delete' },
      ],
    })
    await wrapper.get('button').trigger('click')
    await settle()
    await wrapper.get('[role="menu"]').trigger('keydown', { key: 'ArrowDown' })
    expect(focusedText()).toBe('Delete')
    await wrapper.get('[role="menu"]').trigger('keydown', { key: 'Home' })
    expect(focusedText()).toBe('Edit')
  })

  it('jumps by typeahead', async () => {
    const { wrapper } = makeMenu()
    await wrapper.get('button').trigger('click')
    await settle()
    await wrapper.get('[role="menu"]').trigger('keydown', { key: 'd' })
    expect(focusedText()).toBe('Delete')
  })

  it('picks with Enter, closes and returns focus to the trigger', async () => {
    const { wrapper, picked, open } = makeMenu()
    await wrapper.get('button').trigger('click')
    await settle()
    const items = wrapper.findAll('[role="menuitem"]')
    await items[1]!.trigger('keydown', { key: 'Enter' })
    await settle()
    expect(picked).toEqual(['Export'])
    expect(open.value).toBe(false)
    expect(document.activeElement).toBe(wrapper.get('button').element)
  })

  it('keeps the menu open for closeOnSelect false', async () => {
    const { wrapper, picked, open } = makeMenu({
      items: [{ label: 'Pin', closeOnSelect: false }],
    })
    await wrapper.get('button').trigger('click')
    await settle()
    await wrapper.get('[role="menuitem"]').trigger('click')
    expect(picked).toEqual(['Pin'])
    expect(open.value).toBe(true)
  })

  it('ignores disabled items', async () => {
    const { wrapper, picked } = makeMenu({ items: [{ label: 'Edit', disabled: true }] })
    await wrapper.get('button').trigger('click')
    await settle()
    const item = wrapper.get('[role="menuitem"]')
    expect(item.attributes('aria-disabled')).toBe('true')
    await item.trigger('click')
    expect(picked).toEqual([])
  })

  it('closes on Escape and returns focus', async () => {
    const { wrapper, open } = makeMenu()
    await wrapper.get('button').trigger('click')
    await settle()
    await wrapper.get('[role="menu"]').trigger('keydown', { key: 'Escape' })
    expect(open.value).toBe(false)
    expect(document.activeElement).toBe(wrapper.get('button').element)
  })

  it('closes on a press outside without taking focus', async () => {
    const { wrapper, open } = makeMenu()
    const outside = document.createElement('input')
    document.body.appendChild(outside)
    await wrapper.get('button').trigger('click')
    await settle()

    outside.focus()
    outside.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    await settle()
    expect(open.value).toBe(false)
    expect(document.activeElement).toBe(outside)
    outside.remove()
  })

  it('throws a helpful error for a part outside the root', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect(() => mount(MenuItem)).toThrow(/outside <MenuRoot>/)
  })
})
