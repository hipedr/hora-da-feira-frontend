<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import {
  faArrowLeft,
  faCalendarWeek,
  faCircleInfo,
  faPlus,
  faSeedling,
  faTrashCan,
  faUsers,
} from '@fortawesome/free-solid-svg-icons'
import { photo } from '@/mocks/images'
import { useCatalogStore } from '@/stores/catalog'
import { useProducerStore, type BasketDraft } from '@/stores/producer'
import { brl, capitalizeFirst } from '@/services/format'
import { formatNextDelivery } from '@/services/orders'
import BaseButton from '@/components/ui/BaseButton.vue'

const router = useRouter()
const catalog = useCatalogStore()
const store = useProducerStore()

const form = reactive({
  name: '',
  price: 0,
  serves: '1 a 2 pessoas',
  frequency: 'Semanal',
  maxSubscribers: 40,
  items: [''],
})

const errors = ref<Record<string, string>>({})
const saved = ref(false)

const cleanItems = computed(() =>
  form.items.map((item) => item.trim()).filter(Boolean),
)

const averagePrice = computed(() => {
  if (!catalog.allBaskets.length) return null
  return catalog.allBaskets.reduce((sum, basket) => sum + basket.price, 0) / catalog.allBaskets.length
})

const nextDelivery = capitalizeFirst(formatNextDelivery())

function addItem() {
  if (form.items.length >= 12) return
  form.items.push('')
}

function removeItem(index: number) {
  if (form.items.length === 1) {
    form.items[0] = ''
    return
  }
  form.items.splice(index, 1)
}

function validate() {
  const next: Record<string, string> = {}
  if (!form.name.trim()) next.name = 'Dê um nome para a cesta.'
  if (!(form.price > 0)) next.price = 'Informe um preço maior que zero.'
  if (!form.serves.trim()) next.serves = 'Informe para quantas pessoas a cesta serve.'
  if (!Number.isFinite(form.maxSubscribers) || form.maxSubscribers < 1) {
    next.maxSubscribers = 'Defina um limite de pelo menos 1 assinante.'
  }
  if (cleanItems.value.length < 3) next.items = 'Inclua pelo menos 3 itens na cesta.'
  errors.value = next
  return Object.keys(next).length === 0
}

function submit() {
  if (!validate()) return
  const draft: BasketDraft = {
    name: form.name.trim(),
    price: Number(form.price),
    serves: form.serves.trim(),
    frequency: form.frequency,
    items: cleanItems.value,
    maxSubscribers: Math.round(Number(form.maxSubscribers)),
  }
  store.createBasket(draft)
  saved.value = true
  window.setTimeout(() => router.push('/produtor/cestas'), 500)
}
</script>

<template>
  <div class="space-y-5">
    <RouterLink
      to="/produtor/cestas"
      class="inline-flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-brand-700"
    >
      <font-awesome-icon :icon="faArrowLeft" class="text-xs" />
      Voltar para cestas
    </RouterLink>

    <div>
      <h2 class="text-xl font-bold text-gray-900">Nova cesta</h2>
      <p class="text-sm text-gray-600">Monte a seleção da semana e defina o limite de assinantes.</p>
    </div>

    <div
      v-if="saved"
      class="rounded-card border border-brand-200 bg-brand-50 px-4 py-3 text-sm font-medium text-brand-800"
    >
      Cesta publicada. Voltando para a lista…
    </div>

    <form class="grid gap-5 lg:grid-cols-[1fr_320px]" @submit.prevent="submit">
      <div class="space-y-5">
        <section class="card-surface p-5">
          <h3 class="flex items-center gap-2 font-bold text-gray-900">
            <font-awesome-icon :icon="faSeedling" class="text-brand-600" />
            Plano da cesta
          </h3>

          <div class="mt-4 space-y-4">
            <div>
              <label for="nc-nome" class="text-sm font-medium text-gray-700">Nome da cesta</label>
              <input
                id="nc-nome"
                v-model="form.name"
                type="text"
                placeholder="Ex.: Cesta da Semana — Pequena"
                class="mt-1 h-11 w-full rounded-lg border border-gray-200 px-3 text-sm outline-none focus:border-brand-400"
                :class="errors.name ? 'border-tomato-400' : ''"
              />
              <p v-if="errors.name" class="mt-1 text-xs text-tomato-700">{{ errors.name }}</p>
            </div>

            <div class="grid gap-4 sm:grid-cols-2">
              <div>
                <label for="nc-preco" class="text-sm font-medium text-gray-700">Preço por entrega (R$)</label>
                <input
                  id="nc-preco"
                  v-model.number="form.price"
                  type="number"
                  min="0"
                  step="0.1"
                  class="mt-1 h-11 w-full rounded-lg border border-gray-200 px-3 text-sm outline-none focus:border-brand-400"
                  :class="errors.price ? 'border-tomato-400' : ''"
                />
                <p v-if="errors.price" class="mt-1 text-xs text-tomato-700">{{ errors.price }}</p>
              </div>
              <div>
                <label for="nc-serve" class="text-sm font-medium text-gray-700">Serve</label>
                <input
                  id="nc-serve"
                  v-model="form.serves"
                  type="text"
                  placeholder="1 a 2 pessoas"
                  class="mt-1 h-11 w-full rounded-lg border border-gray-200 px-3 text-sm outline-none focus:border-brand-400"
                  :class="errors.serves ? 'border-tomato-400' : ''"
                />
                <p v-if="errors.serves" class="mt-1 text-xs text-tomato-700">{{ errors.serves }}</p>
              </div>
            </div>

            <div class="grid gap-4 sm:grid-cols-2">
              <div>
                <label for="nc-frequencia" class="text-sm font-medium text-gray-700">Frequência</label>
                <select
                  id="nc-frequencia"
                  v-model="form.frequency"
                  class="mt-1 h-11 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm outline-none focus:border-brand-400"
                >
                  <option>Semanal</option>
                  <option>Quinzenal</option>
                </select>
              </div>
              <div>
                <label for="nc-limite" class="text-sm font-medium text-gray-700">Limite de assinantes</label>
                <input
                  id="nc-limite"
                  v-model.number="form.maxSubscribers"
                  type="number"
                  min="1"
                  step="1"
                  class="mt-1 h-11 w-full rounded-lg border border-gray-200 px-3 text-sm outline-none focus:border-brand-400"
                  :class="errors.maxSubscribers ? 'border-tomato-400' : ''"
                />
                <p v-if="errors.maxSubscribers" class="mt-1 text-xs text-tomato-700">{{ errors.maxSubscribers }}</p>
              </div>
            </div>
          </div>
        </section>

        <section class="card-surface p-5">
          <div class="flex items-center justify-between gap-3">
            <div>
              <h3 class="font-bold text-gray-900">Itens da cesta</h3>
              <p class="text-xs text-gray-500">O que o comprador recebe nesta semana.</p>
            </div>
            <button
              type="button"
              class="inline-flex h-8 items-center gap-1.5 rounded-full border border-brand-200 px-3 text-xs font-semibold text-brand-800 hover:border-brand-400"
              @click="addItem"
            >
              <font-awesome-icon :icon="faPlus" class="text-[10px]" />
              Adicionar item
            </button>
          </div>

          <ul class="mt-4 space-y-2">
            <li v-for="(item, index) in form.items" :key="index" class="flex items-center gap-2">
              <span class="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-50 text-[11px] font-bold text-brand-700">
                {{ index + 1 }}
              </span>
              <label :for="`nc-item-${index}`" class="sr-only">Item {{ index + 1 }}</label>
              <input
                :id="`nc-item-${index}`"
                v-model="form.items[index]"
                type="text"
                placeholder="Ex.: Tomate italiano"
                class="h-10 flex-1 rounded-lg border border-gray-200 px-3 text-sm outline-none focus:border-brand-400"
              />
              <button
                type="button"
                class="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-gray-200 text-gray-500 hover:border-tomato-300 hover:text-tomato-700"
                :aria-label="`Remover item ${index + 1}`"
                @click="removeItem(index)"
              >
                <font-awesome-icon :icon="faTrashCan" class="text-xs" />
              </button>
            </li>
          </ul>
          <p v-if="errors.items" class="mt-2 text-xs text-tomato-700">{{ errors.items }}</p>
        </section>

        <div class="flex flex-wrap gap-2">
          <BaseButton type="submit" :disabled="saved">Publicar cesta</BaseButton>
          <RouterLink
            to="/produtor/cestas"
            class="inline-flex h-11 items-center rounded-full border border-gray-200 px-5 text-sm font-semibold text-gray-700 hover:border-brand-300"
          >
            Cancelar
          </RouterLink>
        </div>
      </div>

      <aside class="space-y-4">
        <section class="card-surface overflow-hidden">
          <img :src="photo('veggies', 900)" alt="Prévia da cesta" class="h-40 w-full object-cover" />
          <div class="p-4">
            <p class="text-[10px] font-semibold uppercase tracking-wide text-gray-400">Prévia do plano</p>
            <p class="mt-2 font-bold text-gray-900">{{ form.name || 'Nome da cesta' }}</p>
            <p class="text-xs text-gray-500">{{ form.frequency }} · {{ form.serves }}</p>
            <p class="mt-2 text-lg font-extrabold text-brand-800">
              {{ brl(Number(form.price) || 0) }}
              <span class="text-xs font-medium text-gray-500">/ entrega</span>
            </p>
            <ul class="mt-3 space-y-1 text-xs text-gray-600">
              <li v-for="item in cleanItems" :key="item" class="flex items-center gap-1.5">
                <span class="h-1 w-1 rounded-full bg-brand-500" />
                {{ item }}
              </li>
              <li v-if="!cleanItems.length" class="text-gray-400">Adicione os itens da semana.</li>
            </ul>
            <p class="mt-3 inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-medium text-brand-800">
              <font-awesome-icon :icon="faUsers" />
              até {{ Number(form.maxSubscribers) || 0 }} assinantes
            </p>
          </div>
        </section>

        <section class="rounded-card border border-brand-100 bg-brand-50/60 p-4 text-sm">
          <p class="flex items-center gap-1.5 text-xs font-semibold text-brand-900">
            <font-awesome-icon :icon="faCalendarWeek" />
            Próxima entrega
          </p>
          <p class="mt-1 font-semibold text-brand-900">{{ nextDelivery }}</p>
          <p class="mt-1 text-[11px] leading-relaxed text-brand-700">
            Cestas fechadas na véspera, às 18h. Você pode pausar o plano a qualquer momento.
          </p>
        </section>

        <section v-if="averagePrice" class="rounded-card border border-gray-100 bg-white p-4 shadow-soft">
          <p class="flex items-center gap-1.5 text-xs font-semibold text-gray-700">
            <font-awesome-icon :icon="faCircleInfo" />
            Referência da plataforma
          </p>
          <p class="mt-1 text-sm text-gray-700">
            Média de {{ brl(averagePrice) }} por cesta entre os produtores.
          </p>
        </section>
      </aside>
    </form>
  </div>
</template>
