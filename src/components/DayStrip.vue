<script setup lang="ts">
import { computed } from 'vue'
import { addDays, formatDate, type IsoDate } from '../lib/dates'
import { dayKind } from '../lib/dayKind'
import type { Vacation } from '../lib/vacation'

const props = defineProps<{ vacation: Vacation; holidays: ReadonlySet<IsoDate> }>()

const month = new Intl.DateTimeFormat('es-CO', { month: 'short', timeZone: 'UTC' })
const weekday = new Intl.DateTimeFormat('es-CO', { weekday: 'narrow', timeZone: 'UTC' })

const days = computed(() => {
  const list = []
  for (let day = props.vacation.freeFrom; day <= props.vacation.freeTo; day = addDays(day, 1)) {
    const date = new Date(`${day}T00:00:00Z`)
    const number = Number(day.slice(8))
    list.push({
      day,
      number,
      weekday: weekday.format(date),
      month: number === 1 || day === props.vacation.freeFrom ? month.format(date) : '',
      kind: dayKind(day, props.vacation, props.holidays),
      label: formatDate(day),
    })
  }
  return list
})
</script>

<template>
  <ol class="strip" aria-label="Días de descanso seguidos">
    <li v-for="d in days" :key="d.day" :class="d.kind" :title="d.label">
      <small>{{ d.month }}</small>
      <span>{{ d.weekday }}</span>
      <b>{{ d.number }}</b>
    </li>
  </ol>
</template>
