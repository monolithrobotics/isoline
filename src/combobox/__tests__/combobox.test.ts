import { describe, it, expect, afterEach } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { computed, defineComponent, h, nextTick, ref } from 'vue'
import ComboboxRoot from '../ComboboxRoot.vue'
import ComboboxInput from '../ComboboxInput.vue'
import ComboboxItem from '../ComboboxItem.vue'
import ComboboxEmpty from '../ComboboxEmpty.vue'
import ComboboxContent from '../../listbox/ListboxContent.vue'
import ComboboxPortal from '../../portal/Portal.vue'

enableAutoUnmount(afterEach)

type Person = { value: string; label: string; disabled?: boolean }
const PEOPLE: Person[] = [
  { value: 'p1', label: 'Іваненко' },
  { value: 'p2', label: 'Петренко' },
  { value: 'p3', label: 'Петрук' },
]

function makeCombobox(
  init: { people?: Person[]; autoHighlight?: boolean; name?: string } = {},
) {
  const value = ref<string | undefined>()
  const query = ref('')
  const open = ref(false)
  const people = init.people ?? PEOPLE
  // The library does not filter; the consumer does.
  const matches = computed(() =>
    people.filter((p) => p.label.toLowerCase().includes(query.value.toLowerCase())),
  )

  const Host = defineComponent({
    setup: () => () =>
      h(
        'form',
        h(
          ComboboxRoot,
          {
            modelValue: value.value,
            query: query.value,
            open: open.value,
            autoHighlight: init.autoHighlight,
            name: init.name,
            'onUpdate:modelValue': (next: string) => (value.value = next),
            'onUpdate:query': (next: string) => (query.value = next),
            'onUpdate:open': (next: boolean) => (open.value = next),
          },
          () => [
            h(ComboboxInput, { 'aria-label': 'Person', placeholder: 'Search' }),
            h(ComboboxPortal, { disabled: true }, () =>
              h(ComboboxContent, () => [
                ...matches.value.map((p) =>
                  h(
                    ComboboxItem,
                    { key: p.value, value: p.value, disabled: p.disabled },
                    () => p.label,
                  ),
                ),
                h(ComboboxEmpty, () => 'Nothing found'),
              ]),
            ),
          ],
        ),
      ),
  })
  return { value, query, open, wrapper: mount(Host, { attachTo: document.body }) }
}

async function settle() {
  await nextTick()
  await nextTick()
  await nextTick()
}

async function type(wrapper: ReturnType<typeof makeCombobox>['wrapper'], text: string) {
  const input = wrapper.get('input[role="combobox"]')
  await input.setValue(text)
  await settle()
}

describe('Combobox', () => {
  it('puts consumer attributes on the input and wires ARIA', async () => {
    const { wrapper } = makeCombobox()
    const input = wrapper.get('input[role="combobox"]')
    expect(input.attributes('aria-label')).toBe('Person')
    expect(input.attributes('placeholder')).toBe('Search')
    expect(input.attributes('aria-expanded')).toBe('false')
    expect(input.attributes('aria-autocomplete')).toBe('list')

    await type(wrapper, 'п')
    const list = wrapper.get('[role="listbox"]')
    expect(input.attributes('aria-expanded')).toBe('true')
    expect(input.attributes('aria-controls')).toBe(list.attributes('id'))
    expect(list.attributes('aria-labelledby')).toBe(input.attributes('id'))
  })

  it('opens on typing and highlights the first match', async () => {
    const { wrapper, query } = makeCombobox()
    await type(wrapper, 'петр')
    expect(query.value).toBe('петр')
    const options = wrapper.findAll('[role="option"]')
    expect(options.map((o) => o.text())).toEqual(['Петренко', 'Петрук'])
    expect(wrapper.get('input').attributes('aria-activedescendant')).toBe(
      options[0]!.attributes('id'),
    )
  })

  it('moves the highlight with the arrows and picks with Enter', async () => {
    const { wrapper, value, query, open } = makeCombobox()
    await type(wrapper, 'петр')
    const input = wrapper.get('input')
    await input.trigger('keydown', { key: 'ArrowDown' })
    await input.trigger('keydown', { key: 'Enter' })
    await settle()
    expect(value.value).toBe('p3')
    expect(query.value).toBe('Петрук')
    expect(open.value).toBe(false)
  })

  it('re-highlights when filtering removes the highlighted option', async () => {
    const { wrapper } = makeCombobox()
    await type(wrapper, 'петр')
    await wrapper.get('input').trigger('keydown', { key: 'ArrowDown' })
    await type(wrapper, 'петре')
    const options = wrapper.findAll('[role="option"]')
    expect(options.map((o) => o.text())).toEqual(['Петренко'])
    expect(wrapper.get('input').attributes('aria-activedescendant')).toBe(
      options[0]!.attributes('id'),
    )
  })

  it('leaves Enter alone without autoHighlight, keeping the typed text', async () => {
    const { wrapper, value, query } = makeCombobox({ autoHighlight: false })
    await type(wrapper, 'петр')
    expect(wrapper.get('input').attributes('aria-activedescendant')).toBeUndefined()
    await wrapper.get('input').trigger('keydown', { key: 'Enter' })
    expect(value.value).toBeUndefined()
    expect(query.value).toBe('петр')
  })

  it('picks with the pointer', async () => {
    const { wrapper, value } = makeCombobox()
    await type(wrapper, 'і')
    await wrapper.findAll('[role="option"]')[0]!.trigger('pointerup')
    expect(value.value).toBe('p1')
  })

  it('skips disabled options', async () => {
    const { wrapper, value } = makeCombobox({
      people: [{ value: 'p1', label: 'Іваненко', disabled: true }, ...PEOPLE.slice(1)],
    })
    await type(wrapper, 'е')
    await wrapper.get('input').trigger('keydown', { key: 'Enter' })
    expect(value.value).toBe('p2')
  })

  it('shows the empty state when nothing matches', async () => {
    const { wrapper } = makeCombobox()
    await type(wrapper, 'zzz')
    expect(wrapper.text()).toContain('Nothing found')
    expect(wrapper.get('input').attributes('aria-activedescendant')).toBeUndefined()
  })

  it('closes on the first Escape and clears on the second', async () => {
    const { wrapper, open, query } = makeCombobox()
    await type(wrapper, 'петр')
    const input = wrapper.get('input')
    await input.trigger('keydown', { key: 'Escape' })
    expect(open.value).toBe(false)
    expect(query.value).toBe('петр')
    await input.trigger('keydown', { key: 'Escape' })
    expect(query.value).toBe('')
  })

  it('opens with ArrowDown on an empty input', async () => {
    const { wrapper, open } = makeCombobox()
    await wrapper.get('input').trigger('keydown', { key: 'ArrowDown' })
    await settle()
    expect(open.value).toBe(true)
    expect(wrapper.findAll('[role="option"]')).toHaveLength(3)
  })

  it('mirrors the value for form submission', async () => {
    const { wrapper } = makeCombobox({ name: 'person' })
    await type(wrapper, 'петрук')
    await wrapper.get('input').trigger('keydown', { key: 'Enter' })
    await settle()
    expect(wrapper.get('input[type="hidden"]').attributes('value')).toBe('p3')
  })
})
