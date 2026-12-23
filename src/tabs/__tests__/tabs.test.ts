import { describe, it, expect, afterEach } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { defineComponent, h, nextTick, ref } from 'vue'
import TabsRoot from '../TabsRoot.vue'
import TabsList from '../TabsList.vue'
import TabsTrigger from '../TabsTrigger.vue'
import TabsContent from '../TabsContent.vue'

enableAutoUnmount(afterEach)

type Tab = { value: string; disabled?: boolean }
const TABS: Tab[] = [{ value: 'one' }, { value: 'two' }, { value: 'three' }]

function makeTabs(
  init: {
    value?: string
    tabs?: Tab[]
    orientation?: 'horizontal' | 'vertical'
    activationMode?: 'automatic' | 'manual'
    loop?: boolean
    forceMount?: boolean
  } = {},
) {
  const value = ref(init.value)
  const tabs = init.tabs ?? TABS
  const Host = defineComponent({
    setup: () => () =>
      h(
        TabsRoot,
        {
          modelValue: value.value,
          orientation: init.orientation,
          activationMode: init.activationMode,
          loop: init.loop,
          'onUpdate:modelValue': (next: string) => (value.value = next),
        },
        () => [
          h(TabsList, { ariaLabel: 'Sections' }, () =>
            tabs.map((tab) =>
              h(TabsTrigger, { ...tab, key: tab.value }, () => tab.value),
            ),
          ),
          ...tabs.map((tab) =>
            h(
              TabsContent,
              { value: tab.value, key: tab.value, forceMount: init.forceMount },
              () => `panel ${tab.value}`,
            ),
          ),
        ],
      ),
  })
  return { value, wrapper: mount(Host, { attachTo: document.body }) }
}

function triggers(wrapper: ReturnType<typeof makeTabs>['wrapper']) {
  return wrapper.findAll('[role="tab"]')
}

function trigger(wrapper: ReturnType<typeof makeTabs>['wrapper'], index: number) {
  const all = triggers(wrapper)
  const item = all[index]
  if (!item) throw new Error(`No tab at index ${index}; rendered ${all.length}.`)
  return item
}

describe('Tabs', () => {
  it('wires tablist, tabs and the active panel', () => {
    const { wrapper } = makeTabs({ value: 'two' })
    const list = wrapper.get('[role="tablist"]')
    expect(list.attributes('aria-label')).toBe('Sections')
    expect(list.attributes('aria-orientation')).toBe('horizontal')

    const tab = trigger(wrapper, 1)
    const panel = wrapper.get('[role="tabpanel"]')
    expect(tab.attributes('aria-selected')).toBe('true')
    expect(tab.attributes('aria-controls')).toBe(panel.attributes('id'))
    expect(panel.attributes('aria-labelledby')).toBe(tab.attributes('id'))
    expect(panel.text()).toBe('panel two')
  })

  it('makes only the active tab tabbable', () => {
    const { wrapper } = makeTabs({ value: 'three' })
    expect(triggers(wrapper).map((t) => t.attributes('tabindex'))).toEqual([
      '-1',
      '-1',
      '0',
    ])
  })

  it('falls back to the first enabled tab as the tab stop', async () => {
    const { wrapper } = makeTabs({
      tabs: [{ value: 'a', disabled: true }, { value: 'b' }],
    })
    await nextTick()
    expect(triggers(wrapper).map((t) => t.attributes('tabindex'))).toEqual(['-1', '0'])
  })

  it('activates on click', async () => {
    const { wrapper, value } = makeTabs({ value: 'one' })
    await trigger(wrapper, 2).trigger('click')
    expect(value.value).toBe('three')
    expect(wrapper.get('[role="tabpanel"]').text()).toBe('panel three')
  })

  it('moves and activates with the arrows, wrapping by default', async () => {
    const { wrapper, value } = makeTabs({ value: 'one' })
    ;(trigger(wrapper, 0).element as HTMLElement).focus()

    await trigger(wrapper, 0).trigger('keydown', { key: 'ArrowLeft' })
    expect(document.activeElement).toBe(trigger(wrapper, 2).element)
    expect(value.value).toBe('three')

    await trigger(wrapper, 2).trigger('keydown', { key: 'ArrowRight' })
    expect(value.value).toBe('one')
  })

  it('stops at the ends without loop', async () => {
    const { wrapper, value } = makeTabs({ value: 'three', loop: false })
    ;(trigger(wrapper, 2).element as HTMLElement).focus()
    await trigger(wrapper, 2).trigger('keydown', { key: 'ArrowRight' })
    expect(value.value).toBe('three')
  })

  it('jumps to the ends with Home and End, skipping disabled tabs', async () => {
    const { wrapper, value } = makeTabs({
      value: 'two',
      tabs: [{ value: 'one', disabled: true }, { value: 'two' }, { value: 'three' }],
    })
    ;(trigger(wrapper, 1).element as HTMLElement).focus()
    await trigger(wrapper, 1).trigger('keydown', { key: 'End' })
    expect(value.value).toBe('three')
    await trigger(wrapper, 2).trigger('keydown', { key: 'Home' })
    expect(value.value).toBe('two')
  })

  it('uses Up and Down when vertical and ignores Left and Right', async () => {
    const { wrapper, value } = makeTabs({ value: 'one', orientation: 'vertical' })
    ;(trigger(wrapper, 0).element as HTMLElement).focus()
    await trigger(wrapper, 0).trigger('keydown', { key: 'ArrowRight' })
    expect(value.value).toBe('one')
    await trigger(wrapper, 0).trigger('keydown', { key: 'ArrowDown' })
    expect(value.value).toBe('two')
  })

  it('in manual mode moves focus only, and Enter activates', async () => {
    const { wrapper, value } = makeTabs({ value: 'one', activationMode: 'manual' })
    ;(trigger(wrapper, 0).element as HTMLElement).focus()
    await trigger(wrapper, 0).trigger('keydown', { key: 'ArrowRight' })
    expect(document.activeElement).toBe(trigger(wrapper, 1).element)
    expect(value.value).toBe('one')

    await trigger(wrapper, 1).trigger('keydown', { key: 'Enter' })
    expect(value.value).toBe('two')
  })

  it('keeps inactive panels mounted but hidden with forceMount', () => {
    const { wrapper } = makeTabs({ value: 'one', forceMount: true })
    const panels = wrapper.findAll('[role="tabpanel"]')
    expect(panels).toHaveLength(3)
    expect(panels.map((p) => p.attributes('hidden') !== undefined)).toEqual([
      false,
      true,
      true,
    ])
  })
})
