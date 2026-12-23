<script setup lang="ts">
/**
 * The tooltip itself.
 *
 * `role="tooltip"`, anchored to the trigger and re-measured while open,
 * because the page under a fixed element keeps moving. Escape closes it, which
 * WCAG requires of anything that appears on hover.
 */
import { onBeforeUnmount, ref, watch } from 'vue'
import { injectTooltipContext } from './context'
import { useAnchoredPopup } from '../shared/anchoredPopup'

const props = withDefaults(
  defineProps<{
    /** Gap between the trigger and the tooltip, in pixels. */
    sideOffset?: number
  }>(),
  { sideOffset: 6 },
)

const { open, contentId, triggerEl, close } = injectTooltipContext()

const el = ref<HTMLElement | null>(null)
const { side, style } = useAnchoredPopup({
  open,
  el,
  anchorEl: triggerEl,
  offset: () => props.sideOffset,
})

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') close()
}

function teardown() {
  document.removeEventListener('keydown', onKeydown)
}

watch(
  open,
  (isOpen, _was, onCleanup) => {
    if (!isOpen) return
    document.addEventListener('keydown', onKeydown)
    onCleanup(teardown)
  },
  { immediate: true },
)

onBeforeUnmount(teardown)
</script>

<template>
  <div
    v-if="open"
    :id="contentId"
    ref="el"
    role="tooltip"
    data-state="open"
    :data-side="side"
    :style="style"
  >
    <slot />
  </div>
</template>
