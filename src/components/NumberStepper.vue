<script setup lang="ts">
import { ref } from 'vue'

const props = defineProps<{
  min: number
  max: number
  label: string
  lessLabel: string
  moreLabel: string
  readonly?: boolean
}>()
const value = defineModel<number>({ required: true })

/** Mientras no se use, los botones hacen una pista de movimiento. */
const touched = ref(false)

function step(delta: number) {
  value.value = Math.min(props.max, Math.max(props.min, Math.round(Number(value.value) || 0) + delta))
}
</script>

<template>
  <span class="stepper" :class="{ hint: !touched }" @pointerdown="touched = true" @keydown="touched = true">
    <button type="button" :aria-label="lessLabel" :disabled="!(value > min)" @click="step(-1)">−</button>
    <input
      v-model.number="value"
      type="number"
      inputmode="numeric"
      :min="min"
      :max="max"
      :readonly="readonly"
      :aria-label="label"
      :style="{ width: `${String(max).length * 0.45 + 0.9}em` }"
    />
    <button type="button" :aria-label="moreLabel" :disabled="value >= max" @click="step(1)">+</button>
  </span>
</template>
