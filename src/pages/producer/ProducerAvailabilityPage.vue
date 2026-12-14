<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import {
  faCalendarCheck,
  faCalendarDay,
  faCircleCheck,
  faCircleInfo,
  faClock,
  faLeaf,
  faPause,
  faSun,
  faTruckFast,
} from '@fortawesome/free-solid-svg-icons'
import { useProducerStore, defaultAvailability } from '@/stores/producer'
import { capitalizeFirst } from '@/services/format'
import BaseBadge from '@/components/ui/BaseBadge.vue'

const store = useProducerStore()

const weekdays = [
  { value: 1, label: 'Seg' },
  { value: 2, label: 'Ter' },
  { value: 3, label: 'Qua' },
  { value: 4, label: 'Qui' },
  { value: 5, label: 'Sex' },
  { value: 6, label: 'Sáb' },
  { value: 0, label: 'Dom' },
]

const windows = [
  { id: '08:00–12:00', label: 'Manhã', hint: '8h às 12h' },
  { id: '13:00–18:00', label: 'Tarde', hint: '13h às 18h' },
  { id: '18:00–21:00', label: 'Noite', hint: '18h às 21h' },
]

const form = reactive({
  deliveryDays: [...store.availability.deliveryDays],
  windows: [...store.availability.windows],
  harvestDays: [...store.availability.harvestDays],
  maxOrdersPerDay: store.availability.maxOrdersPerDay,
  paused: store.availability.paused,
  vacationFrom: store.availability.vacationFrom,
  vacationUntil: store.availability.vacationUntil,
  notes: store.availability.notes,
})

const notice = ref('')

function toggle(list: number[], value: number) {
  if (list.includes(value)) return list.filter((entry) => entry !== value)
  return [...list, value]
}

function toggleDeliveryDay(value: number) {
  form.deliveryDays = toggle(form.deliveryDays, value)
}

function toggleHarvestDay(value: number) {
  form.harvestDays = toggle(form.harvestDays, value)
}

function toggleWindow(value: string) {
  form.windows = form.windows.includes(value)
    ? form.windows.filter((entry) => entry !== value)
    : [...form.windows, value]
}

const nextDelivery = computed(() => {
  if (!form.deliveryDays.length) return 'Nenhum dia selecionado'
  const today = new Date()
  for (let offset = 0; offset < 8; offset += 1) {
    const date = new Date(today)
    date.setDate(today.getDate() + offset)
    if (!form.deliveryDays.includes(date.getDay())) continue
    const label = capitalizeFirst(
      new Intl.DateTimeFormat('pt-BR', {
        weekday: 'long',
        day: '2-digit',
        month: 'long',
      }).format(date),
    )
    return offset === 0 ? `Hoje · ${label}` : label
  }
  return 'Nenhum dia selecionado'
})

const hasSaved = computed(
  () =>
    JSON.stringify({
      deliveryDays: [...form.deliveryDays].sort(),
      windows: [...form.windows].sort(),
      harvestDays: [...form.harvestDays].sort(),
      maxOrdersPerDay: form.maxOrdersPerDay,
      paused: form.paused,
      vacationFrom: form.vacationFrom,
      vacationUntil: form.vacationUntil,
      notes: form.notes,
    }) !==
    JSON.stringify({
      deliveryDays: [...store.availability.deliveryDays].sort(),
      windows: [...store.availability.windows].sort(),
      harvestDays: [...store.availability.harvestDays].sort(),
      maxOrdersPerDay: store.availability.maxOrdersPerDay,
      paused: store.availability.paused,
      vacationFrom: store.availability.vacationFrom,
      vacationUntil: store.availability.vacationUntil,
      notes: store.availability.notes,
    }),
)

function save() {
  store.saveAvailability({ ...form })
  notice.value = 'Agenda atualizada. As novas janelas valem para os próximos pedidos.'
  window.setTimeout(() => (notice.value = ''), 4000)
}

function reset() {
  Object.assign(form, {
    ...defaultAvailability,
    deliveryDays: [...defaultAvailability.deliveryDays],
    windows: [...defaultAvailability.windows],
    harvestDays: [...defaultAvailability.harvestDays],
  })
}
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 class="text-xl font-bold text-gray-900">Agenda e disponibilidade</h2>
        <p class="text-sm text-gray-600">Defina quando você colhe, entrega e recebe pedidos.</p>
      </div>
      <BaseBadge :tone="form.paused ? 'neutral' : 'success'">
        <font-awesome-icon :icon="form.paused ? faPause : faCircleCheck" class="text-[9px]" />
        {{ form.paused ? 'Pedidos pausados' : 'Recebendo pedidos' }}
      </BaseBadge>
    </div>

    <div
      v-if="notice"
      class="rounded-card border border-brand-200 bg-brand-50 px-4 py-3 text-sm font-medium text-brand-800"
      aria-live="polite"
    >
      {{ notice }}
    </div>

    <div class="grid gap-4 sm:grid-cols-3">
      <div class="card-surface p-4">
        <div class="flex items-center justify-between">
          <p class="text-xs font-semibold uppercase tracking-wide text-gray-500">Próxima entrega</p>
          <font-awesome-icon :icon="faTruckFast" class="text-brand-600" />
        </div>
        <p class="mt-2 text-sm font-extrabold text-gray-900">{{ nextDelivery }}</p>
        <p class="text-xs text-gray-500">{{ form.windows.length }} janelas abertas</p>
      </div>
      <div class="card-surface p-4">
        <div class="flex items-center justify-between">
          <p class="text-xs font-semibold uppercase tracking-wide text-gray-500">Dias de colheita</p>
          <font-awesome-icon :icon="faLeaf" class="text-brand-600" />
        </div>
        <p class="mt-2 text-sm font-extrabold text-gray-900">
          {{ form.harvestDays.length }} dias por semana
        </p>
        <p class="text-xs text-gray-500">Colheita fresca na véspera</p>
      </div>
      <div class="card-surface p-4">
        <div class="flex items-center justify-between">
          <p class="text-xs font-semibold uppercase tracking-wide text-gray-500">Capacidade</p>
          <font-awesome-icon :icon="faCalendarCheck" class="text-brand-600" />
        </div>
        <p class="mt-2 text-sm font-extrabold text-gray-900">{{ form.maxOrdersPerDay }} pedidos/dia</p>
        <p class="text-xs text-gray-500">Limite de preparo</p>
      </div>
    </div>

    <div class="grid gap-5 lg:grid-cols-[1fr_330px]">
      <div class="space-y-5">
        <section class="card-surface p-5">
          <div class="flex items-center gap-2">
            <span class="grid h-9 w-9 place-items-center rounded-full bg-brand-50 text-brand-700">
              <font-awesome-icon :icon="faCalendarDay" />
            </span>
            <div>
              <h3 class="text-sm font-bold text-gray-900">Dias de entrega</h3>
              <p class="text-xs text-gray-500">Quando os pedidos saem da fazenda.</p>
            </div>
          </div>
          <div class="mt-4 flex flex-wrap gap-2">
            <button
              v-for="day in weekdays"
              :key="day.value"
              type="button"
              class="h-10 min-w-12 rounded-full border px-3 text-sm font-semibold transition"
              :class="
                form.deliveryDays.includes(day.value)
                  ? 'border-brand-500 bg-brand-600 text-white'
                  : 'border-gray-200 bg-white text-gray-600 hover:border-brand-300'
              "
              :aria-pressed="form.deliveryDays.includes(day.value)"
              @click="toggleDeliveryDay(day.value)"
            >
              {{ day.label }}
            </button>
          </div>
        </section>

        <section class="card-surface p-5">
          <div class="flex items-center gap-2">
            <span class="grid h-9 w-9 place-items-center rounded-full bg-brand-50 text-brand-700">
              <font-awesome-icon :icon="faClock" />
            </span>
            <div>
              <h3 class="text-sm font-bold text-gray-900">Janelas de entrega</h3>
              <p class="text-xs text-gray-500">Períodos em que o comprador pode escolher.</p>
            </div>
          </div>
          <div class="mt-4 grid gap-2 sm:grid-cols-3">
            <button
              v-for="window in windows"
              :key="window.id"
              type="button"
              class="rounded-card border p-3 text-left transition"
              :class="
                form.windows.includes(window.id)
                  ? 'border-brand-500 bg-brand-50'
                  : 'border-gray-200 bg-white hover:border-brand-300'
              "
              :aria-pressed="form.windows.includes(window.id)"
              @click="toggleWindow(window.id)"
            >
              <span class="flex items-center justify-between">
                <span class="text-sm font-semibold text-gray-900">{{ window.label }}</span>
                <font-awesome-icon
                  :icon="faCircleCheck"
                  :class="form.windows.includes(window.id) ? 'text-brand-600' : 'text-gray-200'"
                />
              </span>
              <span class="mt-0.5 block text-xs text-gray-500">{{ window.hint }}</span>
            </button>
          </div>
        </section>

        <section class="card-surface p-5">
          <div class="flex items-center gap-2">
            <span class="grid h-9 w-9 place-items-center rounded-full bg-brand-50 text-brand-700">
              <font-awesome-icon :icon="faLeaf" />
            </span>
            <div>
              <h3 class="text-sm font-bold text-gray-900">Dias de colheita</h3>
              <p class="text-xs text-gray-500">Dias em que você separa e colhe os pedidos.</p>
            </div>
          </div>
          <div class="mt-4 flex flex-wrap gap-2">
            <button
              v-for="day in weekdays"
              :key="day.value"
              type="button"
              class="h-10 min-w-12 rounded-full border px-3 text-sm font-semibold transition"
              :class="
                form.harvestDays.includes(day.value)
                  ? 'border-brand-500 bg-brand-600 text-white'
                  : 'border-gray-200 bg-white text-gray-600 hover:border-brand-300'
              "
              :aria-pressed="form.harvestDays.includes(day.value)"
              @click="toggleHarvestDay(day.value)"
            >
              {{ day.label }}
            </button>
          </div>

          <label class="mt-5 block text-sm">
            <span class="flex items-center justify-between font-medium text-gray-700">
              Limite de pedidos por dia
              <span class="font-bold text-brand-700">{{ form.maxOrdersPerDay }}</span>
            </span>
            <input
              v-model.number="form.maxOrdersPerDay"
              type="range"
              min="5"
              max="100"
              step="5"
              class="mt-2 w-full accent-brand-600"
              aria-label="Limite de pedidos por dia"
            />
            <span class="mt-1 block text-[11px] text-gray-500">
              Depois do limite, novos pedidos entram para o dia seguinte.
            </span>
          </label>
        </section>

        <section class="card-surface p-5">
          <div class="flex items-center justify-between gap-3">
            <div class="flex items-center gap-2">
              <span class="grid h-9 w-9 place-items-center rounded-full bg-tomato-50 text-tomato-700">
                <font-awesome-icon :icon="faPause" />
              </span>
              <div>
                <h3 class="text-sm font-bold text-gray-900">Pausa / férias</h3>
                <p class="text-xs text-gray-500">Suspenda novos pedidos sem desativar a loja.</p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              :aria-checked="form.paused"
              class="relative h-6 w-11 shrink-0 rounded-full transition-colors"
              :class="form.paused ? 'bg-tomato-500' : 'bg-gray-300'"
              aria-label="Pausar novos pedidos"
              @click="form.paused = !form.paused"
            >
              <span
                class="absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform"
                :class="form.paused ? 'translate-x-[22px]' : 'translate-x-0.5'"
              />
            </button>
          </div>

          <div v-if="form.paused" class="mt-4 grid gap-3 sm:grid-cols-2">
            <label class="block text-sm">
              <span class="mb-1 block font-medium text-gray-700">Volto em</span>
              <input
                v-model="form.vacationFrom"
                type="date"
                class="h-11 w-full rounded-lg border border-gray-200 px-3 text-sm outline-none focus:border-brand-400"
              />
            </label>
            <label class="block text-sm">
              <span class="mb-1 block text-gray-700">Até</span>
              <input
                v-model="form.vacationUntil"
                type="date"
                class="h-11 w-full rounded-lg border border-gray-200 px-3 text-sm outline-none focus:border-brand-400"
              />
            </label>
          </div>

          <label class="mt-4 block text-sm">
            <span class="mb-1 block font-medium text-gray-700">Recado para os compradores (opcional)</span>
            <textarea
              v-model="form.notes"
              rows="2"
              class="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-brand-400"
              placeholder="Ex.: colheita especial de morangos nesta semana."
            />
          </label>
        </section>
      </div>

      <aside class="space-y-4 lg:sticky lg:top-24 lg:self-start">
        <div class="card-surface p-5">
          <h3 class="text-sm font-bold text-gray-900">Como o comprador vê</h3>
          <div class="mt-3 rounded-card border border-brand-100 bg-brand-50/60 p-4">
            <p class="text-[11px] font-semibold uppercase tracking-wide text-brand-700">
              Próxima entrega
            </p>
            <p class="mt-1 text-sm font-bold text-brand-950">{{ nextDelivery }}</p>
            <ul class="mt-2 space-y-1 text-xs text-brand-900">
              <li v-for="window in form.windows" :key="window" class="flex items-center gap-1.5">
                <font-awesome-icon :icon="faClock" class="text-[9px]" />
                {{ window }}
              </li>
              <li v-if="!form.windows.length" class="text-brand-800">
                Nenhuma janela selecionada.
              </li>
            </ul>
            <p v-if="form.notes" class="mt-3 border-t border-brand-200 pt-2 text-xs italic text-brand-900">
              “{{ form.notes }}”
            </p>
          </div>
          <p class="mt-3 flex items-start gap-2 text-[11px] leading-relaxed text-gray-500">
            <font-awesome-icon :icon="faCircleInfo" class="mt-0.5" />
            A agenda é uma simulação e fica salva apenas neste navegador.
          </p>
        </div>

        <div class="card-surface p-5">
          <p class="flex items-center gap-2 text-xs font-semibold text-gray-800">
            <font-awesome-icon :icon="faSun" class="text-brand-600" />
            Resumo da semana
          </p>
          <dl class="mt-3 space-y-2 text-sm">
            <div class="flex justify-between">
              <dt class="text-gray-600">Entregas</dt>
              <dd class="font-semibold text-gray-900">{{ form.deliveryDays.length }} dias</dd>
            </div>
            <div class="flex justify-between">
              <dt class="text-gray-600">Colheitas</dt>
              <dd class="font-semibold text-gray-900">{{ form.harvestDays.length }} dias</dd>
            </div>
            <div class="flex justify-between">
              <dt class="text-gray-600">Janelas</dt>
              <dd class="font-semibold text-gray-900">{{ form.windows.length }}</dd>
            </div>
          </dl>
        </div>

        <div class="card-surface p-4">
          <div class="flex flex-col gap-2">
            <button
              type="button"
              class="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-gray-300"
              :disabled="!hasSaved"
              @click="save"
            >
              <font-awesome-icon :icon="faCircleCheck" />
              Salvar agenda
            </button>
            <button
              type="button"
              class="inline-flex h-10 items-center justify-center rounded-full border border-gray-200 px-4 text-sm font-semibold text-gray-700 hover:border-brand-300"
              @click="reset"
            >
              Restaurar padrão
            </button>
          </div>
          <p class="mt-2 text-center text-[11px] text-gray-500">
            Alterações não salvas ficam só nesta tela.
          </p>
        </div>
      </aside>
    </div>
  </div>
</template>
