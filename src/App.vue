<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import NumberStepper from './components/NumberStepper.vue'
import DayStrip from './components/DayStrip.vue'
import RangeCalendar from './components/RangeCalendar.vue'
import { toCsv } from './lib/csv'
import { formatDate, today, yearOf, type IsoDate } from './lib/dates'
import { holidaysBetween } from './lib/holidays'
import { rank, simulate, type Vacation } from './lib/vacation'

const now = today()
const currentYear = yearOf(now)
const lastYear = currentYear + 3
// Un año extra a cada lado: un descanso puede cruzar el cambio de año.
const holidays = holidaysBetween(currentYear - 1, lastYear + 1)

const days = ref(15)
// Las vacaciones se planean para el año que viene.
const year = ref(currentYear + 1)
const date = ref<IsoDate>('')
const picked = ref<Vacation>()

const minDate = computed(() => (year.value === currentYear ? now : `${year.value}-01-01`))
const maxDate = computed(() => `${year.value}-12-31`)
watch(year, () => {
  date.value = ''
  picked.value = undefined
})

const valid = computed(() => Number.isInteger(days.value) && days.value >= 1 && days.value <= 90)
const inRange = computed(() => date.value >= minDate.value && date.value <= maxDate.value)
// La fecha elegida es también el punto de partida del ranking.
const from = computed(() => (inRange.value ? date.value : minDate.value))
const ranking = computed(() => (valid.value ? rank(from.value, year.value, days.value, holidays) : []))

const custom = computed(() => {
  if (!valid.value || !inRange.value) return undefined
  const result = simulate(date.value, days.value, holidays)
  return yearOf(result.end) <= year.value ? result : undefined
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
  <a class="ribbon" href="https://github.com/ediervillaneda/mis-vacaciones">
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d="M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z" />
    </svg>
    Ver en GitHub
  </a>
  <main>
    <header>
      <h1>
        Con
        <NumberStepper
          v-model="days"
          :min="1"
          :max="90"
          label="Días hábiles disponibles"
          less-label="Un día menos"
          more-label="Un día más"
        />
        {{ days === 1 ? 'día hábil' : 'días hábiles' }}
        <span class="result">
          <template v-if="selected">descansas {{ selected.calendarDays }} seguidos</template>
          en
          <NumberStepper
            v-model="year"
            :min="currentYear"
            :max="lastYear"
            readonly
            label="Año de las vacaciones"
            less-label="Año anterior"
            more-label="Año siguiente"
          />
        </span>
      </h1>
      <p v-if="!valid" role="alert">Escribe un número entero entre 1 y 90.</p>
      <p v-else-if="!selected" role="alert">En {{ year }} ya no caben {{ days }} días hábiles. Prueba el año siguiente.</p>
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

      <section>
        <h2>En el almanaque</h2>
        <label>
          Probar otra fecha de inicio
          <input v-model="date" type="date" :min="minDate" :max="maxDate" @input="picked = undefined" />
        </label>
        <p v-if="date && !custom" role="alert">Elige una fecha de {{ year }}, desde hoy, que alcance a terminar ese año.</p>
        <RangeCalendar v-if="selected" :vacation="selected" :holidays="holidays" />
      </section>
    </div>
  </main>
  <footer>Hecho por <a href="https://edier.me/">Edier</a></footer>
</template>
