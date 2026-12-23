<script setup lang="ts">
/**
 * The panel, anchored under the trigger and flipped above when there is no
 * room below.
 *
 * Focus moves in when it opens — to the element marked `data-autofocus`, else
 * the first control, else the panel — and back to the trigger when it closes,
 * unless a press elsewhere on the page closed it. Tab past the last control
 * closes it and carries on after the trigger, as if the panel sat there in the
 * page rather than at the end of `<body>`.
 *
 * Named by its trigger. Pass `aria-label` or `aria-labelledby` when the
 * trigger's text does not describe the panel.
 */
import { nextTick, onMounted, ref, watch } from 'vue'
import { injectPopoverContext } from './context'
import { useAnchoredPopup } from '../shared/anchoredPopup'
import { getFocusable } from '../shared/focus'

const props = withDefaults(
  defineProps<{
    /** Gap between the trigger and the panel, in pixels. */
    sideOffset?: number
  }>(),
  { sideOffset: 4 },
)

const { open, triggerId, contentId, triggerEl, close } = injectPopoverContext()

const el = ref<HTMLElement | null>(null)
let closedByPress = false

const { side, style } = useAnchoredPopup({
  open,
  el,
  anchorEl: triggerEl,
  offset: () => props.sideOffset,
  onPressOutside: () => {
    closedByPress = true
    close()
  },
})

async function takeFocus() {
  closedByPress = false
  // A tick for the measured position to reach the element, so focusing it
  // cannot scroll the page to where it was before.
  await nextTick()
  if (!el.value) return
  const target =
    el.value.querySelector<HTMLElement>('[data-autofocus]') ??
    getFocusable(el.value)[0] ??
    el.value
  target.focus({ preventScroll: true })
}

watch(open, (isOpen) => isOpen && takeFocus(), { flush: 'post' })
onMounted(() => open.value && takeFocus())

// Before the panel is taken out of the page: afterwards focus is already on
// `<body>`, and there is no telling whether it had been in here.
watch(
  open,
  (isOpen) => {
    if (isOpen || closedByPress) return
    if (el.value?.contains(document.activeElement)) triggerEl.value?.focus()
  },
  { flush: 'pre' },
)

function onKeydown(event: KeyboardEvent) {
  if (event.defaultPrevented || !el.value) return

  if (event.key === 'Escape') {
    event.preventDefault()
    return close()
  }
  if (event.key !== 'Tab') return

  const focusable = getFocusable(el.value)
  const active = document.activeElement
  const atStart = active === el.value || active === focusable[0]
  const atEnd = focusable.length === 0 || active === focusable[focusable.length - 1]

  if (event.shiftKey && atStart) {
    event.preventDefault()
    triggerEl.value?.focus()
    close()
  } else if (!event.shiftKey && atEnd) {
    // Not prevented: with focus back on the trigger, the browser's own Tab
    // goes on to whatever follows it.
    triggerEl.value?.focus()
    close()
  }
}
</script>

<template>
  <div
    v-if="open"
    :id="contentId"
    ref="el"
    role="dialog"
    tabindex="-1"
    :aria-labelledby="$attrs['aria-label'] ? undefined : triggerId"
    data-state="open"
    :data-side="side"
    :style="style"
    @keydown="onKeydown"
  >
    <slot :close="close" />
  </div>
</template>
