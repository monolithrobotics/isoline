<script setup lang="ts">
/**
 * The button that opens the menu. Click, Enter, Space and ArrowDown open it
 * on the first item; ArrowUp opens it on the last.
 *
 * Give it an `aria-label` when its content is only an icon, such as "⋯".
 */
import type { ComponentPublicInstance } from 'vue'
import { injectMenuContext } from './context'

withDefaults(
  defineProps<{
    /** Rejects interaction. */
    disabled?: boolean
  }>(),
  { disabled: false },
)

const menu = injectMenuContext()

function onKeydown(event: KeyboardEvent) {
  switch (event.key) {
    case 'Enter':
    case ' ':
    case 'ArrowDown':
      event.preventDefault()
      return menu.openAt('first')
    case 'ArrowUp':
      event.preventDefault()
      return menu.openAt('last')
  }
}

function onClick() {
  if (menu.open.value) menu.close()
  else menu.openAt('first')
}

function setTriggerRef(el: Element | ComponentPublicInstance | null) {
  menu.triggerEl.value = el as HTMLElement | null
}
</script>

<template>
  <button
    :id="menu.triggerId"
    :ref="setTriggerRef"
    type="button"
    aria-haspopup="menu"
    :aria-expanded="menu.open.value"
    :aria-controls="menu.open.value ? menu.contentId : undefined"
    :disabled="disabled"
    :data-state="menu.open.value ? 'open' : 'closed'"
    :data-disabled="disabled ? '' : undefined"
    @click="onClick"
    @keydown="onKeydown"
  >
    <slot :open="menu.open.value" />
  </button>
</template>
