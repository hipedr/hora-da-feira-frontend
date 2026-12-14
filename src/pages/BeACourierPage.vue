<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import {
  faArrowLeft,
  faArrowRight,
  faBicycle,
  faCar,
  faCheck,
  faCircleCheck,
  faClock,
  faIdCard,
  faMotorcycle,
  faRoute,
  faSackDollar,
  faShieldHalved,
  faTruckFast,
} from '@fortawesome/free-solid-svg-icons'
import { photo } from '@/mocks/images'
import { useAuthStore } from '@/stores/auth'
import BaseBadge from '@/components/ui/BaseBadge.vue'
import BaseButton from '@/components/ui/BaseButton.vue'

const auth = useAuthStore()
const router = useRouter()

const step = ref(1)
const submitted = ref(false)
const errors = ref<Record<string, string>>({})
const entering = ref(false)

const form = ref({
  name: '',
  email: '',
  phone: '',
  city: '',
  state: 'SP',
  vehicle: 'Moto' as 'Moto' | 'Bicicleta' | 'Carro',
  plate: '',
  radius: 25,
  windows: ['08:00–12:00', '13:00–18:00'] as string[],
  cnh: false,
  background: false,
  terms: false,
  notes: '',
})

const vehicles = [
  {
    value: 'Moto' as const,
    label: 'Moto',
    text: 'Mais agilidade em ruas e avenidas.',
    icon: faMotorcycle,
  },
  {
    value: 'Bicicleta' as const,
    label: 'Bicicleta',
    text: 'Ideal para entregas curtas e ecológicas.',
    icon: faBicycle,
  },
  {
    value: 'Carro' as const,
    label: 'Carro',
    text: 'Maior capacidade para pedidos grandes.',
    icon: faCar,
  },
]

const windows = [
  { id: '08:00–12:00', label: 'Manhã', hint: '8h às 12h' },
  { id: '13:00–18:00', label: 'Tarde', hint: '13h às 18h' },
  { id: '18:00–21:00', label: 'Noite', hint: '18h às 21h' },
]

const steps = [
  { id: 1, label: 'Seus dados' },
  { id: 2, label: 'Veículo' },
  { id: 3, label: 'Documentos' },
]

const progress = computed(() => ((step.value - 1) / (steps.length - 1)) * 100)

const digits = (value: string) => value.replace(/\D/g, '')

function maskPhone(event: Event) {
  const value = digits((event.target as HTMLInputElement).value).slice(0, 11)
  form.value.phone = value
    .replace(/^(\d{2})(\d)/, '($1) $2')
    .replace(/(\d{5})(\d{1,4})$/, '$1-$2')
}

function toggleWindow(value: string) {
  form.value.windows = form.value.windows.includes(value)
    ? form.value.windows.filter((entry) => entry !== value)
    : [...form.value.windows, value]
}

function validateStepOne() {
  const next: Record<string, string> = {}
  if (form.value.name.trim().length < 3) next.name = 'Informe seu nome completo.'
  if (!/^\S+@\S+\.\S+$/.test(form.value.email)) next.email = 'Informe um e-mail válido.'
  if (digits(form.value.phone).length < 10) next.phone = 'Informe um telefone com DDD.'
  if (!form.value.city.trim()) next.city = 'Informe a cidade onde você roda.'
  errors.value = next
  return Object.keys(next).length === 0
}

function validateStepTwo() {
  const next: Record<string, string> = {}
  if (form.value.vehicle !== 'Bicicleta' && !form.value.plate.trim()) {
    next.plate = 'Informe a placa do veículo.'
  }
  if (!form.value.windows.length) next.windows = 'Escolha pelo menos uma janela de disponibilidade.'
  errors.value = next
  return Object.keys(next).length === 0
}

function validateStepThree() {
  const next: Record<string, string> = {}
  if (!form.value.cnh) next.cnh = 'Confirme que possui CNH ou autorização para dirigir.'
  if (!form.value.background) next.background = 'Autorize a verificação de antecedentes.'
  if (!form.value.terms) next.terms = 'Aceite os termos de parceria.'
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
  if (!validateStepOne() || !validateStepTwo() || !validateStepThree()) {
    step.value = !validateStepOne() ? 1 : !validateStepTwo() ? 2 : 3
    return
  }
  submitted.value = true
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

async function enterDemo() {
  entering.value = true
  const ok = await auth.login('entregador@horadafeira.test', 'demo123')
  entering.value = false
  if (ok) router.push('/entregador')
}
</script>

<template>
  <div>
    <section class="bg-brand-900 py-12 text-white lg:py-16">
      <div class="container-page grid items-center gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <BaseBadge tone="inverse">
            <font-awesome-icon :icon="faTruckFast" />
            Seja entregador parceiro
          </BaseBadge>
          <h1 class="mt-4 max-w-2xl text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
            Faça entregas na sua região e ganhe por corrida
          </h1>
          <p class="mt-3 max-w-2xl text-sm leading-relaxed text-brand-100 sm:text-base">
            Escolha seus horários, use sua moto, bike ou carro e conecte a colheita fresca de
            produtores locais a quem está perto. Sem mensalidade nesta demonstração.
          </p>
          <div class="mt-6 flex flex-wrap gap-3 text-xs text-brand-100">
            <span class="inline-flex items-center gap-2 rounded-full bg-brand-800/70 px-3 py-1.5">
              <font-awesome-icon :icon="faSackDollar" /> Repasse por corrida
            </span>
            <span class="inline-flex items-center gap-2 rounded-full bg-brand-800/70 px-3 py-1.5">
              <font-awesome-icon :icon="faClock" /> Horários flexíveis
            </span>
            <span class="inline-flex items-center gap-2 rounded-full bg-brand-800/70 px-3 py-1.5">
              <font-awesome-icon :icon="faShieldHalved" /> Seguro de entrega
            </span>
          </div>
        </div>
        <div class="hidden overflow-hidden rounded-[1.75rem] border border-brand-800 shadow-lift lg:block">
          <img
            :src="photo('market2', 1000)"
            alt="Rua de feira com barracas de produtores locais"
            class="aspect-4/3 w-full object-cover"
          />
        </div>
      </div>
    </section>

    <div class="container-page py-10 lg:py-14">
      <div class="mx-auto max-w-3xl">
        <div
          v-if="submitted"
          class="rounded-[1.75rem] border border-brand-100 bg-white p-8 text-center shadow-soft"
        >
          <span class="mx-auto grid h-16 w-16 place-items-center rounded-full bg-brand-600 text-2xl text-white">
            <font-awesome-icon :icon="faCircleCheck" />
          </span>
          <h2 class="mt-4 text-2xl font-extrabold tracking-tight text-gray-900">
            Cadastro enviado para análise
          </h2>
          <p class="mx-auto mt-2 max-w-md text-sm leading-relaxed text-gray-600">
            Obrigado, {{ form.name.split(' ')[0] }}! Vamos verificar seus documentos e liberar
            corridas na região de <strong class="text-gray-900">{{ form.city }}</strong>. O retorno
            chega pelo e-mail {{ form.email }} em até 2 dias úteis.
          </p>

          <div class="mt-6 rounded-card border border-brand-100 bg-brand-50/60 p-5 text-left">
            <p class="text-xs font-semibold uppercase tracking-wide text-brand-700">Próximos passos</p>
            <ol class="mt-3 space-y-2 text-sm text-gray-700">
              <li class="flex gap-2">
                <span class="font-bold text-brand-700">1.</span>
                Verificação de CNH e antecedentes.
              </li>
              <li class="flex gap-2">
                <span class="font-bold text-brand-700">2.</span>
                Liberação do perfil e das janelas de disponibilidade.
              </li>
              <li class="flex gap-2">
                <span class="font-bold text-brand-700">3.</span>
                Primeiras corridas na sua região.
              </li>
            </ol>
          </div>

          <p class="mt-5 text-xs text-gray-500">
            Protótipo de frontend: nenhuma candidatura é enviada para servidores.
          </p>

          <div class="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              class="inline-flex h-11 items-center gap-2 rounded-full bg-brand-600 px-5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-70"
              :disabled="entering"
              @click="enterDemo"
            >
              <font-awesome-icon :icon="faRoute" />
              {{ entering ? 'Entrando…' : 'Entrar na conta demo' }}
            </button>
            <RouterLink
              to="/"
              class="inline-flex h-11 items-center rounded-full border border-gray-200 px-5 text-sm font-semibold text-gray-700 hover:border-brand-300"
            >
              Voltar ao início
            </RouterLink>
          </div>
        </div>

        <div v-else class="rounded-[1.75rem] border border-gray-100 bg-white p-6 shadow-soft sm:p-8">
          <div class="flex items-center justify-between gap-3">
            <div>
              <h2 class="text-xl font-bold text-gray-900">Cadastro de entregador</h2>
              <p class="text-sm text-gray-600">Etapa {{ step }} de {{ steps.length }}</p>
            </div>
            <BaseBadge tone="neutral">Leva ~3 min</BaseBadge>
          </div>

          <div class="mt-4 flex items-center gap-2" aria-hidden="true">
            <div v-for="item in steps" :key="item.id" class="flex flex-1 items-center gap-2">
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
              <span
                class="hidden text-xs font-medium sm:block"
                :class="step >= item.id ? 'text-gray-900' : 'text-gray-400'"
              >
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

          <div class="mt-2 h-1 overflow-hidden rounded-full bg-gray-100 sm:hidden">
            <div class="h-full bg-brand-500 transition-all" :style="{ width: `${progress}%` }" />
          </div>

          <!-- Etapa 1 -->
          <div v-if="step === 1" class="mt-6 grid gap-4 sm:grid-cols-2">
            <div class="sm:col-span-2">
              <label for="ent-nome" class="text-sm font-medium text-gray-800">Nome completo</label>
              <input
                id="ent-nome"
                v-model="form.name"
                type="text"
                autocomplete="name"
                class="mt-1 h-11 w-full rounded-xl border border-gray-200 px-3 text-sm outline-none focus:border-brand-400"
                placeholder="Como podemos te chamar?"
              />
              <p v-if="errors.name" class="mt-1 text-xs text-tomato-600">{{ errors.name }}</p>
            </div>
            <div>
              <label for="ent-email" class="text-sm font-medium text-gray-800">E-mail</label>
              <input
                id="ent-email"
                v-model="form.email"
                type="email"
                autocomplete="email"
                class="mt-1 h-11 w-full rounded-xl border border-gray-200 px-3 text-sm outline-none focus:border-brand-400"
                placeholder="voce@exemplo.com"
              />
              <p v-if="errors.email" class="mt-1 text-xs text-tomato-600">{{ errors.email }}</p>
            </div>
            <div>
              <label for="ent-telefone" class="text-sm font-medium text-gray-800">Telefone / WhatsApp</label>
              <input
                id="ent-telefone"
                :value="form.phone"
                type="tel"
                autocomplete="tel"
                class="mt-1 h-11 w-full rounded-xl border border-gray-200 px-3 text-sm outline-none focus:border-brand-400"
                placeholder="(11) 90000-0000"
                @input="maskPhone"
              />
              <p v-if="errors.phone" class="mt-1 text-xs text-tomato-600">{{ errors.phone }}</p>
            </div>
            <div>
              <label for="ent-cidade" class="text-sm font-medium text-gray-800">Cidade</label>
              <input
                id="ent-cidade"
                v-model="form.city"
                type="text"
                class="mt-1 h-11 w-full rounded-xl border border-gray-200 px-3 text-sm outline-none focus:border-brand-400"
                placeholder="São Paulo"
              />
              <p v-if="errors.city" class="mt-1 text-xs text-tomato-600">{{ errors.city }}</p>
            </div>
            <div>
              <label for="ent-uf" class="text-sm font-medium text-gray-800">UF</label>
              <input
                id="ent-uf"
                v-model="form.state"
                type="text"
                maxlength="2"
                class="mt-1 h-11 w-full rounded-xl border border-gray-200 px-3 text-sm uppercase outline-none focus:border-brand-400"
              />
            </div>
          </div>

          <!-- Etapa 2 -->
          <div v-else-if="step === 2" class="mt-6 space-y-5">
            <fieldset>
              <legend class="text-sm font-medium text-gray-800">Qual veículo você vai usar?</legend>
              <div class="mt-2 grid gap-2 sm:grid-cols-3">
                <label
                  v-for="vehicle in vehicles"
                  :key="vehicle.value"
                  class="flex cursor-pointer flex-col gap-1 rounded-xl border p-3 text-sm"
                  :class="form.vehicle === vehicle.value ? 'border-brand-400 bg-brand-50' : 'border-gray-200'"
                >
                  <input v-model="form.vehicle" type="radio" :value="vehicle.value" class="sr-only" />
                  <span class="flex items-center gap-2 font-semibold text-gray-900">
                    <font-awesome-icon :icon="vehicle.icon" class="text-brand-600" />
                    {{ vehicle.label }}
                  </span>
                  <span class="text-xs leading-relaxed text-gray-600">{{ vehicle.text }}</span>
                </label>
              </div>
            </fieldset>

            <div class="grid gap-4 sm:grid-cols-2">
              <div v-if="form.vehicle !== 'Bicicleta'">
                <label for="ent-placa" class="text-sm font-medium text-gray-800">Placa do veículo</label>
                <input
                  id="ent-placa"
                  v-model="form.plate"
                  type="text"
                  class="mt-1 h-11 w-full rounded-xl border border-gray-200 px-3 text-sm uppercase outline-none focus:border-brand-400"
                  placeholder="ABC-1D23"
                />
                <p v-if="errors.plate" class="mt-1 text-xs text-tomato-600">{{ errors.plate }}</p>
              </div>
              <div class="sm:col-span-1">
                <label for="ent-raio" class="flex items-center justify-between text-sm font-medium text-gray-800">
                  Raio de atuação
                  <span class="font-semibold text-brand-700">{{ form.radius }} km</span>
                </label>
                <input
                  id="ent-raio"
                  v-model.number="form.radius"
                  type="range"
                  min="5"
                  max="50"
                  step="5"
                  class="mt-3 w-full accent-brand-600"
                />
              </div>
            </div>

            <fieldset>
              <legend class="text-sm font-medium text-gray-800">Quando você pode rodar?</legend>
              <div class="mt-2 grid gap-2 sm:grid-cols-3">
                <button
                  v-for="window in windows"
                  :key="window.id"
                  type="button"
                  class="rounded-xl border p-3 text-left transition"
                  :class="
                    form.windows.includes(window.id)
                      ? 'border-brand-400 bg-brand-50'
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
                  <span class="block text-xs text-gray-500">{{ window.hint }}</span>
                </button>
              </div>
              <p v-if="errors.windows" class="mt-1 text-xs text-tomato-600">{{ errors.windows }}</p>
            </fieldset>
          </div>

          <!-- Etapa 3 -->
          <div v-else class="mt-6 space-y-5">
            <div class="flex items-center gap-2">
              <span class="grid h-9 w-9 place-items-center rounded-full bg-brand-50 text-brand-700">
                <font-awesome-icon :icon="faIdCard" />
              </span>
              <div>
                <p class="text-sm font-bold text-gray-900">Documentos e verificação</p>
                <p class="text-xs text-gray-500">Tudo simulado neste protótipo.</p>
              </div>
            </div>

            <div class="space-y-2">
              <label class="flex items-start gap-2 rounded-xl border border-gray-200 p-3 text-sm">
                <input v-model="form.cnh" type="checkbox" class="mt-0.5 h-4 w-4 accent-brand-600" />
                <span>
                  <span class="font-medium text-gray-900">Tenho CNH válida</span>
                  <span class="block text-xs text-gray-500">Obrigatória para moto e carro.</span>
                </span>
              </label>
              <p v-if="errors.cnh" class="text-xs text-tomato-600">{{ errors.cnh }}</p>

              <label class="flex items-start gap-2 rounded-xl border border-gray-200 p-3 text-sm">
                <input v-model="form.background" type="checkbox" class="mt-0.5 h-4 w-4 accent-brand-600" />
                <span>
                  <span class="font-medium text-gray-900">Autorizo a verificação de antecedentes</span>
                  <span class="block text-xs text-gray-500">Consulta simulada, sem envio de dados.</span>
                </span>
              </label>
              <p v-if="errors.background" class="text-xs text-tomato-600">{{ errors.background }}</p>

              <label class="flex items-start gap-2 rounded-xl border border-gray-200 p-3 text-sm">
                <input v-model="form.terms" type="checkbox" class="mt-0.5 h-4 w-4 accent-brand-600" />
                <span>
                  <span class="font-medium text-gray-900">Aceito os termos de parceria</span>
                  <span class="block text-xs text-gray-500">
                    Regras de corrida, repasse e segurança da entrega.
                  </span>
                </span>
              </label>
              <p v-if="errors.terms" class="text-xs text-tomato-600">{{ errors.terms }}</p>
            </div>

            <div>
              <label for="ent-obs" class="text-sm font-medium text-gray-800">Observações (opcional)</label>
              <textarea
                id="ent-obs"
                v-model="form.notes"
                rows="3"
                class="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none focus:border-brand-400"
                placeholder="Horários preferidos, região de atuação, experiência..."
              />
            </div>

            <div class="rounded-card border border-brand-100 bg-brand-50/60 p-4 text-sm">
              <p class="text-xs font-semibold uppercase tracking-wide text-brand-700">Revisão</p>
              <dl class="mt-2 grid gap-1.5 sm:grid-cols-2">
                <div>
                  <dt class="inline text-gray-500">Entregador:</dt>
                  <dd class="inline text-gray-900">{{ form.name || '—' }}</dd>
                </div>
                <div>
                  <dt class="inline text-gray-500">Cidade:</dt>
                  <dd class="inline text-gray-900">{{ form.city || '—' }} — {{ form.state }}</dd>
                </div>
                <div>
                  <dt class="inline text-gray-500">Veículo:</dt>
                  <dd class="inline text-gray-900">{{ form.vehicle }}</dd>
                </div>
                <div>
                  <dt class="inline text-gray-500">Disponibilidade:</dt>
                  <dd class="inline text-gray-900">{{ form.windows.length }} janelas</dd>
                </div>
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
              Enviar cadastro
            </BaseButton>
          </div>
        </div>

        <p class="mt-6 text-center text-xs leading-relaxed text-gray-500">
          Protótipo de frontend: nenhum documento é enviado para servidores.
        </p>
      </div>
    </div>
  </div>
</template>
