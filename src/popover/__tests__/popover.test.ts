import { describe, it, expect, afterEach } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { defineComponent, h, nextTick, ref, type VNodeChild } from 'vue'
import PopoverRoot from '../PopoverRoot.vue'
import PopoverTrigger from '../PopoverTrigger.vue'
import PopoverContent from '../PopoverContent.vue'
import PopoverClose from '../PopoverClose.vue'
import Portal from '../../portal/Portal.vue'
import SelectRoot from '../../select/SelectRoot.vue'
import SelectTrigger from '../../select/SelectTrigger.vue'
import SelectItem from '../../select/SelectItem.vue'
import ListboxContent from '../../listbox/ListboxContent.vue'
import DialogRoot from '../../dialog/DialogRoot.vue'
import DialogContent from '../../dialog/DialogContent.vue'
import DialogOverlay from '../../dialog/DialogOverlay.vue'
import DialogTitle from '../../dialog/DialogTitle.vue'

enableAutoUnmount(afterEach)

function make(init: { open?: boolean; attrs?: object; content?: () => VNodeChild } = {}) {
  const open = ref(init.open ?? false)
  const Host = defineComponent({
    setup: () => () => [
      h(
        PopoverRoot,
        { open: open.value, 'onUpdate:open': (next: boolean) => (open.value = next) },
        () => [
          h(PopoverTrigger, { class: 'trigger' }, () => 'Filters'),
          h(Portal, () =>
            h(
              PopoverContent,
              { class: 'panel', ...init.attrs },
              init.content ??
                (() => [
                  h('input', { class: 'first' }),
                  h(PopoverClose, { class: 'last' }, () => 'Done'),
                ]),
            ),
          ),
        ],
      ),
      h('input', { class: 'outside' }),
    ],
  })
  mount(Host, { attachTo: document.body })
  return { open }
}

const $ = (selector: string) => document.querySelector<HTMLElement>(selector)!

async function settle() {
  for (let i = 0; i < 4; i++) await nextTick()
}

function press(key: string, init: KeyboardEventInit = {}) {
  const event = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    cancelable: true,
    ...init,
  })
  document.activeElement!.dispatchEvent(event)
  return event
}

const pointerdown = (el: Element) =>
  el.dispatchEvent(new Event('pointerdown', { bubbles: true }))

async function openIt() {
  $('.trigger').click()
  await settle()
}

describe('Popover', () => {
  it('wires the trigger to a panel named after it', async () => {
    make()
    expect($('.trigger').getAttribute('aria-expanded')).toBe('false')
    expect($('.trigger').getAttribute('aria-haspopup')).toBe('dialog')
    await openIt()
    expect($('.panel').getAttribute('role')).toBe('dialog')
    expect($('.panel').hasAttribute('aria-modal')).toBe(false)
    expect($('.trigger').getAttribute('aria-controls')).toBe($('.panel').id)
    expect($('.panel').getAttribute('aria-labelledby')).toBe($('.trigger').id)
  })

  it('lets aria-label replace the name taken from the trigger', async () => {
    make({ attrs: { 'aria-label': 'Filter the list' } })
    await openIt()
    expect($('.panel').getAttribute('aria-label')).toBe('Filter the list')
    expect($('.panel').hasAttribute('aria-labelledby')).toBe(false)
  })

  it('moves focus in, also when mounted already open', async () => {
    make({ open: true })
    await settle()
    expect(document.activeElement).toBe($('.first'))
  })

  it('focuses the panel when there is nothing in it to focus', async () => {
    make({ content: () => 'Only text' })
    await openIt()
    expect(document.activeElement).toBe($('.panel'))
  })

  it.each([
    ['Escape', () => press('Escape')],
    ['the close button', () => $('.last').click()],
  ])('closes with %s and gives focus back', async (_name, act) => {
    const { open } = make()
    await openIt()
    act()
    await settle()
    expect(open.value).toBe(false)
    expect(document.activeElement).toBe($('.trigger'))
  })

  it('gives focus back when the parent closes it', async () => {
    const { open } = make()
    await openIt()
    open.value = false
    await settle()
    expect(document.activeElement).toBe($('.trigger'))
  })

  it('closes on a press outside without pulling focus to the trigger', async () => {
    const { open } = make()
    await openIt()
    pointerdown($('.outside'))
    $('.outside').focus()
    await settle()
    expect(open.value).toBe(false)
    expect(document.activeElement).toBe($('.outside'))
  })

  it('leaves through either end with Tab', async () => {
    const { open } = make()
    await openIt()
    $('.last').focus()
    expect(press('Tab').defaultPrevented).toBe(false)
    expect(document.activeElement).toBe($('.trigger'))
    await settle()
    expect(open.value).toBe(false)

    await openIt()
    expect(press('Tab', { shiftKey: true }).defaultPrevented).toBe(true)
    await settle()
    expect(document.activeElement).toBe($('.trigger'))
    expect(open.value).toBe(false)
  })
})

describe('Popover with other layers', () => {
  it('stays open while a portalled list inside it is used', async () => {
    const listOpen = ref(false)
    const value = ref('a')
    const { open } = make({
      content: () =>
        h(
          SelectRoot,
          {
            modelValue: value.value,
            open: listOpen.value,
            'onUpdate:modelValue': (next: string) => (value.value = next),
            'onUpdate:open': (next: boolean) => (listOpen.value = next),
          },
          () => [
            h(SelectTrigger, { class: 'select' }, () => value.value),
            h(Portal, () =>
              h(ListboxContent, { class: 'list' }, () =>
                h(SelectItem, { value: 'b', class: 'option' }, () => 'b'),
              ),
            ),
          ],
        ),
    })
    await openIt()
    $('.select').click()
    await settle()
    pointerdown($('.option'))
    $('.option').dispatchEvent(new Event('pointerup', { bubbles: true }))
    await settle()
    expect(value.value).toBe('b')
    expect(open.value).toBe(true)

    $('.select').click()
    await settle()
    $('.select').focus()
    press('Escape')
    await settle()
    expect([listOpen.value, open.value]).toEqual([false, true])
  })

  it('stays open while a dialog opened from it is dismissed', async () => {
    const asking = ref(false)
    const { open } = make({
      content: () => [
        h('button', { class: 'ask', onClick: () => (asking.value = true) }, 'Ask'),
        h(
          DialogRoot,
          { open: asking.value, 'onUpdate:open': (v: boolean) => (asking.value = v) },
          () =>
            h(Portal, () => [
              h(DialogOverlay, { class: 'overlay' }),
              h(DialogContent, () => h(DialogTitle, () => 'Sure?')),
            ]),
        ),
      ],
    })
    await openIt()
    $('.ask').click()
    await settle()
    pointerdown($('.overlay'))
    await settle()
    expect([asking.value, open.value]).toEqual([false, true])
  })
})
