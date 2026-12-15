<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import {
  faCheck,
  faEnvelope,
  faLeaf,
  faLock,
  faSeedling,
  faUser,
  faWandMagicSparkles,
} from '@fortawesome/free-solid-svg-icons'
import { useAuthStore } from '@/stores/auth'
import { fakeAccount } from '@/services/fakeData'
import { photo } from '@/mocks/images'
import logoMark from '@/assets/brand/logo-mark.svg'
import BaseButton from '@/components/ui/BaseButton.vue'

const auth = useAuthStore()
const router = useRouter()

const form = ref({
  name: '',
  email: '',
  password: '',
  confirm: '',
  terms: false,
})
const errors = ref<Record<string, string>>({})
const submitting = ref(false)
const exampleFilled = ref(false)
let exampleTimer: number | undefined

onBeforeUnmount(() => window.clearTimeout(exampleTimer))

function fillExample() {
  const account = fakeAccount()
  form.value = {
    name: account.name,
    email: account.email,
    password: account.password,
    confirm: account.password,
    terms: true,
  }
  errors.value = {}
  exampleFilled.value = true
  window.clearTimeout(exampleTimer)
  exampleTimer = window.setTimeout(() => (exampleFilled.value = false), 5000)
}

function validate() {
  const next: Record<string, string> = {}
  if (form.value.name.trim().length < 3) next.name = 'Informe seu nome completo.'
  if (!/^\S+@\S+\.\S+$/.test(form.value.email)) next.email = 'Informe um e-mail válido.'
  if (form.value.password.length < 6) next.password = 'Use pelo menos 6 caracteres.'
  if (form.value.confirm !== form.value.password) next.confirm = 'As senhas não conferem.'
  if (!form.value.terms) next.terms = 'Aceite os termos para continuar.'
  errors.value = next
  return Object.keys(next).length === 0
}

async function submit() {
  if (!validate()) return
  submitting.value = true
  await new Promise((resolve) => setTimeout(resolve, 400))
  auth.register(form.value.name, form.value.email)
  submitting.value = false
  router.push({ name: 'conta' })
}
</script>

<template>
  <div class="container-page py-10 lg:py-16">
    <div class="mx-auto grid max-w-5xl overflow-hidden rounded-[1.75rem] border border-gray-100 bg-white shadow-soft lg:grid-cols-2">
      <div class="p-6 sm:p-10">
        <RouterLink to="/" class="inline-flex items-center gap-2">
          <img :src="logoMark" alt="" class="h-9 w-9" />
          <span class="text-lg font-extrabold tracking-tight text-brand-900">
            hora da <span class="text-brand-600">feira</span>
          </span>
        </RouterLink>

        <div class="mt-8 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 class="text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
              Crie sua conta
            </h1>
            <p class="mt-1 text-sm text-gray-600">
              Compre direto de produtores locais e acompanhe cada pedido.
            </p>
          </div>
          <button
            type="button"
            data-autofill
            class="inline-flex items-center gap-1.5 rounded-full border border-brand-200 px-3 py-1.5 text-xs font-semibold text-brand-800 transition hover:bg-brand-50"
            @click="fillExample"
          >
            <font-awesome-icon :icon="faWandMagicSparkles" />
            Preencher dados fictícios
          </button>
        </div>
        <p v-if="exampleFilled" class="mt-2 text-xs text-brand-700" role="status" aria-live="polite">
          Dados de exemplo preenchidos. Você pode editar qualquer campo.
        </p>

        <form class="mt-6 space-y-4" @submit.prevent="submit">
          <div>
            <label for="cad-nome" class="text-sm font-medium text-gray-800">Nome completo</label>
            <div class="mt-1 flex items-center gap-2 rounded-xl border border-gray-200 px-3 focus-within:border-brand-400">
              <font-awesome-icon :icon="faUser" class="text-gray-400" />
              <input
                id="cad-nome"
                v-model="form.name"
                type="text"
                autocomplete="name"
                class="h-11 w-full bg-transparent text-sm"
                placeholder="Como podemos te chamar?"
              />
            </div>
            <p v-if="errors.name" class="mt-1 text-xs text-tomato-600">{{ errors.name }}</p>
          </div>

          <div>
            <label for="cad-email" class="text-sm font-medium text-gray-800">E-mail</label>
            <div class="mt-1 flex items-center gap-2 rounded-xl border border-gray-200 px-3 focus-within:border-brand-400">
              <font-awesome-icon :icon="faEnvelope" class="text-gray-400" />
              <input
                id="cad-email"
                v-model="form.email"
                type="email"
                autocomplete="email"
                class="h-11 w-full bg-transparent text-sm"
                placeholder="voce@exemplo.com"
              />
            </div>
            <p v-if="errors.email" class="mt-1 text-xs text-tomato-600">{{ errors.email }}</p>
          </div>

          <div class="grid gap-4 sm:grid-cols-2">
            <div>
              <label for="cad-senha" class="text-sm font-medium text-gray-800">Senha</label>
              <div class="mt-1 flex items-center gap-2 rounded-xl border border-gray-200 px-3 focus-within:border-brand-400">
                <font-awesome-icon :icon="faLock" class="text-gray-400" />
                <input
                  id="cad-senha"
                  v-model="form.password"
                  type="password"
                  autocomplete="new-password"
                  class="h-11 w-full bg-transparent text-sm"
                  placeholder="mín. 6 caracteres"
                />
              </div>
              <p v-if="errors.password" class="mt-1 text-xs text-tomato-600">{{ errors.password }}</p>
            </div>
            <div>
              <label for="cad-confirmar" class="text-sm font-medium text-gray-800">Confirmar senha</label>
              <div class="mt-1 flex items-center gap-2 rounded-xl border border-gray-200 px-3 focus-within:border-brand-400">
                <font-awesome-icon :icon="faLock" class="text-gray-400" />
                <input
                  id="cad-confirmar"
                  v-model="form.confirm"
                  type="password"
                  autocomplete="new-password"
                  class="h-11 w-full bg-transparent text-sm"
                  placeholder="repita a senha"
                />
              </div>
              <p v-if="errors.confirm" class="mt-1 text-xs text-tomato-600">{{ errors.confirm }}</p>
            </div>
          </div>

          <label class="flex items-start gap-2 text-xs text-gray-600">
            <input v-model="form.terms" type="checkbox" class="mt-0.5 accent-brand-600" />
            <span>
              Aceito os termos de uso e a política de privacidade desta demonstração.
              Nenhum dado é enviado para servidores.
            </span>
          </label>
          <p v-if="errors.terms" class="text-xs text-tomato-600">{{ errors.terms }}</p>

          <BaseButton type="submit" size="lg" block :disabled="submitting">
            <font-awesome-icon :icon="submitting ? faSeedling : faCheck" />
            {{ submitting ? 'Criando conta...' : 'Criar conta' }}
          </BaseButton>
        </form>

        <p class="mt-5 text-center text-xs text-gray-500">
          Já tem conta?
          <RouterLink to="/entrar" class="font-semibold text-brand-700 hover:underline">
            Entrar
          </RouterLink>
        </p>
      </div>

      <div class="relative hidden lg:block">
        <img :src="photo('farmer', 1200)" alt="Produtora na horta" class="h-full w-full object-cover" />
        <div class="absolute inset-0 bg-linear-to-t from-brand-950/85 via-brand-900/20 to-transparent" />
        <div class="absolute inset-x-0 bottom-0 p-8 text-white">
          <p class="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur">
            <font-awesome-icon :icon="faLeaf" />
            Comida de verdade, de gente perto
          </p>
          <p class="mt-3 text-2xl font-bold leading-snug">
            “Cada cesta conta a história de quem plantou.”
          </p>
          <p class="mt-2 text-sm text-white/70">Hora da Feira · do produtor para a sua mesa</p>
        </div>
      </div>
    </div>
  </div>
</template>
