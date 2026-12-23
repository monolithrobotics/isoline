<script setup lang="ts">
/** A button inside the panel that closes it. */
import { injectPopoverContext } from './context'

const { close } = injectPopoverContext()
</script>

<template>
  <button type="button" @click="close">
    <slot />
  </button>
</template>
