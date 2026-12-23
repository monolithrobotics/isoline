<script setup lang="ts">
/**
 * The text input, rendered as `<input role="combobox">`. Attributes you pass
 * (`placeholder`, `class`, `aria-label`) land on it.
 *
 * Typing opens the list. Down and Up open it or move the highlight, Enter
 * picks the highlighted option, Escape closes the list, and a second Escape
 * clears the text. Home, End, Left and Right stay with the text cursor.
 */
import { computed, type ComponentPublicInstance } from 'vue'
import { injectComboboxContext } from './context'

const combobox = injectComboboxContext()

function onInput(event: Event) {
  combobox.setQuery((event.target as HTMLInputElement).value)
  combobox.setOpen(true)
}

function onKeydown(event: KeyboardEvent) {
  if (combobox.disabled.value) return

  switch (event.key) {
    case 'ArrowDown':
      event.preventDefault()
      if (!combobox.open.value) return combobox.setOpen(true)
      return combobox.moveHighlight(1)
    case 'ArrowUp':
      event.preventDefault()
      if (!combobox.open.value) return combobox.setOpen(true)
      return combobox.moveHighlight(-1)
    case 'Enter': {
      if (!combobox.open.value) return
      const active = combobox.items().find((item) => item.id === combobox.activeId.value)
      // With nothing highlighted Enter is left alone, so a free-text field
      // still submits its form with whatever was typed.
      if (!active) return
      event.preventDefault()
      return combobox.select(active.value)
    }
    case 'Escape':
      if (combobox.open.value) {
        event.preventDefault()
        return combobox.setOpen(false)
      }
      if (combobox.query.value) {
        event.preventDefault()
        combobox.setQuery('')
      }
      return
    case 'Tab':
      return combobox.setOpen(false)
  }
}

function setInputRef(el: Element | ComponentPublicInstance | null) {
  combobox.inputEl.value = el as HTMLElement | null
}

const activeDescendant = computed(() =>
  combobox.open.value ? combobox.activeId.value : undefined,
)
</script>

<template>
  <input
    :id="combobox.inputId"
    :ref="setInputRef"
    type="text"
    role="combobox"
    autocomplete="off"
    aria-autocomplete="list"
    :aria-expanded="combobox.open.value"
    :aria-controls="combobox.open.value ? combobox.contentId : undefined"
    :aria-activedescendant="activeDescendant"
    :value="combobox.query.value"
    :disabled="combobox.disabled.value"
    :data-state="combobox.open.value ? 'open' : 'closed'"
    :data-disabled="combobox.disabled.value ? '' : undefined"
    @input="onInput"
    @keydown="onKeydown"
  />
</template>
