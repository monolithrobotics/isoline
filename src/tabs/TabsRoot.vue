<script setup lang="ts">
/**
 * A set of panels where one is shown at a time, wrapping a `<TabsList>` of
 * `<TabsTrigger>`s and one `<TabsContent>` per tab.
 *
 * The list is a single tab stop: Tab lands on the active trigger and the
 * arrow keys move between triggers, so a long strip of tabs does not cost a
 * keyboard user one press each to get past it. With `activationMode` left at
 * `automatic` the arrows also switch the panel, which is right when panels are
 * cheap to show; set `manual` when switching loads something, so arrowing past
 * a tab does not fetch it.
 *
 * Renders a plain `<div>` carrying `data-orientation`, and no styles.
 */
import { computed, shallowRef, useId } from 'vue'
import { provideTabsContext } from './context'

const props = withDefaults(
  defineProps<{
    /** The active tab's value. Use with `v-model`. */
    modelValue?: string
    /** Which arrow pair navigates, and what is announced to assistive tech. */
    orientation?: 'horizontal' | 'vertical'
    /** Whether focusing a trigger with the arrows also activates it. */
    activationMode?: 'automatic' | 'manual'
    /** Whether arrow navigation wraps past the ends. */
    loop?: boolean
  }>(),
  {
    modelValue: undefined,
    orientation: 'horizontal',
    activationMode: 'automatic',
    loop: true,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const id = useId()

// A value can be any string, and an id cannot hold a space. Collapsing the
// rest to `_` could in principle collide; two tabs whose values differ only in
// punctuation are not a case worth an encoding scheme.
const safe = (value: string) => value.replace(/[^\w-]/g, '_')
const triggerId = (value: string) => `${id}-trigger-${safe(value)}`
const contentId = (value: string) => `${id}-content-${safe(value)}`

// Tracked by element, as in RadioGroup: the order that matters for the arrows
// is the order on screen, which a `v-for` index does not always give.
const registered = shallowRef<HTMLElement[]>([])

function register(el: HTMLElement) {
  registered.value = [...registered.value, el]
}

function unregister(el: HTMLElement) {
  registered.value = registered.value.filter((item) => item !== el)
}

function triggers() {
  return [...registered.value].sort((a, b) =>
    a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
  )
}

function select(next: string) {
  if (next !== props.modelValue) emit('update:modelValue', next)
}

provideTabsContext({
  value: computed(() => props.modelValue),
  orientation: computed(() => props.orientation),
  activationMode: computed(() => props.activationMode),
  loop: computed(() => props.loop),
  select,
  triggerId,
  contentId,
  register,
  unregister,
  triggers,
})
</script>

<template>
  <div :data-orientation="orientation">
    <slot :value="modelValue" />
  </div>
</template>
