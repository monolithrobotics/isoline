<script setup lang="ts">
/**
 * What the section shows. Its element is always there, hidden while closed, so
 * the trigger's `aria-controls` never points at nothing.
 *
 * The slot is unmounted while closed, so a chart or a poll inside stops when
 * nobody sees it. Pass `forceMount` to keep it: a half-filled form survives
 * being folded away.
 */
import { injectCollapsibleContext } from './context'

withDefaults(
  defineProps<{
    /** Keep the slot mounted while closed. */
    forceMount?: boolean
  }>(),
  { forceMount: false },
)

const { open, contentId } = injectCollapsibleContext()
</script>

<template>
  <div :id="contentId" :hidden="!open" :data-state="open ? 'open' : 'closed'">
    <slot v-if="open || forceMount" :open="open" />
  </div>
</template>
