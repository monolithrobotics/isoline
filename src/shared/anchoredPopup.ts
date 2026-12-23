import { onBeforeUnmount, onMounted, ref, watch, type Ref } from 'vue'
import { anchorBelow } from './anchor'
import { isPressAbove, pushLayer } from './layers'

interface AnchoredPopupOptions {
  open: Ref<boolean>
  el: Ref<HTMLElement | null>
  anchorEl: Ref<HTMLElement | null>
  /** Gap between the anchor and the popup, in pixels. */
  offset: () => number
  /** Runs before measuring, for a popup whose size depends on its anchor. */
  beforeMeasure?: (el: HTMLElement, anchor: HTMLElement) => void
  /** A press outside the popup, its anchor and anything opened from it. */
  onPressOutside?: () => void
}

/**
 * Keeps a floating element against its anchor while open, and reports presses
 * outside it. Shared by every popup, so they cannot drift apart.
 *
 * Re-measured while open because the page under a `position: fixed` element
 * keeps moving: an ancestor scrolls, the window resizes, the popup's own
 * content loads or gets filtered.
 */
export function useAnchoredPopup(options: AnchoredPopupOptions) {
  const { open, el, anchorEl } = options

  const side = ref<'top' | 'bottom'>('bottom')
  // Fixed from the first render, before anything is measured. A static `<div>`
  // is as wide as the page, and clamping that width to the viewport puts the
  // popup at the left edge wherever its anchor is.
  const style = ref<Record<string, string>>({
    position: 'fixed',
    top: '0px',
    left: '0px',
  })

  function reposition() {
    if (!el.value || !anchorEl.value) return
    options.beforeMeasure?.(el.value, anchorEl.value)
    const placed = anchorBelow(anchorEl.value, el.value, { offset: options.offset() })
    side.value = placed.side
    style.value = { position: 'fixed', top: `${placed.top}px`, left: `${placed.left}px` }
  }

  function onPointerdown(event: PointerEvent) {
    const target = event.target as Node | null
    if (!el.value || el.value.contains(target)) return
    // The trigger closes on its own click; closing here too would toggle twice
    // and leave the popup open.
    if (anchorEl.value?.contains(target)) return
    if (isPressAbove(el.value, target)) return
    options.onPressOutside?.()
  }

  let stop: (() => void) | null = null

  function start() {
    if (stop || !el.value) return
    reposition()

    const removeLayer = options.onPressOutside ? pushLayer(el.value) : null
    // `capture`, so the layers are read before the press closes any of them.
    if (options.onPressOutside)
      document.addEventListener('pointerdown', onPointerdown, true)
    // `capture` for scroll: it happens on whichever ancestor overflows, and
    // those events do not bubble to the document.
    window.addEventListener('scroll', reposition, true)
    window.addEventListener('resize', reposition)

    // Guarded because jsdom has none, and a consumer's tests should not fail
    // on it.
    const observer =
      typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(reposition)
    observer?.observe(el.value)
    if (anchorEl.value) observer?.observe(anchorEl.value)

    stop = () => {
      removeLayer?.()
      document.removeEventListener('pointerdown', onPointerdown, true)
      window.removeEventListener('scroll', reposition, true)
      window.removeEventListener('resize', reposition)
      observer?.disconnect()
      stop = null
    }
  }

  watch(open, (isOpen) => (isOpen ? start() : stop?.()), { flush: 'post' })
  // Not an `immediate` watcher: that first run is during setup, before a popup
  // mounted already open has an element to place.
  onMounted(() => open.value && start())
  onBeforeUnmount(() => stop?.())

  return { side, style }
}
