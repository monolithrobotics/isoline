<script setup lang="ts">
/**
 * The panel for one tab, rendered as `role="tabpanel"` and labelled by its
 * trigger.
 *
 * Unmounted while inactive, so a panel that streams or polls stops when it is
 * not shown. Pass `forceMount` to keep it mounted and hidden instead — for a
 * form whose half-typed values must survive a tab switch — and style off
 * `data-state` if `hidden` is not the way you want it gone.
 */
import { computed } from 'vue'
import { injectTabsContext } from './context'

const props = withDefaults(
  defineProps<{
    /** The trigger value this panel belongs to. */
    value: string
    /** Keep the panel mounted while inactive, hidden with `hidden`. */
    forceMount?: boolean
  }>(),
  { forceMount: false },
)

const tabs = injectTabsContext()
const active = computed(() => tabs.value.value === props.value)
</script>

<template>
  <div
    v-if="active || forceMount"
    :id="tabs.contentId(value)"
    role="tabpanel"
    :aria-labelledby="tabs.triggerId(value)"
    :hidden="!active"
    tabindex="0"
    :data-state="active ? 'active' : 'inactive'"
    :data-orientation="tabs.orientation.value"
  >
    <slot :active="active" />
  </div>
</template>
