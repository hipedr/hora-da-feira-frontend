<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { RouterLink } from 'vue-router'
import {
  faArrowUpRightFromSquare,
  faCamera,
  faCircleCheck,
  faLocationDot,
  faSeedling,
  faStore,
  faTruckFast,
} from '@fortawesome/free-solid-svg-icons'
import { useProducerStore } from '@/stores/producer'
import { brl } from '@/services/format'
import BaseBadge from '@/components/ui/BaseBadge.vue'
import BaseButton from '@/components/ui/BaseButton.vue'

const store = useProducerStore()
const producer = computed(() => store.producer)

const ufs = [
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG',
  'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO',
]

const form = reactive({
  name: producer.value?.name ?? '',
  owner: producer.value?.owner ?? '',
  city: producer.value?.city ?? '',
  state: producer.value?.state ?? 'SP',
  story: producer.value?.story ?? '',
  deliveryFee: producer.value?.deliveryFee ?? 0,
  deliveryRadiusKm: producer.value?.deliveryRadiusKm ?? 0,
  pickup: producer.value?.pickup ?? true,
  certifications: producer.value?.certifications.join(', ') ?? '',
})

const errors = ref<Record<string, string>>({})
const saved = ref(false)

const certificationList = computed(() =>
  form.certifications
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean),
)

function validate() {
  const next: Record<string, string> = {}
  if (!form.name.trim()) next.name = 'Informe o nome da propriedade.'
  if (!form.owner.trim()) next.owner = 'Informe o responsável.'
  if (!form.city.trim()) next.city = 'Informe a cidade.'
  if (!/^[A-Za-z]{2}$/.test(form.state)) next.state = 'Use a sigla do estado.'
  if (form.story.trim().length < 20) next.story = 'Conte um pouco mais sobre a propriedade (mín. 20 caracteres).'
  if (!Number.isFinite(form.deliveryFee) || form.deliveryFee < 0) next.deliveryFee = 'Informe uma taxa válida.'
  if (!Number.isFinite(form.deliveryRadiusKm) || form.deliveryRadiusKm < 1) {
    next.deliveryRadiusKm = 'Informe um raio de pelo menos 1 km.'
  }
  errors.value = next
  return Object.keys(next).length === 0
}

function submit() {
  if (!validate()) return
  store.saveProfile({
    name: form.name.trim(),
    owner: form.owner.trim(),
    city: form.city.trim(),
    state: form.state.toUpperCase(),
    story: form.story.trim(),
    deliveryFee: Number(form.deliveryFee),
    deliveryRadiusKm: Math.round(Number(form.deliveryRadiusKm)),
    pickup: form.pickup,
    certifications: certificationList.value,
  })
  saved.value = true
  window.setTimeout(() => (saved.value = false), 4000)
}
</script>

<template>
  <div v-if="producer" class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 class="text-xl font-bold text-gray-900">Perfil da fazenda</h2>
        <p class="text-sm text-gray-600">Como os compradores conhecem a sua propriedade.</p>
      </div>
      <RouterLink
        :to="{ name: 'produtor', params: { slug: producer.slug } }"
        class="inline-flex h-10 items-center gap-2 rounded-full border border-brand-200 bg-white px-4 text-sm font-semibold text-brand-800 hover:border-brand-400"
      >
        <font-awesome-icon :icon="faArrowUpRightFromSquare" />
        Ver loja pública
      </RouterLink>
    </div>

    <div
      v-if="saved"
      class="rounded-card border border-brand-200 bg-brand-50 px-4 py-3 text-sm font-medium text-brand-800"
    >
      Perfil atualizado. As mudanças já aparecem na loja pública.
    </div>

    <div class="grid gap-5 lg:grid-cols-[1fr_320px]">
      <form class="space-y-5" @submit.prevent="submit">
        <section class="card-surface p-5">
          <h3 class="flex items-center gap-2 font-bold text-gray-900">
            <font-awesome-icon :icon="faSeedling" class="text-brand-600" />
            Identidade
          </h3>

          <div class="mt-4 space-y-4">
            <div class="grid gap-4 sm:grid-cols-2">
              <div>
                <label for="pf-nome" class="text-sm font-medium text-gray-700">Nome da propriedade</label>
                <input
                  id="pf-nome"
                  v-model="form.name"
                  type="text"
                  class="mt-1 h-11 w-full rounded-lg border border-gray-200 px-3 text-sm outline-none focus:border-brand-400"
                  :class="errors.name ? 'border-tomato-400' : ''"
                />
                <p v-if="errors.name" class="mt-1 text-xs text-tomato-700">{{ errors.name }}</p>
              </div>
              <div>
                <label for="pf-responsavel" class="text-sm font-medium text-gray-700">Responsável</label>
                <input
                  id="pf-responsavel"
                  v-model="form.owner"
                  type="text"
                  class="mt-1 h-11 w-full rounded-lg border border-gray-200 px-3 text-sm outline-none focus:border-brand-400"
                  :class="errors.owner ? 'border-tomato-400' : ''"
                />
                <p v-if="errors.owner" class="mt-1 text-xs text-tomato-700">{{ errors.owner }}</p>
              </div>
            </div>

            <div class="grid gap-4 sm:grid-cols-[1fr_100px]">
              <div>
                <label for="pf-cidade" class="text-sm font-medium text-gray-700">Cidade</label>
                <input
                  id="pf-cidade"
                  v-model="form.city"
                  type="text"
                  class="mt-1 h-11 w-full rounded-lg border border-gray-200 px-3 text-sm outline-none focus:border-brand-400"
                  :class="errors.city ? 'border-tomato-400' : ''"
                />
                <p v-if="errors.city" class="mt-1 text-xs text-tomato-700">{{ errors.city }}</p>
              </div>
              <div>
                <label for="pf-estado" class="text-sm font-medium text-gray-700">Estado</label>
                <select
                  id="pf-estado"
                  v-model="form.state"
                  class="mt-1 h-11 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm uppercase outline-none focus:border-brand-400"
                  :class="errors.state ? 'border-tomato-400' : ''"
                >
                  <option v-for="uf in ufs" :key="uf" :value="uf">{{ uf }}</option>
                </select>
                <p v-if="errors.state" class="mt-1 text-xs text-tomato-700">{{ errors.state }}</p>
              </div>
            </div>

            <div>
              <label for="pf-historia" class="text-sm font-medium text-gray-700">História da propriedade</label>
              <textarea
                id="pf-historia"
                v-model="form.story"
                rows="4"
                placeholder="Como a propriedade começou, o que você cultiva e o que torna sua colheita especial."
                class="mt-1 w-full rounded-lg border border-gray-200 p-3 text-sm outline-none focus:border-brand-400"
                :class="errors.story ? 'border-tomato-400' : ''"
              />
              <div class="mt-1 flex items-center justify-between gap-2">
                <p v-if="errors.story" class="text-xs text-tomato-700">{{ errors.story }}</p>
                <p class="ml-auto text-[11px] text-gray-400">{{ form.story.length }} caracteres</p>
              </div>
            </div>

            <div>
              <label for="pf-certificacoes" class="text-sm font-medium text-gray-700">Certificações e selos</label>
              <input
                id="pf-certificacoes"
                v-model="form.certifications"
                type="text"
                placeholder="Orgânico, Agroecológico, Bem-estar animal"
                class="mt-1 h-11 w-full rounded-lg border border-gray-200 px-3 text-sm outline-none focus:border-brand-400"
              />
              <p class="mt-1 text-xs text-gray-500">Separe por vírgulas.</p>
              <div v-if="certificationList.length" class="mt-2 flex flex-wrap gap-1.5">
                <BaseBadge v-for="cert in certificationList" :key="cert" tone="brand">{{ cert }}</BaseBadge>
              </div>
            </div>
          </div>
        </section>

        <section class="card-surface p-5">
          <h3 class="flex items-center gap-2 font-bold text-gray-900">
            <font-awesome-icon :icon="faTruckFast" class="text-brand-600" />
            Entrega e retirada
          </h3>

          <div class="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label for="pf-taxa" class="text-sm font-medium text-gray-700">Taxa de entrega (R$)</label>
              <input
                id="pf-taxa"
                v-model.number="form.deliveryFee"
                type="number"
                min="0"
                step="0.1"
                class="mt-1 h-11 w-full rounded-lg border border-gray-200 px-3 text-sm outline-none focus:border-brand-400"
                :class="errors.deliveryFee ? 'border-tomato-400' : ''"
              />
              <p v-if="errors.deliveryFee" class="mt-1 text-xs text-tomato-700">{{ errors.deliveryFee }}</p>
            </div>
            <div>
              <label for="pf-raio" class="text-sm font-medium text-gray-700">Raio de entrega (km)</label>
              <input
                id="pf-raio"
                v-model.number="form.deliveryRadiusKm"
                type="number"
                min="1"
                step="1"
                class="mt-1 h-11 w-full rounded-lg border border-gray-200 px-3 text-sm outline-none focus:border-brand-400"
                :class="errors.deliveryRadiusKm ? 'border-tomato-400' : ''"
              />
              <p v-if="errors.deliveryRadiusKm" class="mt-1 text-xs text-tomato-700">{{ errors.deliveryRadiusKm }}</p>
            </div>
          </div>

          <label class="mt-4 flex items-start gap-2 rounded-lg bg-gray-50 p-3 text-sm text-gray-700">
            <input v-model="form.pickup" type="checkbox" class="mt-0.5 h-4 w-4 rounded border-gray-300 text-brand-600" />
            <span>
              <span class="font-medium text-gray-900">Aceito retirada na propriedade</span>
              <span class="mt-0.5 block text-xs text-gray-500">
                O comprador busca o pedido no endereço da fazenda, sem taxa de entrega.
              </span>
            </span>
          </label>
        </section>

        <div class="flex flex-wrap gap-2">
          <BaseButton type="submit">Salvar perfil</BaseButton>
          <RouterLink
            to="/produtor"
            class="inline-flex h-11 items-center rounded-full border border-gray-200 px-5 text-sm font-semibold text-gray-700 hover:border-brand-300"
          >
            Voltar ao painel
          </RouterLink>
        </div>
      </form>

      <aside class="space-y-4">
        <section class="card-surface overflow-hidden">
          <div class="relative h-32">
            <img :src="producer.cover" :alt="producer.name" class="h-full w-full object-cover" />
            <div class="absolute inset-0 bg-linear-to-t from-black/60 to-transparent" />
            <p class="absolute inset-x-4 bottom-3 text-sm font-bold text-white">
              {{ form.name || 'Nome da propriedade' }}
            </p>
            <span class="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-black/45 px-2 py-1 text-[10px] font-medium text-white">
              <font-awesome-icon :icon="faCamera" />
              Foto de demonstração
            </span>
          </div>
          <div class="p-4">
            <div class="flex items-center gap-3">
              <img :src="producer.avatar" :alt="producer.owner" class="h-12 w-12 rounded-full object-cover" />
              <div class="min-w-0">
                <p class="truncate text-sm font-semibold text-gray-900">{{ form.owner || 'Responsável' }}</p>
                <p class="flex items-center gap-1 text-xs text-gray-500">
                  <font-awesome-icon :icon="faLocationDot" />
                  {{ form.city || 'Cidade' }}, {{ form.state }}
                </p>
              </div>
            </div>
            <p class="mt-3 line-clamp-4 text-xs leading-relaxed text-gray-600">
              {{ form.story || 'A história da propriedade aparece aqui.' }}
            </p>
            <div class="mt-3 flex flex-wrap gap-1">
              <BaseBadge v-for="cert in certificationList.slice(0, 3)" :key="cert" tone="brand">{{ cert }}</BaseBadge>
            </div>
            <div class="mt-3 space-y-1 border-t border-gray-100 pt-3 text-xs text-gray-600">
              <p class="flex items-center gap-1.5">
                <font-awesome-icon :icon="faTruckFast" class="text-brand-600" />
                Entrega em até {{ Number(form.deliveryRadiusKm) || 0 }} km · {{ brl(Number(form.deliveryFee) || 0) }}
              </p>
              <p v-if="form.pickup" class="flex items-center gap-1.5">
                <font-awesome-icon :icon="faStore" class="text-brand-600" />
                Retirada na fazenda
              </p>
            </div>
          </div>
        </section>

        <section v-if="producer.verified" class="rounded-card border border-brand-100 bg-brand-50/60 p-4">
          <p class="flex items-center gap-1.5 text-xs font-semibold text-brand-900">
            <font-awesome-icon :icon="faCircleCheck" />
            Produtor verificado
          </p>
          <p class="mt-1 text-[11px] leading-relaxed text-brand-700">
            Selo de demonstração. Na versão final, a verificação é feita pela equipe da plataforma.
          </p>
        </section>
      </aside>
    </div>
  </div>
</template>
