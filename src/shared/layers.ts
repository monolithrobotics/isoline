/**
 * Everything floating above the page, oldest first.
 *
 * Popups are portalled to `<body>`, so a list opened from inside a popover is
 * not inside it in the DOM. Without a shared record of what opened after what,
 * a press on that list reads as a press outside the popover and closes it
 * under the user's pointer.
 */
interface Layer {
  el: HTMLElement
  modal: boolean
}

const layers: Layer[] = []

/** Record an open layer. Returns the function that takes it off again. */
export function pushLayer(el: HTMLElement, { modal = false } = {}) {
  const layer = { el, modal }
  layers.push(layer)
  return () => {
    const index = layers.indexOf(layer)
    if (index !== -1) layers.splice(index, 1)
  }
}

/**
 * Whether a press on `target` belongs to something opened after `el`: inside a
 * later layer, or anywhere at all while a later one is modal — a press on a
 * dialog's backdrop answers the dialog, not the popover that opened it.
 */
export function isPressAbove(el: HTMLElement, target: Node | null): boolean {
  const index = layers.findIndex((layer) => layer.el === el)
  if (index === -1) return false
  return layers.slice(index + 1).some((layer) => layer.modal || layer.el.contains(target))
}
