<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import {
  faArrowLeft,
  faArrowRight,
  faCheck,
  faCircleCheck,
  faLeaf,
  faSeedling,
  faStore,
  faTractor,
  faTruckFast,
} from '@fortawesome/free-solid-svg-icons'
import { photo } from '@/mocks/images'
import BaseBadge from '@/components/ui/BaseBadge.vue'
import BaseButton from '@/components/ui/BaseButton.vue'

const step = ref(1)
const submitted = ref(false)
const errors = ref<Record<string, string>>({})

const form = ref({
  name: '',
  email: '',
  phone: '',
  farm: '',
  city: '',
  state: 'SP',
  area: '',
  organic: false,
  products: '',
  delivery: 'propria' as 'propria' | 'plataforma' | 'retirada',
  radius: 15,
  notes: '',
})

const deliveryOptions = [
  {
    value: 'propria' as const,
    icon: faTractor,
    title: 'Entrega própria',
    text: 'Você mesmo leva os pedidos na sua região.',
  },
  {
    value: 'plataforma' as const,
    icon: faTruckFast,
    title: 'Entregador da plataforma',
    text: 'Nós conectamos um entregador parceiro.',
  },
  {
    value: 'retirada' as const,
    icon: faStore,
    title: 'Retirada na fazenda',
    text: 'O comprador busca no local combinado.',
  },
]

const steps = [
  { id: 1, label: 'Seus dados' },
  { id: 2, label: 'A propriedade' },
  { id: 3, label: 'Entrega' },
]

const progress = computed(() => ((step.value - 1) / (steps.length - 1)) * 100)

const digits = (value: string) => value.replace(/\D/g, '')

function maskPhone(event: Event) {
  const value = digits((event.target as HTMLInputElement).value).slice(0, 11)
  form.value.phone = value
    .replace(/^(\d{2})(\d)/, '($1) $2')
    .replace(/(\d{5})(\d{1,4})$/, '$1-$2')
}

function validateStepOne() {
  const next: Record<string, string> = {}
  if (form.value.name.trim().length < 3) next.name = 'Informe seu nome completo.'
  if (!/^\S+@\S+\.\S+$/.test(form.value.email)) next.email = 'Informe um e-mail válido.'
  if (digits(form.value.phone).length < 10) next.phone = 'Informe um telefone com DDD.'
  errors.value = next
  return Object.keys(next).length === 0
}

function validateStepTwo() {
  const next: Record<string, string> = {}
  if (!form.value.farm.trim()) next.farm = 'Informe o nome da propriedade.'
  if (!form.value.city.trim()) next.city = 'Informe a cidade.'
  if (form.value.products.trim().length < 10) next.products = 'Conte um pouco sobre o que você produz.'
  errors.value = next
  return Object.keys(next).length === 0
}

function next() {
  if (step.value === 1 && !validateStepOne()) return
  if (step.value === 2 && !validateStepTwo()) return
  errors.value = {}
  step.value = Math.min(3, step.value + 1)
}

function back() {
  errors.value = {}
  step.value = Math.max(1, step.value - 1)
}

function submit() {
  if (!validateStepOne() || !validateStepTwo()) {
    step.value = form.value.name.trim().length < 3 ? 1 : 2
    return
  }
  submitted.value = true
  window.scrollTo({ top: 0, behavior: 'smooth' })
}
</script>

<template>
  <div>
    <section class="bg-brand-900 py-12 text-white lg:py-16">
      <div class="container-page grid items-center gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <BaseBadge tone="inverse">
            <font-awesome-icon :icon="faSeedling" />
            Seja produtor parceiro
          </BaseBadge>
          <h1 class="mt-4 max-w-2xl text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
            Venda sua colheita para quem valoriza comida de verdade
          </h1>
          <p class="mt-3 max-w-2xl text-sm leading-relaxed text-brand-100 sm:text-base">
            Cadastre sua propriedade, defina sua área de entrega e receba pedidos de compradores
            da sua região. Sem mensalidade nesta demonstração.
          </p>
          <div class="mt-6 flex flex-wrap gap-3 text-xs text-brand-100">
            <span class="inline-flex items-center gap-2 rounded-full bg-brand-800/70 px-3 py-1.5">
              <font-awesome-icon :icon="faLeaf" /> Comissão transparente
            </span>
            <span class="inline-flex items-center gap-2 rounded-full bg-brand-800/70 px-3 py-1.5">
              <font-awesome-icon :icon="faCheck" /> Repasse semanal
            </span>
            <span class="inline-flex items-center gap-2 rounded-full bg-brand-800/70 px-3 py-1.5">
              <font-awesome-icon :icon="faTruckFast" /> Logística parceira
            </span>
          </div>
        </div>
        <div class="hidden overflow-hidden rounded-[1.75rem] border border-brand-800 shadow-lift lg:block">
          <img :src="photo('farmer', 1000)" alt="Produtora colhendo na horta" class="aspect-4/3 w-full object-cover" />
        </div>
      </div>
    </section>

    <div class="container-page py-10 lg:py-14">
      <div class="mx-auto max-w-3xl">
        <!-- Sucesso -->
        <div
          v-if="submitted"
          class="rounded-[1.75rem] border border-brand-100 bg-white p-8 text-center shadow-soft"
        >
          <span class="mx-auto grid h-16 w-16 place-items-center rounded-full bg-brand-600 text-2xl text-white">
            <font-awesome-icon :icon="faCircleCheck" />
          </span>
          <h2 class="mt-4 text-2xl font-extrabold tracking-tight text-gray-900">
            Recebemos sua candidatura
          </h2>
          <p class="mx-auto mt-2 max-w-md text-sm leading-relaxed text-gray-600">
            Obrigado, {{ form.name.split(' ')[0] }}! Nossa equipe analisaria a propriedade
            <strong class="text-gray-900">{{ form.farm }}</strong> e entraria em contato pelo
            e-mail {{ form.email }} em até 3 dias úteis.
          </p>

          <div class="mt-6 rounded-card border border-brand-100 bg-brand-50/60 p-5 text-left">
            <p class="text-xs font-semibold uppercase tracking-wide text-brand-700">Próximos passos</p>
            <ol class="mt-3 space-y-2 text-sm text-gray-700">
              <li class="flex gap-2">
                <span class="font-bold text-brand-700">1.</span>
                Análise dos dados e documentos da propriedade.
              </li>
              <li class="flex gap-2">
                <span class="font-bold text-brand-700">2.</span>
                Visita ou conversa para conhecer a produção.
              </li>
              <li class="flex gap-2">
                <span class="font-bold text-brand-700">3.</span>
                Publicação do perfil e dos primeiros produtos.
              </li>
            </ol>
          </div>

          <p class="mt-5 text-xs text-gray-500">
            Protótipo de frontend: a candidatura fica apenas neste navegador.
          </p>

          <div class="mt-6 flex flex-wrap justify-center gap-3">
            <RouterLink
              to="/"
              class="inline-flex h-11 items-center rounded-full bg-brand-600 px-5 text-sm font-semibold text-white hover:bg-brand-700"
            >
              Voltar ao início
            </RouterLink>
            <RouterLink
              to="/mercado"
              class="inline-flex h-11 items-center rounded-full border border-gray-200 px-5 text-sm font-semibold text-gray-700 hover:border-brand-300"
            >
              Explorar o mercado
            </RouterLink>
          </div>
        </div>

        <!-- Formulário -->
        <div v-else class="rounded-[1.75rem] border border-gray-100 bg-white p-6 shadow-soft sm:p-8">
          <div class="flex items-center justify-between gap-3">
            <div>
              <h2 class="text-xl font-bold text-gray-900">Cadastro de produtor</h2>
              <p class="text-sm text-gray-600">Etapa {{ step }} de {{ steps.length }}</p>
            </div>
            <BaseBadge tone="neutral">Leva ~4 min</BaseBadge>
          </div>

          <div class="mt-4 flex items-center gap-2" aria-hidden="true">
            <div
              v-for="item in steps"
              :key="item.id"
              class="flex flex-1 items-center gap-2"
            >
              <span
                class="grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold"
                :class="
                  step > item.id
                    ? 'bg-brand-600 text-white'
                    : step === item.id
                      ? 'bg-brand-100 text-brand-800 ring-2 ring-brand-500'
                      : 'bg-gray-100 text-gray-400'
                "
              >
                <font-awesome-icon v-if="step > item.id" :icon="faCheck" />
                <template v-else>{{ item.id }}</template>
              </span>
              <span class="hidden text-xs font-medium sm:block" :class="step >= item.id ? 'text-gray-900' : 'text-gray-400'">
                {{ item.label }}
              </span>
              <span v-if="item.id < steps.length" class="ml-auto hidden h-0.5 flex-1 bg-gray-100 sm:block">
                <span
                  class="block h-full bg-brand-500 transition-all"
                  :style="{ width: step > item.id ? '100%' : '0%' }"
                />
              </span>
            </div>
          </div>

          <!-- Etapa 1 -->
          <div v-if="step === 1" class="mt-6 grid gap-4 sm:grid-cols-2">
            <div class="sm:col-span-2">
              <label for="prod-nome" class="text-sm font-medium text-gray-800">Nome completo</label>
              <input
                id="prod-nome"
                v-model="form.name"
                type="text"
                autocomplete="name"
                class="mt-1 h-11 w-full rounded-xl border border-gray-200 px-3 text-sm outline-none focus:border-brand-400"
                placeholder="Quem cuida da produção?"
              />
              <p v-if="errors.name" class="mt-1 text-xs text-tomato-600">{{ errors.name }}</p>
            </div>
            <div>
              <label for="prod-email" class="text-sm font-medium text-gray-800">E-mail</label>
              <input
                id="prod-email"
                v-model="form.email"
                type="email"
                autocomplete="email"
                class="mt-1 h-11 w-full rounded-xl border border-gray-200 px-3 text-sm outline-none focus:border-brand-400"
                placeholder="voce@exemplo.com"
              />
              <p v-if="errors.email" class="mt-1 text-xs text-tomato-600">{{ errors.email }}</p>
            </div>
            <div>
              <label for="prod-telefone" class="text-sm font-medium text-gray-800">Telefone / WhatsApp</label>
              <input
                id="prod-telefone"
                :value="form.phone"
                type="tel"
                autocomplete="tel"
                class="mt-1 h-11 w-full rounded-xl border border-gray-200 px-3 text-sm outline-none focus:border-brand-400"
                placeholder="(11) 90000-0000"
                @input="maskPhone"
              />
              <p v-if="errors.phone" class="mt-1 text-xs text-tomato-600">{{ errors.phone }}</p>
            </div>
          </div>

          <!-- Etapa 2 -->
          <div v-else-if="step === 2" class="mt-6 grid gap-4 sm:grid-cols-6">
            <div class="sm:col-span-4">
              <label for="prod-fazenda" class="text-sm font-medium text-gray-800">Nome da propriedade</label>
              <input
                id="prod-fazenda"
                v-model="form.farm"
                type="text"
                class="mt-1 h-11 w-full rounded-xl border border-gray-200 px-3 text-sm outline-none focus:border-brand-400"
                placeholder="Sítio Boa Esperança"
              />
              <p v-if="errors.farm" class="mt-1 text-xs text-tomato-600">{{ errors.farm }}</p>
            </div>
            <div class="sm:col-span-4">
              <label for="prod-cidade" class="text-sm font-medium text-gray-800">Cidade</label>
              <input
                id="prod-cidade"
                v-model="form.city"
                type="text"
                class="mt-1 h-11 w-full rounded-xl border border-gray-200 px-3 text-sm outline-none focus:border-brand-400"
                placeholder="Atibaia"
              />
              <p v-if="errors.city" class="mt-1 text-xs text-tomato-600">{{ errors.city }}</p>
            </div>
            <div class="sm:col-span-2">
              <label for="prod-uf" class="text-sm font-medium text-gray-800">UF</label>
              <input
                id="prod-uf"
                v-model="form.state"
                type="text"
                maxlength="2"
                class="mt-1 h-11 w-full rounded-xl border border-gray-200 px-3 text-sm uppercase outline-none focus:border-brand-400"
              />
            </div>
            <div class="sm:col-span-6">
              <label for="prod-area" class="text-sm font-medium text-gray-800">Área cultivada (opcional)</label>
              <input
                id="prod-area"
                v-model="form.area"
                type="text"
                class="mt-1 h-11 w-full rounded-xl border border-gray-200 px-3 text-sm outline-none focus:border-brand-400"
                placeholder="Ex.: 2 hectares, 1 estufa..."
              />
            </div>
            <div class="sm:col-span-6">
              <label for="prod-produtos" class="text-sm font-medium text-gray-800">O que você produz?</label>
              <textarea
                id="prod-produtos"
                v-model="form.products"
                rows="3"
                class="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none focus:border-brand-400"
                placeholder="Hortaliças, ovos, queijo artesanal, pães de fermentação natural..."
              />
              <p v-if="errors.products" class="mt-1 text-xs text-tomato-600">{{ errors.products }}</p>
            </div>
            <label class="flex items-center gap-2 text-sm text-gray-700 sm:col-span-6">
              <input v-model="form.organic" type="checkbox" class="accent-brand-600" />
              Minha produção é orgânica ou agroecológica certificada
            </label>
          </div>

          <!-- Etapa 3 -->
          <div v-else class="mt-6 space-y-5">
            <fieldset>
              <legend class="text-sm font-medium text-gray-800">Como pretende entregar?</legend>
              <div class="mt-2 grid gap-2 sm:grid-cols-3">
                <label
                  v-for="option in deliveryOptions"
                  :key="option.value"
                  class="flex cursor-pointer flex-col gap-1 rounded-xl border p-3 text-sm"
                  :class="form.delivery === option.value ? 'border-brand-400 bg-brand-50' : 'border-gray-200'"
                >
                  <input v-model="form.delivery" type="radio" :value="option.value" class="sr-only" />
                  <span class="flex items-center gap-2 font-semibold text-gray-900">
                    <font-awesome-icon :icon="option.icon" class="text-brand-600" />
                    {{ option.title }}
                  </span>
                  <span class="text-xs leading-relaxed text-gray-600">{{ option.text }}</span>
                </label>
              </div>
            </fieldset>

            <div>
              <label for="prod-raio" class="flex items-center justify-between text-sm font-medium text-gray-800">
                Raio de entrega
                <span class="font-semibold text-brand-700">{{ form.radius }} km</span>
              </label>
              <input
                id="prod-raio"
                v-model.number="form.radius"
                type="range"
                min="5"
                max="60"
                step="5"
                class="mt-2 w-full accent-brand-600"
              />
            </div>

            <div>
              <label for="prod-obs" class="text-sm font-medium text-gray-800">Observações (opcional)</label>
              <textarea
                id="prod-obs"
                v-model="form.notes"
                rows="3"
                class="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none focus:border-brand-400"
                placeholder="Dias de colheita, certificações, histórias da propriedade..."
              />
            </div>

            <div class="rounded-card border border-brand-100 bg-brand-50/60 p-4 text-sm">
              <p class="text-xs font-semibold uppercase tracking-wide text-brand-700">Revisão</p>
              <dl class="mt-2 grid gap-1.5 sm:grid-cols-2">
                <div><dt class="inline text-gray-500">Produtor:</dt> <dd class="inline text-gray-900">{{ form.name }}</dd></div>
                <div><dt class="inline text-gray-500">Propriedade:</dt> <dd class="inline text-gray-900">{{ form.farm }}</dd></div>
                <div><dt class="inline text-gray-500">Cidade:</dt> <dd class="inline text-gray-900">{{ form.city }} — {{ form.state }}</dd></div>
                <div><dt class="inline text-gray-500">Entrega:</dt> <dd class="inline text-gray-900">{{ deliveryOptions.find((option) => option.value === form.delivery)?.title }}</dd></div>
              </dl>
            </div>
          </div>

          <div class="mt-6 flex items-center justify-between gap-3 border-t border-gray-100 pt-5">
            <button
              v-if="step > 1"
              type="button"
              class="inline-flex h-11 items-center gap-2 rounded-full border border-gray-200 px-4 text-sm font-semibold text-gray-700 hover:border-brand-300"
              @click="back"
            >
              <font-awesome-icon :icon="faArrowLeft" />
              Voltar
            </button>
            <span v-else class="text-xs text-gray-500">Sem mensalidade nesta demonstração.</span>

            <BaseButton v-if="step < 3" type="button" size="md" @click="next">
              Continuar
              <font-awesome-icon :icon="faArrowRight" />
            </BaseButton>
            <BaseButton v-else type="button" size="md" @click="submit">
              <font-awesome-icon :icon="faCheck" />
              Enviar candidatura
            </BaseButton>
          </div>
        </div>

        <p class="mt-6 text-center text-xs leading-relaxed text-gray-500">
          Protótipo de frontend: nenhuma candidatura é enviada para servidores.
        </p>
      </div>
    </div>
  </div>
</template>
