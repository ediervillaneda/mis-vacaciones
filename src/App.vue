<script setup lang="ts">
import { computed, ref } from 'vue'
import DayStrip from './components/DayStrip.vue'
import RangeCalendar from './components/RangeCalendar.vue'
import { toCsv } from './lib/csv'
import { formatDate, today, yearOf, type IsoDate } from './lib/dates'
import { holidaysBetween } from './lib/holidays'
import { rank, simulate, type Vacation } from './lib/vacation'

const now = today()
const lastYear = yearOf(now) + 2
// Un año extra a cada lado: un descanso puede cruzar el cambio de año.
const holidays = holidaysBetween(yearOf(now) - 1, lastYear + 1)
const maxDate = `${lastYear}-12-31`

const days = ref(15)
const date = ref<IsoDate>('')
const picked = ref<Vacation>()

const valid = computed(() => Number.isInteger(days.value) && days.value >= 1 && days.value <= 90)
const ranking = computed(() => (valid.value ? rank(now, lastYear, days.value, holidays) : []))

const custom = computed(() => {
  if (!valid.value || !date.value || date.value < now || date.value > maxDate) return undefined
  const result = simulate(date.value, days.value, holidays)
  return yearOf(result.returnDay) <= lastYear ? result : undefined
})

const selected = computed(() => {
  const fromRanking = ranking.value.find((v) => v.start === picked.value?.start)
  return fromRanking ?? custom.value ?? ranking.value[0]
})

const longest = computed(() => ranking.value[0]?.calendarDays ?? 1)

function download() {
  const url = URL.createObjectURL(new Blob([toCsv(ranking.value)], { type: 'text/csv' }))
  const link = Object.assign(document.createElement('a'), { href: url, download: 'vacation_rankings.csv' })
  link.click()
  URL.revokeObjectURL(url)
}
</script>

<template>
  <a class="ribbon" href="https://github.com/ediervillaneda/mis-vacaciones">Ver en GitHub</a>
  <main>
    <header>
      <h1>
        Con
        <input v-model.number="days" type="number" min="1" max="90" aria-label="Días hábiles disponibles" />
        {{ days === 1 ? 'día hábil' : 'días hábiles' }}
        <span v-if="selected">descansas {{ selected.calendarDays }} seguidos</span>
      </h1>
      <p v-if="!valid" role="alert">Escribe un número entero entre 1 y 90.</p>
    </header>

    <template v-if="selected">
      <DayStrip :vacation="selected" :holidays="holidays" />
      <p class="legend">
        <span class="spent">Gastas</span>
        <span class="free">Descansas gratis</span>
        <span class="red">Domingo o festivo</span>
      </p>
      <dl>
        <div><dt>Trabajas hasta</dt><dd>{{ formatDate(selected.lastWorkingDay) }}</dd></div>
        <div><dt>Vacaciones</dt><dd>{{ formatDate(selected.start) }} a {{ formatDate(selected.end) }}</dd></div>
        <div><dt>Regresas</dt><dd>{{ formatDate(selected.returnDay) }}</dd></div>
      </dl>
    </template>

    <div class="columns">
      <section v-if="ranking.length">
        <h2>Las mejores fechas</h2>
        <ol class="ranking">
          <li v-for="v in ranking" :key="v.start">
            <button type="button" :aria-pressed="v.start === selected?.start" @click="picked = v">
              <span>{{ formatDate(v.start) }}</span>
              <b>{{ v.calendarDays }} días</b>
              <i :style="{ width: `${(v.calendarDays / longest) * 100}%` }" />
            </button>
          </li>
        </ol>
        <button type="button" class="plain" @click="download">Descargar CSV</button>
      </section>

      <section v-if="selected">
        <h2>En el almanaque</h2>
        <label>
          Probar otra fecha de inicio
          <input v-model="date" type="date" :min="now" :max="maxDate" @input="picked = undefined" />
        </label>
        <p v-if="date && !custom" role="alert">Elige una fecha desde hoy que termine antes de {{ lastYear + 1 }}.</p>
        <RangeCalendar :vacation="selected" :holidays="holidays" />
      </section>
    </div>
  </main>
  <footer>Hecho por <a href="https://edier.me/">Edier</a></footer>
</template>
