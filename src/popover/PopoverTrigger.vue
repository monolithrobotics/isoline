<script setup lang="ts">
/** The button the panel is anchored to. Opens it, and closes it again. */
import type { ComponentPublicInstance } from 'vue'
import { injectPopoverContext } from './context'

withDefaults(
  defineProps<{
    /** Rejects interaction. */
    disabled?: boolean
  }>(),
  { disabled: false },
)

const { open, triggerId, contentId, triggerEl, show, close } = injectPopoverContext()

function onKeydown(event: KeyboardEvent) {
  // Focus is usually in the panel, but it can be put back here while open.
  if (event.key !== 'Escape' || !open.value) return
  event.preventDefault()
  close()
}

function setTriggerRef(el: Element | ComponentPublicInstance | null) {
  triggerEl.value = el as HTMLElement | null
}
</script>

<template>
  <button
    :id="triggerId"
    :ref="setTriggerRef"
    type="button"
    aria-haspopup="dialog"
    :aria-expanded="open"
    :aria-controls="open ? contentId : undefined"
    :disabled="disabled"
    :data-state="open ? 'open' : 'closed'"
    :data-disabled="disabled ? '' : undefined"
    @click="open ? close() : show()"
    @keydown="onKeydown"
  >
    <slot :open="open" />
  </button>
</template>
