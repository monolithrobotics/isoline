<script setup lang="ts">
/**
 * One tab, rendered as `<button role="tab">`, tied to the `<TabsContent>`
 * with the same `value` through `aria-controls`.
 *
 * Carries the list's roving tab stop: the active trigger is the one Tab
 * reaches, or the first enabled trigger while none is active.
 */
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { injectTabsContext } from './context'

const props = withDefaults(
  defineProps<{
    /** The value this trigger activates. Unique within the root. */
    value: string
    /** Rejects interaction, and drops out of arrow navigation. */
    disabled?: boolean
  }>(),
  { disabled: false },
)

const tabs = injectTabsContext()
const el = ref<HTMLButtonElement | null>(null)

const active = computed(() => tabs.value.value === props.value)

onMounted(() => el.value && tabs.register(el.value))
onBeforeUnmount(() => el.value && tabs.unregister(el.value))

const tabbable = computed(() => {
  if (props.disabled) return false
  if (tabs.value.value !== undefined) return active.value
  const enabled = tabs.triggers().filter((item) => !(item as HTMLButtonElement).disabled)
  return enabled[0] === el.value
})

function activate() {
  if (!props.disabled) tabs.select(props.value)
}

function onKeydown(event: KeyboardEvent) {
  // A button already turns Enter and Space into a click; handled here only so
  // manual activation does not depend on that, and so Space does not scroll.
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
    activate()
  }
}
</script>

<template>
  <button
    :id="tabs.triggerId(value)"
    ref="el"
    type="button"
    role="tab"
    :aria-selected="active"
    :aria-controls="tabs.contentId(value)"
    :disabled="disabled"
    :tabindex="tabbable ? 0 : -1"
    :data-state="active ? 'active' : 'inactive'"
    :data-disabled="disabled ? '' : undefined"
    :data-orientation="tabs.orientation.value"
    @click="activate"
    @keydown="onKeydown"
  >
    <slot :active="active" />
  </button>
</template>
