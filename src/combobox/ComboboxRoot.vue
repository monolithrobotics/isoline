<script setup lang="ts">
/**
 * A text input with a list of suggestions under it, following the ARIA
 * combobox pattern: `<ComboboxInput>`, then `<ComboboxPortal>` around
 * `<ComboboxContent>` holding `<ComboboxItem>`s and an optional
 * `<ComboboxEmpty>`.
 *
 * The library does not filter. You render the items that match `query` —
 * filtered in place, ranked, or fetched from a server — so the same parts
 * serve a searchable select, a free-text field with suggestions and a command
 * palette. Focus stays in the input throughout; the highlighted option is
 * announced through `aria-activedescendant`.
 *
 * Picking an option sets `modelValue` to its value and `query` to its text.
 * A free-text field can ignore `modelValue` and bind only `query`.
 *
 * Renders no element of its own.
 */
import { computed, nextTick, ref, useId, watch } from 'vue'
import { provideComboboxContext } from './context'
import { createListbox } from '../shared/listbox'
import { provideListboxPopupContext } from '../shared/popup'
import { VISUALLY_HIDDEN } from '../shared/visuallyHidden'

defineOptions({ inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** The selected value. Use with `v-model`. */
    modelValue?: string
    /** The input's text. Use with `v-model:query`. */
    query?: string
    /** Whether the list is showing. Use with `v-model:open`. */
    open?: boolean
    disabled?: boolean
    /**
     * Highlight the first option whenever the list changes, so Enter picks the
     * best match without an arrow press — what a command palette wants. Turn
     * off for a free-text field, where Enter should keep what was typed.
     */
    autoHighlight?: boolean
    /** Name for the mirrored hidden input. Omit outside a form. */
    name?: string
  }>(),
  {
    modelValue: undefined,
    query: '',
    open: false,
    disabled: false,
    autoHighlight: true,
    name: undefined,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
  'update:query': [query: string]
  'update:open': [open: boolean]
}>()

const id = useId()
const inputId = `${id}-input`
const contentId = `${id}-content`
const inputEl = ref<HTMLElement | null>(null)

const value = computed(() => props.modelValue)
const query = computed(() => props.query)
const open = computed(() => props.open)
const disabled = computed(() => props.disabled)

const { activeId, register, unregister, items, highlight, moveHighlight } =
  createListbox()

function setOpen(next: boolean) {
  if (props.disabled || next === props.open) return
  emit('update:open', next)
}

function setQuery(next: string) {
  if (next !== props.query) emit('update:query', next)
}

function select(next: string) {
  if (props.disabled) return
  const item = items().find((candidate) => candidate.value === next)
  if (next !== props.modelValue) emit('update:modelValue', next)
  if (item) setQuery(item.textValue)
  setOpen(false)
}

watch(open, (isOpen) => {
  if (!isOpen) activeId.value = undefined
})

// Re-highlight when the options change under the highlight: typing filters
// the list, and a highlight left on an option that is gone points
// `aria-activedescendant` at nothing.
const itemIds = computed(() =>
  items()
    .filter((item) => !item.disabled)
    .map((item) => item.id)
    .join(' '),
)

watch(
  [open, itemIds],
  async ([isOpen]) => {
    if (!isOpen) return
    await nextTick()
    const enabled = items().filter((item) => !item.disabled)
    if (enabled.some((item) => item.id === activeId.value)) return
    if (props.autoHighlight) moveHighlight('first')
    else activeId.value = undefined
  },
  { flush: 'post' },
)

provideListboxPopupContext({
  open,
  multiselectable: false,
  triggerId: inputId,
  contentId,
  triggerEl: inputEl,
  setOpen,
})

provideComboboxContext({
  value,
  query,
  open,
  disabled,
  inputId,
  contentId,
  inputEl,
  setQuery,
  setOpen,
  select,
  activeId,
  register,
  unregister,
  items,
  highlight,
  moveHighlight,
})
</script>

<template>
  <slot :value="value" :query="query" :open="open" />
  <input
    v-if="name"
    type="hidden"
    :name="name"
    :value="value ?? ''"
    :disabled="disabled"
    :style="VISUALLY_HIDDEN"
  />
</template>
