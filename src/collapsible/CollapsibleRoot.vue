<script setup lang="ts">
/**
 * One section that opens and closes: a `<CollapsibleTrigger>` and the
 * `<CollapsibleContent>` it shows, following the ARIA disclosure pattern.
 *
 * What it adds over `<details>` is control: the open state is yours, so it can
 * be remembered, opened from elsewhere, or refused.
 */
import { computed, useId } from 'vue'
import { provideCollapsibleContext } from './context'

const props = withDefaults(
  defineProps<{
    /** Whether the content is showing. Use with `v-model:open`. */
    open?: boolean
    /** Rejects interaction, leaving the section as it is. */
    disabled?: boolean
  }>(),
  { open: false, disabled: false },
)

const emit = defineEmits<{
  'update:open': [open: boolean]
}>()

function toggle() {
  if (!props.disabled) emit('update:open', !props.open)
}

provideCollapsibleContext({
  open: computed(() => props.open),
  disabled: computed(() => props.disabled),
  contentId: `${useId()}-content`,
  toggle,
})
</script>

<template>
  <div :data-state="open ? 'open' : 'closed'" :data-disabled="disabled ? '' : undefined">
    <slot :open="open" />
  </div>
</template>
