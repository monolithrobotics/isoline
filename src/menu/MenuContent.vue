<script setup lang="ts">
/**
 * The popup, rendered as `role="menu"` and anchored under the trigger, flipped
 * above when there is no room below.
 *
 * Keys while open: Up and Down move between items, Home and End jump to the
 * ends, a letter jumps to the next item starting with it, Enter and Space pick,
 * Escape closes and returns focus to the trigger. Tab closes too, and focus
 * moves on from the trigger as if the menu had never opened.
 */
import { ref } from 'vue'
import { injectMenuContext } from './context'
import { useAnchoredPopup } from '../shared/anchoredPopup'

const props = withDefaults(
  defineProps<{
    /** Gap between the trigger and the menu, in pixels. */
    sideOffset?: number
  }>(),
  { sideOffset: 4 },
)

const menu = injectMenuContext()

const el = ref<HTMLElement | null>(null)
const { side, style } = useAnchoredPopup({
  open: menu.open,
  el,
  anchorEl: menu.triggerEl,
  offset: () => props.sideOffset,
  onPressOutside: () => menu.close(),
})

function onKeydown(event: KeyboardEvent) {
  switch (event.key) {
    case 'ArrowDown':
      event.preventDefault()
      return menu.moveHighlight(1)
    case 'ArrowUp':
      event.preventDefault()
      return menu.moveHighlight(-1)
    case 'Home':
      event.preventDefault()
      return menu.moveHighlight('first')
    case 'End':
      event.preventDefault()
      return menu.moveHighlight('last')
    case 'Escape':
      event.preventDefault()
      return menu.close({ returnFocus: true })
    case 'Tab':
      // Not prevented. The menu is portalled to the end of <body>, so letting
      // Tab run from inside it would land past everything on the page; moving
      // focus to the trigger first makes the browser carry on from there.
      return menu.close({ returnFocus: true })
  }

  if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
    // Space is a pick, handled by the item; everything else printable searches.
    if (event.key === ' ') return
    event.preventDefault()
    menu.typeahead(event.key)
  }
}
</script>

<template>
  <div
    v-if="menu.open.value"
    :id="menu.contentId"
    ref="el"
    role="menu"
    aria-orientation="vertical"
    :aria-labelledby="menu.triggerId"
    :data-state="menu.open.value ? 'open' : 'closed'"
    :data-side="side"
    :style="style"
    @keydown="onKeydown"
  >
    <slot />
  </div>
</template>
