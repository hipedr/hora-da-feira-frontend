<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { faEnvelope, faLeaf, faLock, faSeedling } from '@fortawesome/free-solid-svg-icons'
import { useAuthStore } from '@/stores/auth'
import { photo } from '@/mocks/images'
import logoMark from '@/assets/brand/logo-mark.svg'
import BaseButton from '@/components/ui/BaseButton.vue'

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()

const email = ref('comprador@horadafeira.test')
const password = ref('demo123')
const showPassword = ref(false)

const demos = [
  { label: 'Comprador', email: 'comprador@horadafeira.test' },
  { label: 'Produtor', email: 'produtor@horadafeira.test' },
  { label: 'Entregador', email: 'entregador@horadafeira.test' },
  { label: 'Admin', email: 'admin@horadafeira.test' },
]

function fill(emailValue: string) {
  email.value = emailValue
  password.value = 'demo123'
}

async function submit() {
  const ok = await auth.login(email.value, password.value)
  if (!ok) return
  const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/'
  router.push(redirect)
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

        <h1 class="mt-8 text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">Bem-vindo de volta</h1>
        <p class="mt-1 text-sm text-gray-600">Entre para comprar, acompanhar pedidos e gerenciar suas cestas.</p>

        <form class="mt-6 space-y-4" @submit.prevent="submit">
          <div>
            <label for="email" class="text-sm font-medium text-gray-800">E-mail</label>
            <div class="mt-1 flex items-center gap-2 rounded-xl border border-gray-200 px-3 focus-within:border-brand-400">
              <font-awesome-icon :icon="faEnvelope" class="text-gray-400" />
              <input
                id="email"
                v-model="email"
                type="email"
                autocomplete="email"
                required
                class="h-11 w-full bg-transparent text-sm outline-none"
                placeholder="voce@exemplo.com"
              />
            </div>
          </div>

          <div>
            <div class="flex items-center justify-between">
              <label for="senha" class="text-sm font-medium text-gray-800">Senha</label>
              <button type="button" class="text-xs font-medium text-brand-700 hover:underline" @click="showPassword = !showPassword">
                {{ showPassword ? 'Ocultar' : 'Mostrar' }}
              </button>
            </div>
            <div class="mt-1 flex items-center gap-2 rounded-xl border border-gray-200 px-3 focus-within:border-brand-400">
              <font-awesome-icon :icon="faLock" class="text-gray-400" />
              <input
                id="senha"
                v-model="password"
                :type="showPassword ? 'text' : 'password'"
                autocomplete="current-password"
                required
                class="h-11 w-full bg-transparent text-sm outline-none"
                placeholder="••••••••"
              />
            </div>
          </div>

          <p v-if="auth.error" class="rounded-lg bg-tomato-50 px-3 py-2 text-sm text-tomato-700">
            {{ auth.error }}
          </p>

          <BaseButton type="submit" size="lg" block :disabled="auth.loading">
            {{ auth.loading ? 'Entrando...' : 'Entrar' }}
          </BaseButton>
        </form>

        <p class="mt-3 text-right text-xs">
          <RouterLink to="/recuperar-senha" class="font-medium text-brand-700 hover:underline">
            Esqueci minha senha
          </RouterLink>
        </p>

        <div class="mt-6 border-t border-gray-100 pt-4">
          <p class="text-xs font-semibold uppercase tracking-wide text-gray-500">Contas de demonstração · senha demo123</p>
          <div class="mt-2 grid grid-cols-2 gap-2">
            <button
              v-for="demo in demos"
              :key="demo.email"
              type="button"
              class="rounded-lg border border-gray-200 px-3 py-2 text-left text-xs text-gray-700 transition hover:border-brand-300 hover:bg-brand-50"
              @click="fill(demo.email)"
            >
              <span class="block font-semibold text-gray-900">{{ demo.label }}</span>
              <span class="block truncate text-[11px] text-gray-500">{{ demo.email }}</span>
            </button>
          </div>
        </div>

        <p class="mt-5 text-center text-xs text-gray-500">
          Ainda não tem conta?
          <RouterLink to="/cadastrar" class="font-semibold text-brand-700 hover:underline">
            Criar conta grátis
          </RouterLink>
        </p>
      </div>

      <div class="relative hidden lg:block">
        <img :src="photo('market2', 1200)" alt="Feira de produtos frescos" class="h-full w-full object-cover" />
        <div class="absolute inset-0 bg-linear-to-t from-brand-950/80 via-brand-900/20 to-transparent" />
        <div class="absolute inset-x-0 bottom-0 p-8 text-white">
          <p class="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur">
            <font-awesome-icon :icon="faSeedling" />
            Do produtor para a sua mesa
          </p>
          <p class="mt-3 text-2xl font-bold leading-snug">
            “A feira chegou em casa sem perder o cheiro de terra molhada.”
          </p>
          <p class="mt-2 text-sm text-white/70">Ana, compradora desde 2024</p>
        </div>
      </div>
    </div>

    <p class="mx-auto mt-6 flex max-w-md items-center justify-center gap-2 text-center text-xs text-gray-500">
      <font-awesome-icon :icon="faLeaf" class="text-brand-600" />
      Este é um protótipo de frontend: nenhum dado é enviado para servidores.
    </p>
  </div>
</template>
