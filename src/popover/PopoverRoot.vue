<script setup lang="ts">
/**
 * A panel anchored to a button, holding anything: filters, a short form, a
 * list of notifications. `<PopoverTrigger>`, then `<PopoverPortal>` around
 * `<PopoverContent>`.
 *
 * Not modal: the page behind stays usable, and a press on it closes the panel.
 * For something that must be answered use `Dialog`; for a list of commands,
 * `Menu`; for a hint with no controls in it, `Tooltip`.
 *
 * Renders no element of its own.
 */
import { computed, ref, useId } from 'vue'
import { providePopoverContext } from './context'

const props = withDefaults(
  defineProps<{
    /** Whether the panel is showing. Use with `v-model:open`. */
    open?: boolean
  }>(),
  { open: false },
)

const emit = defineEmits<{
  'update:open': [open: boolean]
}>()

const id = useId()

providePopoverContext({
  open: computed(() => props.open),
  triggerId: `${id}-trigger`,
  contentId: `${id}-content`,
  triggerEl: ref<HTMLElement | null>(null),
  show: () => !props.open && emit('update:open', true),
  close: () => props.open && emit('update:open', false),
})
</script>

<template>
  <slot :open="open" />
</template>
