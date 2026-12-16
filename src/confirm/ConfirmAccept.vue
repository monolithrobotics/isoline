<script setup lang="ts">
/** Answers `true`. */
import { injectConfirmContext } from './context'

const { accept } = injectConfirmContext()
</script>

<template>
  <button type="button" @click="accept">
    <slot />
  </button>
</template>
