<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import {
  faCircleCheck,
  faCircleInfo,
  faMoneyBillTrendUp,
  faMotorcycle,
  faRotateLeft,
  faShieldHalved,
  faSliders,
  faTruckFast,
} from '@fortawesome/free-solid-svg-icons'
import { defaultSettings, useAdminStore } from '@/stores/admin'
import { brl } from '@/services/format'
import BaseBadge from '@/components/ui/BaseBadge.vue'

const store = useAdminStore()

const form = reactive({ ...store.settings })
const notice = ref('')

const hasChanges = computed(
  () => JSON.stringify(form) !== JSON.stringify(store.settings),
)

const freeDelivery = computed(() => form.minOrder >= form.freeDeliveryAbove)
const exampleTotal = computed(() => form.minOrder + (freeDelivery.value ? 0 : form.deliveryBase))
const exampleCommission = computed(() => exampleTotal.value * (form.commission / 100))

function save() {
  store.saveSettings({ ...form })
  notice.value = 'Configurações salvas. As regras valem para novos pedidos nesta demonstração.'
  window.setTimeout(() => (notice.value = ''), 4000)
}

function reset() {
  Object.assign(form, defaultSettings)
  notice.value = 'Valores padrão restaurados. Salve para aplicar.'
  window.setTimeout(() => (notice.value = ''), 4000)
}
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 class="text-xl font-bold text-gray-900">Configurações</h2>
        <p class="text-sm text-gray-600">Regras de entrega, raio de atendimento e comissão.</p>
      </div>
      <BaseBadge tone="brand">
        <font-awesome-icon :icon="faSliders" class="text-[9px]" />
        Vale para novos pedidos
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
      <div class="space-y-5">
        <section class="card-surface p-5">
          <div class="flex items-center gap-2">
            <span class="grid h-9 w-9 place-items-center rounded-full bg-brand-50 text-brand-700">
              <font-awesome-icon :icon="faMoneyBillTrendUp" />
            </span>
            <div>
              <h3 class="text-sm font-bold text-gray-900">Comissão e repasses</h3>
              <p class="text-xs text-gray-500">Percentual retido pela plataforma em cada pedido.</p>
            </div>
          </div>

          <label class="mt-4 block text-sm">
            <span class="flex items-center justify-between font-medium text-gray-700">
              Comissão da plataforma
              <span class="font-bold text-brand-700">{{ form.commission }}%</span>
            </span>
            <input
              v-model.number="form.commission"
              type="range"
              min="5"
              max="25"
              step="0.5"
              class="mt-2 w-full accent-brand-600"
              aria-label="Comissão da plataforma"
            />
            <span class="mt-1 block text-[11px] text-gray-500">
              Repasse ao produtor: {{ (100 - form.commission).toFixed(1) }}%.
            </span>
          </label>

          <div class="mt-4 grid gap-3 sm:grid-cols-2">
            <label class="block text-sm">
              <span class="mb-1 block font-medium text-gray-700">Pedido mínimo (R$)</span>
              <input
                v-model.number="form.minOrder"
                type="number"
                min="0"
                step="1"
                class="h-10 w-full rounded-lg border border-gray-200 px-3 text-sm outline-none focus:border-brand-400"
              />
            </label>
            <label class="block text-sm">
              <span class="mb-1 block font-medium text-gray-700">Frete grátis acima de (R$)</span>
              <input
                v-model.number="form.freeDeliveryAbove"
                type="number"
                min="0"
                step="5"
                class="h-10 w-full rounded-lg border border-gray-200 px-3 text-sm outline-none focus:border-brand-400"
              />
            </label>
          </div>

          <label class="mt-4 block text-sm">
            <span class="mb-1 block font-medium text-gray-700">Dia do repasse</span>
            <select
              v-model="form.payoutDay"
              class="h-10 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm outline-none focus:border-brand-400 sm:w-56"
            >
              <option value="segunda">Segunda-feira</option>
              <option value="terca">Terça-feira</option>
              <option value="quarta">Quarta-feira</option>
              <option value="quinta">Quinta-feira</option>
              <option value="sexta">Sexta-feira</option>
            </select>
          </label>
        </section>

        <section class="card-surface p-5">
          <div class="flex items-center gap-2">
            <span class="grid h-9 w-9 place-items-center rounded-full bg-brand-50 text-brand-700">
              <font-awesome-icon :icon="faTruckFast" />
            </span>
            <div>
              <h3 class="text-sm font-bold text-gray-900">Entrega e cobertura</h3>
              <p class="text-xs text-gray-500">Raio máximo e taxa base das entregas.</p>
            </div>
          </div>

          <div class="mt-4 grid gap-3 sm:grid-cols-2">
            <label class="block text-sm">
              <span class="mb-1 block font-medium text-gray-700">Taxa base de entrega (R$)</span>
              <input
                v-model.number="form.deliveryBase"
                type="number"
                min="0"
                step="0.5"
                class="h-10 w-full rounded-lg border border-gray-200 px-3 text-sm outline-none focus:border-brand-400"
              />
            </label>
            <label class="block text-sm">
              <span class="mb-1 block font-medium text-gray-700">Raio máximo (km)</span>
              <input
                v-model.number="form.maxRadius"
                type="number"
                min="1"
                max="80"
                step="1"
                class="h-10 w-full rounded-lg border border-gray-200 px-3 text-sm outline-none focus:border-brand-400"
              />
            </label>
          </div>

          <label class="mt-4 flex items-start gap-3 rounded-lg border border-gray-100 bg-gray-50 p-3 text-sm">
            <input v-model="form.autoApproveCouriers" type="checkbox" class="mt-0.5 h-4 w-4 accent-brand-600" />
            <span>
              <span class="font-medium text-gray-900">Aprovar entregadores automaticamente</span>
              <span class="block text-xs text-gray-500">
                Novos cadastros entram direto como aprovados, sem análise manual.
              </span>
            </span>
          </label>

          <label class="mt-2 flex items-start gap-3 rounded-lg border border-gray-100 bg-gray-50 p-3 text-sm">
            <input v-model="form.autoApproveProducers" type="checkbox" class="mt-0.5 h-4 w-4 accent-brand-600" />
            <span>
              <span class="font-medium text-gray-900">Aprovar produtores automaticamente</span>
              <span class="block text-xs text-gray-500">
                Produtores com documentos completos entram na vitrine sem fila.
              </span>
            </span>
          </label>
        </section>

        <section class="card-surface p-5">
          <div class="flex items-center gap-2">
            <span class="grid h-9 w-9 place-items-center rounded-full bg-brand-50 text-brand-700">
              <font-awesome-icon :icon="faShieldHalved" />
            </span>
            <div>
              <h3 class="text-sm font-bold text-gray-900">Atendimento</h3>
              <p class="text-xs text-gray-500">Canal exibido para compradores e parceiros.</p>
            </div>
          </div>
          <label class="mt-3 block text-sm">
            <span class="mb-1 block font-medium text-gray-700">E-mail de suporte</span>
            <input
              v-model="form.supportEmail"
              type="email"
              class="h-10 w-full rounded-lg border border-gray-200 px-3 text-sm outline-none focus:border-brand-400"
            />
          </label>
        </section>
      </div>

      <aside class="space-y-4 lg:sticky lg:top-24 lg:self-start">
        <div class="card-surface p-5">
          <h3 class="text-sm font-bold text-gray-900">Simulação</h3>
          <p class="text-xs text-gray-500">Pedido de exemplo com as regras atuais.</p>

          <dl class="mt-3 space-y-2 text-sm">
            <div class="flex justify-between">
              <dt class="text-gray-600">Pedido mínimo</dt>
              <dd class="font-semibold text-gray-900">{{ brl(form.minOrder) }}</dd>
            </div>
            <div class="flex justify-between">
              <dt class="text-gray-600">Entrega base</dt>
              <dd class="font-semibold text-gray-900">
                {{ freeDelivery ? 'Grátis' : brl(form.deliveryBase) }}
              </dd>
            </div>
            <div class="flex justify-between border-t border-gray-100 pt-2">
              <dt class="text-gray-900">Total do exemplo</dt>
              <dd class="font-bold text-gray-900">{{ brl(exampleTotal) }}</dd>
            </div>
            <div class="flex justify-between">
              <dt class="text-gray-600">Comissão</dt>
              <dd class="font-semibold text-brand-800">{{ brl(exampleCommission) }}</dd>
            </div>
            <div class="flex justify-between">
              <dt class="text-gray-600">Repasse ao produtor</dt>
              <dd class="font-semibold text-gray-900">{{ brl(exampleTotal - exampleCommission) }}</dd>
            </div>
          </dl>

          <p class="mt-3 flex items-start gap-2 rounded-lg bg-brand-50 px-3 py-2 text-[11px] leading-relaxed text-brand-800">
            <font-awesome-icon :icon="faCircleInfo" class="mt-0.5" />
            Raio máximo de {{ form.maxRadius }} km. Repasse toda
            {{ form.payoutDay === 'quinta' ? 'quinta-feira' : form.payoutDay + '-feira' }}.
          </p>
        </div>

        <div class="card-surface p-4">
          <div class="flex flex-col gap-2">
            <button
              type="button"
              class="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-gray-300"
              :disabled="!hasChanges"
              @click="save"
            >
              <font-awesome-icon :icon="faCircleCheck" />
              Salvar configurações
            </button>
            <button
              type="button"
              class="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-gray-200 px-4 text-sm font-semibold text-gray-700 hover:border-brand-300"
              @click="reset"
            >
              <font-awesome-icon :icon="faRotateLeft" />
              Restaurar padrão
            </button>
          </div>
          <p class="mt-2 text-center text-[11px] text-gray-500">
            Alterações não salvas ficam só nesta tela.
          </p>
        </div>

        <div class="rounded-card border border-dashed border-brand-300 bg-brand-50/50 p-4">
          <p class="flex items-center gap-2 text-xs font-semibold text-brand-800">
            <font-awesome-icon :icon="faMotorcycle" />
            Opera&ccedil;&atilde;o local
          </p>
          <p class="mt-1 text-[11px] leading-relaxed text-gray-600">
            Tudo é simulado no navegador. Nenhuma cobrança ou repasse real é executado.
          </p>
        </div>
      </aside>
    </div>
  </div>
</template>
