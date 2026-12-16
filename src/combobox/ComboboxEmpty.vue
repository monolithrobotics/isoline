<script setup lang="ts">
/**
 * Shown inside `<ComboboxContent>` while it has no options — "Nothing found".
 * Rendered as `role="presentation"` text; the live count is the screen
 * reader's job, and announcing every keystroke would be noise.
 */
import { computed } from 'vue'
import { injectComboboxContext } from './context'

const combobox = injectComboboxContext()
const empty = computed(() => combobox.items().length === 0)
</script>

<template>
  <div v-if="empty" role="presentation">
    <slot />
  </div>
</template>
