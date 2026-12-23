<script setup lang="ts">
/**
 * The popup list, shared by `Select` and `MultiSelect`.
 *
 * Positioned against the trigger in viewport coordinates and re-measured while
 * open, because the page under a `position: fixed` popup keeps moving: an
 * ancestor scrolls, the window resizes, an image loads and reflows the row the
 * trigger sits in.
 *
 * Carries no keyboard handling of its own — every key is handled on the
 * trigger, which is where focus stays.
 */
import { ref } from 'vue'
import { injectListboxPopupContext } from '../shared/popup'
import { useAnchoredPopup } from '../shared/anchoredPopup'

const props = withDefaults(
  defineProps<{
    /** Gap between the trigger and the list, in pixels. */
    sideOffset?: number
    /** Whether the list matches the trigger's width, as a native select does. */
    matchTriggerWidth?: boolean
  }>(),
  { sideOffset: 4, matchTriggerWidth: true },
)

const { open, multiselectable, contentId, triggerId, triggerEl, setOpen } =
  injectListboxPopupContext()

const el = ref<HTMLElement | null>(null)
const { side, style } = useAnchoredPopup({
  open,
  el,
  anchorEl: triggerEl,
  offset: () => props.sideOffset,
  beforeMeasure: (list, trigger) => {
    if (props.matchTriggerWidth) list.style.width = `${trigger.offsetWidth}px`
  },
  onPressOutside: () => setOpen(false),
})
</script>

<template>
  <!--
    `mousedown` is what moves focus, and options are not focusable: without
    this, picking with the mouse drops focus from the trigger to `<body>`.
  -->
  <div
    v-if="open"
    :id="contentId"
    ref="el"
    role="listbox"
    :aria-multiselectable="multiselectable || undefined"
    :aria-labelledby="triggerId"
    :data-state="open ? 'open' : 'closed'"
    :data-side="side"
    :style="style"
    @mousedown.prevent
  >
    <slot />
  </div>
</template>
