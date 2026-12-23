<script setup lang="ts">
/** Answers `false`. Takes focus when the confirmation opens. */
import { injectConfirmContext } from './context'

const { cancel } = injectConfirmContext()
</script>

<template>
  <button type="button" data-autofocus @click="cancel">
    <slot />
  </button>
</template>
