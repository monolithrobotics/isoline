<script setup lang="ts">
/**
 * One suggestion, rendered as `role="option"`. Highlights on hover, picks on
 * `pointerup`.
 */
import { computed, onBeforeUnmount, onMounted, ref, useId } from 'vue'
import { injectComboboxContext } from './context'

const props = withDefaults(
  defineProps<{
    /** The value this option selects. Unique within the list. */
    value: string
    disabled?: boolean
    /**
     * The text the input shows once this option is picked. Defaults to the
     * rendered text, which is wrong as soon as the option renders a badge or a
     * second line.
     */
    textValue?: string
  }>(),
  { disabled: false, textValue: undefined },
)

const combobox = injectComboboxContext()
const id = useId()
const el = ref<HTMLElement | null>(null)

const selected = computed(() => combobox.value.value === props.value)
const highlighted = computed(() => combobox.activeId.value === id)

onMounted(() => {
  if (!el.value) return
  combobox.register({
    id,
    value: props.value,
    textValue: props.textValue ?? el.value.textContent?.trim() ?? '',
    disabled: props.disabled,
    el: el.value,
  })
})

onBeforeUnmount(() => {
  combobox.unregister(id)
  if (highlighted.value) combobox.highlight(undefined)
})

function onPointerdown(event: PointerEvent) {
  // Keeps focus in the input. Without this the press would blur it before the
  // pick lands, and a field that validates on blur would see the old text.
  event.preventDefault()
}

function onPointerup() {
  if (!props.disabled) combobox.select(props.value)
}

function onPointermove() {
  if (props.disabled || highlighted.value) return
  combobox.highlight(id)
}
</script>

<template>
  <div
    :id="id"
    ref="el"
    role="option"
    :aria-selected="selected"
    :aria-disabled="disabled || undefined"
    :data-state="selected ? 'checked' : 'unchecked'"
    :data-highlighted="highlighted ? '' : undefined"
    :data-disabled="disabled ? '' : undefined"
    @pointerdown="onPointerdown"
    @pointerup="onPointerup"
    @pointermove="onPointermove"
  >
    <slot :selected="selected" :highlighted="highlighted" />
  </div>
</template>
