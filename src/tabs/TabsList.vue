<script setup lang="ts">
/**
 * The strip of triggers, rendered as `role="tablist"`.
 *
 * Owns the keyboard: the arrows along the orientation move focus between
 * triggers, Home and End jump to the ends. The other arrow pair is left alone,
 * so a vertical list does not swallow Left and Right that the page may want.
 */
import { injectTabsContext } from './context'

defineProps<{
  /** Names the set for assistive tech when there is no visible heading. */
  ariaLabel?: string
}>()

const tabs = injectTabsContext()

function enabledTriggers() {
  return tabs.triggers().filter((el) => !(el as HTMLButtonElement).disabled)
}

function focusAt(index: number) {
  const enabled = enabledTriggers()
  const target = enabled[index] as HTMLButtonElement | undefined
  if (!target) return
  target.focus()
  // Automatic activation: arriving is choosing. Click rather than reading the
  // trigger's value, so the trigger's own handler stays the one place that
  // knows what it selects.
  if (tabs.activationMode.value === 'automatic') target.click()
}

function onKeydown(event: KeyboardEvent) {
  const enabled = enabledTriggers()
  const index = enabled.indexOf(document.activeElement as HTMLElement)
  if (index === -1) return

  const horizontal = tabs.orientation.value === 'horizontal'
  const nextKey = horizontal ? 'ArrowRight' : 'ArrowDown'
  const prevKey = horizontal ? 'ArrowLeft' : 'ArrowUp'

  let target: number
  switch (event.key) {
    case nextKey:
      target = index + 1
      break
    case prevKey:
      target = index - 1
      break
    case 'Home':
      target = 0
      break
    case 'End':
      target = enabled.length - 1
      break
    default:
      return
  }

  event.preventDefault()
  if (target < 0 || target >= enabled.length) {
    if (!tabs.loop.value) return
    target = (target + enabled.length) % enabled.length
  }
  focusAt(target)
}
</script>

<template>
  <div
    role="tablist"
    :aria-label="ariaLabel"
    :aria-orientation="tabs.orientation.value"
    :data-orientation="tabs.orientation.value"
    @keydown="onKeydown"
  >
    <slot />
  </div>
</template>
