<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import {
  faBars,
  faBell,
  faCartShopping,
  faChevronDown,
  faChevronRight,
  faGear,
  faMagnifyingGlass,
  faMotorcycle,
  faRightFromBracket,
  faUser,
  faXmark,
} from '@fortawesome/free-solid-svg-icons'
import logoMark from '@/assets/brand/logo-mark.svg'
import { useAuthStore } from '@/stores/auth'
import { useCartStore } from '@/stores/cart'
import { useNotificationsStore } from '@/stores/notifications'
import type { AppNotification } from '@/stores/notifications'
import { initials } from '@/services/format'

const route = useRoute()
const router = useRouter()
const cart = useCartStore()
const auth = useAuthStore()
const notifications = useNotificationsStore()

const query = ref('')
const mobileOpen = ref(false)
const userMenu = ref(false)
const bellMenu = ref(false)

const links = [
  { label: 'Mercado', to: '/mercado' },
  { label: 'Cestas', to: '/cestas' },
  { label: 'Produtores', to: '/#produtores' },
  { label: 'Como funciona', to: '/#como-funciona' },
]

function submitSearch() {
  if (!query.value.trim()) return
  router.push({ name: 'mercado', query: { q: query.value.trim() } })
  mobileOpen.value = false
}

function logout() {
  auth.logout()
  userMenu.value = false
  router.push('/')
}

function openNotification(item: AppNotification) {
  notifications.markRead(item.id)
  bellMenu.value = false
  if (item.to) router.push(item.to)
}

function onDocumentClick(event: MouseEvent) {
  const target = event.target as HTMLElement
  if (!target.closest('[data-menu]')) {
    userMenu.value = false
    bellMenu.value = false
  }
}

watch(
  () => route.fullPath,
  () => {
    mobileOpen.value = false
    userMenu.value = false
    bellMenu.value = false
  },
)

onMounted(() => document.addEventListener('click', onDocumentClick))
onBeforeUnmount(() => document.removeEventListener('click', onDocumentClick))
</script>

<template>
  <header class="sticky top-0 z-40 border-b border-gray-100 bg-white/90 backdrop-blur">
    <div class="container-page flex h-16 items-center gap-3 lg:h-20">
      <RouterLink to="/" class="flex shrink-0 items-center gap-2" aria-label="Hora da Feira, início">
        <img :src="logoMark" alt="" class="h-9 w-9 lg:h-10 lg:w-10" />
        <span class="text-lg font-extrabold tracking-tight text-brand-900 lg:text-xl">
          hora da <span class="text-brand-600">feira</span>
        </span>
      </RouterLink>

      <nav class="ml-4 hidden items-center gap-0.5 lg:flex" aria-label="Navegação principal">
        <RouterLink
          v-for="link in links"
          :key="link.label"
          :to="link.to"
          class="rounded-full px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-brand-50 hover:text-brand-800"
        >
          {{ link.label }}
        </RouterLink>
      </nav>

      <div class="ml-auto flex items-center gap-1 sm:gap-2">
        <form
          class="hidden items-center gap-2 rounded-full border border-gray-200 bg-gray-50 px-3 py-2 transition focus-within:border-brand-400 focus-within:bg-white md:flex"
          role="search"
          @submit.prevent="submitSearch"
        >
          <font-awesome-icon :icon="faMagnifyingGlass" class="text-sm text-gray-400" />
          <input
            v-model="query"
            type="search"
            placeholder="Buscar produtos"
            aria-label="Buscar produtos"
            class="w-32 bg-transparent text-sm outline-none placeholder:text-gray-400 lg:w-44"
          />
        </form>

        <div class="relative" data-menu>
          <button
            type="button"
            class="relative grid h-10 w-10 place-items-center rounded-full text-gray-600 transition hover:bg-gray-100"
            aria-label="Notificações"
            :aria-expanded="bellMenu"
            @click="bellMenu = !bellMenu"
          >
            <font-awesome-icon :icon="faBell" />
            <span
              v-if="notifications.unread"
              class="absolute right-1.5 top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-tomato-500 px-1 text-[10px] font-bold text-white"
            >
              {{ notifications.unread }}
            </span>
          </button>

          <div
            v-if="bellMenu"
            class="absolute right-0 top-full z-50 mt-2 w-80 overflow-hidden rounded-card border border-gray-100 bg-white shadow-lift"
          >
            <div class="flex items-center justify-between border-b border-gray-100 px-4 py-3">
              <p class="text-sm font-semibold">Notificações</p>
              <button
                v-if="notifications.unread"
                class="text-xs font-medium text-brand-700 hover:underline"
                @click="notifications.markAllRead()"
              >
                Marcar todas como lidas
              </button>
            </div>
            <ul class="max-h-80 divide-y divide-gray-50 overflow-y-auto">
              <li v-for="item in notifications.sorted" :key="item.id">
                <button
                  type="button"
                  class="flex w-full gap-3 px-4 py-3 text-left transition hover:bg-gray-50"
                  :class="item.read ? 'opacity-60' : 'bg-brand-50/40'"
                  @click="openNotification(item)"
                >
                  <span class="mt-1.5 h-2 w-2 shrink-0 rounded-full" :class="item.read ? 'bg-gray-300' : 'bg-tomato-500'" />
                  <span class="min-w-0">
                    <span class="block text-sm font-medium text-gray-900">{{ item.title }}</span>
                    <span class="mt-0.5 block text-xs leading-relaxed text-gray-600">{{ item.body }}</span>
                    <span class="mt-1 block text-[11px] text-gray-400">{{ item.time }}</span>
                  </span>
                </button>
              </li>
            </ul>
            <RouterLink
              to="/notificacoes"
              class="flex items-center justify-between border-t border-gray-100 px-4 py-3 text-xs font-semibold text-brand-700 hover:bg-brand-50"
              @click="bellMenu = false"
            >
              Ver todas as notificações
              <font-awesome-icon :icon="faChevronRight" class="text-[10px]" />
            </RouterLink>
          </div>
        </div>

        <RouterLink
          to="/carrinho"
          class="relative grid h-10 w-10 place-items-center rounded-full text-gray-600 transition hover:bg-gray-100"
          aria-label="Carrinho"
        >
          <font-awesome-icon :icon="faCartShopping" />
          <span
            v-if="cart.count"
            class="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-brand-600 px-1 text-[10px] font-bold text-white"
          >
            {{ cart.count }}
          </span>
        </RouterLink>

        <div v-if="auth.isLoggedIn" class="relative hidden sm:block" data-menu>
          <button
            type="button"
            class="flex items-center gap-2 rounded-full border border-gray-200 py-1 pl-1 pr-2.5 transition hover:border-brand-300"
            :aria-expanded="userMenu"
            @click="userMenu = !userMenu"
          >
            <span class="grid h-8 w-8 place-items-center rounded-full bg-brand-100 text-xs font-bold text-brand-800">
              {{ initials(auth.user!.name) }}
            </span>
            <span class="text-sm font-medium text-gray-700">{{ auth.firstName }}</span>
            <font-awesome-icon :icon="faChevronDown" class="text-[10px] text-gray-400" />
          </button>

          <div
            v-if="userMenu"
            class="absolute right-0 top-full z-50 mt-2 w-56 overflow-hidden rounded-card border border-gray-100 bg-white p-1 shadow-lift"
          >
            <p class="px-3 py-2 text-xs text-gray-500">{{ auth.user!.email }}</p>
            <RouterLink
              :to="{ name: 'conta' }"
              class="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
              @click="userMenu = false"
            >
              <font-awesome-icon :icon="faUser" class="text-xs" />
              Minha conta
            </RouterLink>
            <RouterLink
              to="/conta/assinatura"
              class="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
              @click="userMenu = false"
            >
              <font-awesome-icon :icon="faCartShopping" class="text-xs" />
              Minhas assinaturas
            </RouterLink>
            <RouterLink
              to="/notificacoes"
              class="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
              @click="userMenu = false"
            >
              <font-awesome-icon :icon="faBell" class="text-xs" />
              Notificações
              <span
                v-if="notifications.unread"
                class="ml-auto grid h-5 min-w-5 place-items-center rounded-full bg-tomato-500 px-1 text-[10px] font-bold text-white"
              >
                {{ notifications.unread }}
              </span>
            </RouterLink>
            <RouterLink
              v-if="auth.user?.role === 'producer'"
              to="/produtor"
              class="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
              @click="userMenu = false"
            >
              <font-awesome-icon :icon="faChevronRight" class="text-[10px]" />
              Painel do produtor
            </RouterLink>
            <RouterLink
              v-if="auth.user?.role === 'courier'"
              to="/entregador"
              class="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
              @click="userMenu = false"
            >
              <font-awesome-icon :icon="faMotorcycle" class="text-xs" />
              Painel do entregador
            </RouterLink>
            <RouterLink
              v-if="auth.user?.role === 'admin'"
              to="/admin"
              class="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
              @click="userMenu = false"
            >
              <font-awesome-icon :icon="faGear" class="text-xs" />
              Central administrativa
            </RouterLink>
            <div class="my-1 border-t border-gray-100" />
            <button
              class="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
              @click="logout"
            >
              <font-awesome-icon :icon="faRightFromBracket" />
              Sair
            </button>
          </div>
        </div>

        <RouterLink
          v-else
          to="/entrar"
          class="hidden items-center gap-2 rounded-full border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-700 transition hover:border-brand-300 hover:text-brand-800 sm:flex"
        >
          <font-awesome-icon :icon="faUser" class="text-xs" />
          Entrar
        </RouterLink>

        <button
          type="button"
          class="grid h-10 w-10 place-items-center rounded-full text-gray-700 transition hover:bg-gray-100 lg:hidden"
          :aria-label="mobileOpen ? 'Fechar menu' : 'Abrir menu'"
          :aria-expanded="mobileOpen"
          @click="mobileOpen = !mobileOpen"
        >
          <font-awesome-icon :icon="mobileOpen ? faXmark : faBars" />
        </button>
      </div>
    </div>

    <div v-if="mobileOpen" class="border-t border-gray-100 bg-white lg:hidden">
      <div class="container-page flex flex-col gap-1 py-4">
        <form
          class="mb-2 flex items-center gap-2 rounded-full border border-gray-200 bg-gray-50 px-4 py-2.5"
          role="search"
          @submit.prevent="submitSearch"
        >
          <font-awesome-icon :icon="faMagnifyingGlass" class="text-sm text-gray-400" />
          <input
            v-model="query"
            type="search"
            placeholder="Buscar produtos"
            aria-label="Buscar produtos"
            class="w-full bg-transparent text-sm outline-none"
          />
        </form>
        <RouterLink
          v-for="link in links"
          :key="link.label"
          :to="link.to"
          class="rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 hover:bg-brand-50"
        >
          {{ link.label }}
        </RouterLink>
        <RouterLink
          v-if="!auth.isLoggedIn"
          to="/entrar"
          class="mt-1 rounded-full bg-brand-600 px-4 py-2.5 text-center text-sm font-semibold text-white"
        >
          Entrar
        </RouterLink>
        <button
          v-else
          class="mt-1 rounded-full border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700"
          @click="logout"
        >
          Sair ({{ auth.firstName }})
        </button>
      </div>
    </div>
  </header>
</template>
