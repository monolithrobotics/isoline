<script setup lang="ts">
/**
 * The button that opens and closes the section. Where the section has a
 * heading, put this inside it — `<h3><CollapsibleTrigger>…` — so the heading
 * stays in the page's outline.
 */
import { injectCollapsibleContext } from './context'

const { open, disabled, contentId, toggle } = injectCollapsibleContext()
</script>

<template>
  <button
    type="button"
    :aria-expanded="open"
    :aria-controls="contentId"
    :disabled="disabled"
    :data-state="open ? 'open' : 'closed'"
    :data-disabled="disabled ? '' : undefined"
    @click="toggle"
  >
    <slot :open="open" />
  </button>
</template>
