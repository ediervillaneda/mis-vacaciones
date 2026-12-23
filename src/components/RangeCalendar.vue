<script setup lang="ts">
import { computed } from 'vue'
import { addDays, weekDay, type IsoDate } from '../lib/dates'
import { dayKind } from '../lib/dayKind'
import type { Vacation } from '../lib/vacation'

const props = defineProps<{ vacation: Vacation; holidays: ReadonlySet<IsoDate> }>()

const monthName = new Intl.DateTimeFormat('es-CO', { month: 'long', year: 'numeric', timeZone: 'UTC' })

const months = computed(() => {
  const result: { title: string; offset: number; days: IsoDate[] }[] = []
  let first = `${props.vacation.freeFrom.slice(0, 7)}-01`
  while (first <= props.vacation.freeTo) {
    const days: IsoDate[] = []
    let day = first
    for (; day.slice(0, 7) === first.slice(0, 7); day = addDays(day, 1)) days.push(day)
    result.push({
      title: monthName.format(new Date(`${first}T00:00:00Z`)),
      offset: (weekDay(first) + 6) % 7,
      days,
    })
    first = day
  }
  return result
})

</script>

<template>
  <div class="months">
    <section v-for="month in months" :key="month.title">
      <h3>{{ month.title }}</h3>
      <div class="grid">
        <b v-for="(name, i) in ['L', 'M', 'M', 'J', 'V', 'S', 'D']" :key="i">{{ name }}</b>
        <span v-for="n in month.offset" :key="`empty-${n}`" />
        <span v-for="day in month.days" :key="day" :class="dayKind(day, props.vacation, props.holidays)">{{ Number(day.slice(8)) }}</span>
      </div>
    </section>
  </div>
</template>
