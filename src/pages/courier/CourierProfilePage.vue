<script setup lang="ts">
import { reactive, ref } from 'vue'
import {
  faBicycle,
  faCar,
  faCircleCheck,
  faCircleInfo,
  faIdCard,
  faMotorcycle,
  faRotateLeft,
  faShieldHalved,
  faUserPen,
} from '@fortawesome/free-solid-svg-icons'
import { useCourierStore, type CourierVehicle } from '@/stores/courier'
import { brl } from '@/services/format'
import BaseBadge from '@/components/ui/BaseBadge.vue'

const store = useCourierStore()

const form = reactive({
  name: store.profile.name,
  phone: store.profile.phone,
  city: store.profile.city,
  state: store.profile.state,
  vehicle: store.profile.vehicle,
  plate: store.profile.plate,
  radiusKm: store.profile.radiusKm,
})

const notice = ref('')
const confirmingReset = ref(false)

const vehicles: Array<{ value: CourierVehicle; label: string; hint: string; icon: typeof faMotorcycle }> = [
  { value: 'Moto', label: 'Moto', hint: 'Mais agilidade no trânsito', icon: faMotorcycle },
  { value: 'Bicicleta', label: 'Bicicleta', hint: 'Rotas curtas e ecológicas', icon: faBicycle },
  { value: 'Carro', label: 'Carro', hint: 'Maior capacidade de carga', icon: faCar },
]

function save() {
  store.saveProfile({
    name: form.name.trim() || store.profile.name,
    phone: form.phone.trim(),
    city: form.city.trim(),
    state: form.state.trim().toUpperCase().slice(0, 2),
    vehicle: form.vehicle,
    plate: form.plate.trim().toUpperCase(),
    radiusKm: Number(form.radiusKm),
  })
  notice.value = 'Perfil atualizado. As novas corridas já usam estes dados.'
  window.setTimeout(() => (notice.value = ''), 4000)
}

function resetDemo() {
  localStorage.removeItem('hdf.courier.v1')
  window.location.reload()
}
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 class="text-xl font-bold text-gray-900">Perfil do entregador</h2>
        <p class="text-sm text-gray-600">Dados usados nas corridas e no repasse simulado.</p>
      </div>
      <BaseBadge :tone="store.profile.available ? 'success' : 'neutral'">
        {{ store.profile.available ? 'Disponível' : 'Offline' }}
      </BaseBadge>
    </div>

    <div
      v-if="notice"
      class="rounded-card border border-brand-200 bg-brand-50 px-4 py-3 text-sm font-medium text-brand-800"
      aria-live="polite"
    >
      {{ notice }}
    </div>

    <div class="grid gap-5 lg:grid-cols-[1fr_320px]">
      <form class="card-surface p-5" @submit.prevent="save">
        <div class="flex items-center gap-2">
          <span class="grid h-9 w-9 place-items-center rounded-full bg-brand-50 text-brand-700">
            <font-awesome-icon :icon="faUserPen" />
          </span>
          <div>
            <h3 class="text-sm font-bold text-gray-900">Dados pessoais</h3>
            <p class="text-xs text-gray-500">Como você aparece para produtores e compradores.</p>
          </div>
        </div>

        <div class="mt-4 grid gap-4 sm:grid-cols-2">
          <label class="block text-sm">
            <span class="mb-1 block font-medium text-gray-700">Nome completo</span>
            <input
              id="cf-nome"
              v-model="form.name"
              type="text"
              class="h-11 w-full rounded-lg border border-gray-200 px-3 text-sm outline-none focus:border-brand-400"
            />
          </label>
          <label class="block text-sm">
            <span class="mb-1 block font-medium text-gray-700">Telefone</span>
            <input
              id="cf-telefone"
              v-model="form.phone"
              type="tel"
              class="h-11 w-full rounded-lg border border-gray-200 px-3 text-sm outline-none focus:border-brand-400"
            />
          </label>
          <label class="block text-sm">
            <span class="mb-1 block font-medium text-gray-700">Cidade</span>
            <input
              id="cf-cidade"
              v-model="form.city"
              type="text"
              class="h-11 w-full rounded-lg border border-gray-200 px-3 text-sm outline-none focus:border-brand-400"
            />
          </label>
          <label class="block text-sm">
            <span class="mb-1 block font-medium text-gray-700">UF</span>
            <input
              id="cf-estado"
              v-model="form.state"
              type="text"
              maxlength="2"
              class="h-11 w-full rounded-lg border border-gray-200 px-3 text-sm uppercase outline-none focus:border-brand-400"
            />
          </label>
        </div>

        <div class="mt-6">
          <p class="text-sm font-semibold text-gray-900">Veículo</p>
          <div class="mt-2 grid gap-2 sm:grid-cols-3">
            <button
              v-for="vehicle in vehicles"
              :key="vehicle.value"
              type="button"
              class="rounded-card border p-3 text-left transition"
              :class="
                form.vehicle === vehicle.value
                  ? 'border-brand-500 bg-brand-50 ring-1 ring-brand-500'
                  : 'border-gray-200 bg-white hover:border-brand-300'
              "
              :aria-pressed="form.vehicle === vehicle.value"
              @click="form.vehicle = vehicle.value"
            >
              <font-awesome-icon :icon="vehicle.icon" class="text-brand-700" />
              <p class="mt-1.5 text-sm font-semibold text-gray-900">{{ vehicle.label }}</p>
              <p class="text-[11px] leading-snug text-gray-500">{{ vehicle.hint }}</p>
            </button>
          </div>
        </div>

        <div class="mt-6 grid gap-4 sm:grid-cols-2">
          <label class="block text-sm">
            <span class="mb-1 block font-medium text-gray-700">Placa do veículo</span>
            <input
              id="cf-placa"
              v-model="form.plate"
              type="text"
              class="h-11 w-full rounded-lg border border-gray-200 px-3 text-sm uppercase outline-none focus:border-brand-400"
            />
            <span class="mt-1 block text-[11px] text-gray-500">Dado fictício usado na demonstração.</span>
          </label>
          <label class="block text-sm">
            <span class="mb-1 block font-medium text-gray-700">Raio de atuação</span>
            <div class="flex items-center gap-3">
              <input
                v-model.number="form.radiusKm"
                type="range"
                min="3"
                max="40"
                step="1"
                class="w-full accent-brand-600"
                aria-label="Raio de atuação em quilômetros"
              />
              <span class="w-14 shrink-0 text-right text-sm font-bold text-gray-900">
                {{ form.radiusKm }} km
              </span>
            </div>
          </label>
        </div>

        <div class="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4">
          <label class="flex items-center gap-2 text-sm text-gray-700">
            <input
              v-model="store.profile.available"
              type="checkbox"
              class="h-4 w-4 rounded border-gray-300 text-brand-600"
            />
            Estou disponível para corridas
          </label>
          <button
            type="submit"
            class="inline-flex h-11 items-center gap-2 rounded-full bg-brand-600 px-5 text-sm font-semibold text-white hover:bg-brand-700"
          >
            <font-awesome-icon :icon="faCircleCheck" />
            Salvar perfil
          </button>
        </div>
      </form>

      <aside class="space-y-4">
        <div class="card-surface p-5">
          <h3 class="text-sm font-bold text-gray-900">Resumo da conta</h3>
          <dl class="mt-3 space-y-2 text-sm">
            <div class="flex justify-between">
              <dt class="text-gray-600">Entregas</dt>
              <dd class="font-semibold text-gray-900">{{ store.completedRuns.length }}</dd>
            </div>
            <div class="flex justify-between">
              <dt class="text-gray-600">Ganhos totais</dt>
              <dd class="font-semibold text-gray-900">{{ brl(store.totalEarnings) }}</dd>
            </div>
            <div class="flex justify-between">
              <dt class="text-gray-600">Média por corrida</dt>
              <dd class="font-semibold text-gray-900">{{ brl(store.averagePayout) }}</dd>
            </div>
            <div class="flex justify-between">
              <dt class="text-gray-600">Raio atual</dt>
              <dd class="font-semibold text-gray-900">{{ store.profile.radiusKm }} km</dd>
            </div>
          </dl>
        </div>

        <div class="card-surface p-5">
          <h3 class="flex items-center gap-2 text-sm font-bold text-gray-900">
            <font-awesome-icon :icon="faIdCard" class="text-brand-600" />
            Documentos
          </h3>
          <ul class="mt-3 space-y-2 text-sm">
            <li class="flex items-center justify-between gap-2">
              <span class="text-gray-700">CNH</span>
              <BaseBadge tone="success">
                <font-awesome-icon :icon="faCircleCheck" class="text-[9px]" />
                Verificada
              </BaseBadge>
            </li>
            <li class="flex items-center justify-between gap-2">
              <span class="text-gray-700">Antecedentes</span>
              <BaseBadge tone="success">
                <font-awesome-icon :icon="faCircleCheck" class="text-[9px]" />
                Aprovado
              </BaseBadge>
            </li>
            <li class="flex items-center justify-between gap-2">
              <span class="text-gray-700">Seguro de entrega</span>
              <BaseBadge tone="brand">
                <font-awesome-icon :icon="faShieldHalved" class="text-[9px]" />
                Ativo
              </BaseBadge>
            </li>
          </ul>
          <p class="mt-3 text-[11px] leading-relaxed text-gray-500">
            Verificações simuladas. Nenhum documento real é enviado.
          </p>
        </div>

        <div class="rounded-card border border-dashed border-gray-300 bg-white p-5">
          <p class="flex items-center gap-2 text-xs font-semibold text-gray-800">
            <font-awesome-icon :icon="faCircleInfo" class="text-brand-600" />
            Dados de demonstração
          </p>
          <p class="mt-1 text-[11px] leading-relaxed text-gray-500">
            Perfil, corridas e ganhos ficam salvos apenas neste navegador.
          </p>
          <div v-if="!confirmingReset" class="mt-3">
            <button
              type="button"
              class="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-tomato-600 hover:underline"
              @click="confirmingReset = true"
            >
              <font-awesome-icon :icon="faRotateLeft" />
              Restaurar dados de demonstração
            </button>
          </div>
          <div v-else class="mt-3 flex gap-2">
            <button
              type="button"
              class="h-9 flex-1 rounded-full bg-tomato-600 px-3 text-xs font-semibold text-white hover:bg-tomato-700"
              @click="resetDemo"
            >
              Restaurar
            </button>
            <button
              type="button"
              class="h-9 flex-1 rounded-full border border-gray-200 px-3 text-xs font-semibold text-gray-700"
              @click="confirmingReset = false"
            >
              Cancelar
            </button>
          </div>
        </div>
      </aside>
    </div>
  </div>
</template>
