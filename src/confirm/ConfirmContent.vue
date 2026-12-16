<script setup lang="ts">
/**
 * The confirmation panel: a `DialogContent` announced as `alertdialog`, which
 * opens with focus on `ConfirmCancel` so a reflexive Enter does not confirm
 * something destructive.
 */
import DialogContent from '../dialog/DialogContent.vue'
</script>

<template>
  <DialogContent role="alertdialog">
    <slot />
  </DialogContent>
</template>
