<script setup lang="ts">
/**
 * One action, rendered as `role="menuitem"`. Emits `select` on click, Enter
 * or Space, then closes the menu and returns focus to the trigger.
 *
 * Set `closeOnSelect` to false for an item that changes something the open
 * menu shows, so the user can see the result without reopening it.
 */
import { computed, onBeforeUnmount, onMounted, ref, useId } from 'vue'
import { injectMenuContext } from './context'

const props = withDefaults(
  defineProps<{
    /** Rejects interaction, and is skipped by the arrows and typeahead. */
    disabled?: boolean
    /** What typeahead matches against. Defaults to the rendered text. */
    textValue?: string
    /** Whether picking the item closes the menu. */
    closeOnSelect?: boolean
  }>(),
  { disabled: false, textValue: undefined, closeOnSelect: true },
)

const emit = defineEmits<{
  select: [event: Event]
}>()

const menu = injectMenuContext()
const id = useId()
const el = ref<HTMLElement | null>(null)
const highlighted = computed(() => menu.activeId.value === id)

onMounted(() => {
  if (!el.value) return
  menu.register({
    id,
    value: id,
    textValue: props.textValue ?? el.value.textContent?.trim() ?? '',
    disabled: props.disabled,
    el: el.value,
  })
})

onBeforeUnmount(() => {
  menu.unregister(id)
  if (highlighted.value) menu.highlight(undefined)
})

function pick(event: Event) {
  if (props.disabled) return
  emit('select', event)
  if (props.closeOnSelect) menu.close({ returnFocus: true })
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
    pick(event)
  }
}

function onPointermove() {
  // Hover moves focus too, so the mouse and the keyboard agree on which item
  // Enter would pick.
  if (props.disabled || highlighted.value) return
  menu.highlight(id)
}
</script>

<template>
  <div
    :id="id"
    ref="el"
    role="menuitem"
    tabindex="-1"
    :aria-disabled="disabled || undefined"
    :data-highlighted="highlighted ? '' : undefined"
    :data-disabled="disabled ? '' : undefined"
    @click="pick"
    @keydown="onKeydown"
    @pointermove="onPointermove"
  >
    <slot :highlighted="highlighted" />
  </div>
</template>
