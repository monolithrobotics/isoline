<script setup lang="ts">
/**
 * A button that opens a list of actions, following the ARIA menu-button
 * pattern: `<MenuTrigger>`, then `<MenuPortal>` around `<MenuContent>`
 * holding `<MenuItem>`s and `<MenuSeparator>`s.
 *
 * Unlike `Select`, focus moves into the menu: an item is a command, and may be
 * a link the browser has to be able to focus and follow. It comes back to the
 * trigger when the menu closes by Escape or a pick.
 *
 * Renders no element of its own.
 */
import { computed, nextTick, ref, useId, watch } from 'vue'
import { provideMenuContext } from './context'
import { createListbox } from '../shared/listbox'

const props = withDefaults(
  defineProps<{
    /** Whether the menu is showing. Use with `v-model:open`. */
    open?: boolean
  }>(),
  { open: false },
)

const emit = defineEmits<{
  'update:open': [open: boolean]
}>()

const id = useId()
const triggerId = `${id}-trigger`
const contentId = `${id}-content`
const open = computed(() => props.open)
const triggerEl = ref<HTMLElement | null>(null)

const listbox = createListbox()

// Real focus follows the highlight. The listbox helper only tracks which item
// is current; in a menu that item must also hold focus, so screen readers
// announce it and Enter reaches it.
watch(listbox.activeId, (active) => {
  if (!active) return
  listbox
    .items()
    .find((item) => item.id === active)
    ?.el.focus()
})

let pendingEnd: 'first' | 'last' = 'first'

function openAt(end: 'first' | 'last') {
  pendingEnd = end
  if (!props.open) emit('update:open', true)
}

function close({ returnFocus = false } = {}) {
  if (props.open) emit('update:open', false)
  if (returnFocus) triggerEl.value?.focus()
}

watch(
  open,
  async (isOpen) => {
    if (!isOpen) {
      listbox.activeId.value = undefined
      return
    }
    // Items mount with the content, so there is nothing to focus until the
    // next tick.
    await nextTick()
    listbox.moveHighlight(pendingEnd)
    pendingEnd = 'first'
  },
  { immediate: true, flush: 'post' },
)

provideMenuContext({
  open,
  triggerId,
  contentId,
  triggerEl,
  openAt,
  close,
  activeId: listbox.activeId,
  register: listbox.register,
  unregister: listbox.unregister,
  items: listbox.items,
  highlight: listbox.highlight,
  moveHighlight: listbox.moveHighlight,
  typeahead: listbox.typeahead,
})
</script>

<template>
  <slot :open="open" />
</template>
