<script setup lang="ts">
/**
 * Renders the confirmations asked for with `requestConfirm()`, one at a time.
 * Mount it once, near the root of the app, and write the dialog it shows with
 * the ordinary `Dialog` parts and `ConfirmContent`, `ConfirmCancel` and
 * `ConfirmAccept`:
 *
 * ```vue
 * <ConfirmRoot v-slot="{ options }">
 *   <DialogPortal>
 *     <DialogOverlay :close-on-click="false" class="backdrop" />
 *     <ConfirmContent class="panel">
 *       <DialogTitle>{{ options.title }}</DialogTitle>
 *       <DialogDescription v-if="options.description">{{ options.description }}</DialogDescription>
 *       <ConfirmCancel>{{ options.cancelLabel ?? 'Cancel' }}</ConfirmCancel>
 *       <ConfirmAccept :data-destructive="options.destructive || undefined">
 *         {{ options.confirmLabel ?? 'Confirm' }}
 *       </ConfirmAccept>
 *     </ConfirmContent>
 *   </DialogPortal>
 * </ConfirmRoot>
 * ```
 *
 * Closing the dialog any other way — Escape, the overlay, a `DialogClose` —
 * counts as cancel.
 */
import { computed, onBeforeUnmount } from 'vue'
import DialogRoot from '../dialog/DialogRoot.vue'
import { provideConfirmContext } from './context'
import { currentRequest, registerHost } from './queue'

const unregister = registerHost()

const request = currentRequest
const options = computed(() => request.value?.options ?? {})

function answer(confirmed: boolean) {
  request.value?.resolve(confirmed)
}

provideConfirmContext({
  accept: () => answer(true),
  cancel: () => answer(false),
})

onBeforeUnmount(unregister)
</script>

<template>
  <!--
    Keyed by request so each confirmation is a fresh open: focus is taken and
    given back per question, and a queued second question does not inherit the
    first one's focus state.
  -->
  <DialogRoot
    :key="request?.id"
    :open="request !== undefined"
    @update:open="(open: boolean) => !open && answer(false)"
  >
    <slot v-if="request" :options="options" />
  </DialogRoot>
</template>
