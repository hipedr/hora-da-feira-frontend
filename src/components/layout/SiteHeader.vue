<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core'
import {
  faBars,
  faBell,
  faCartShopping,
  faChartLine,
  faChevronDown,
  faChevronRight,
  faMagnifyingGlass,
  faMotorcycle,
  faReceipt,
  faRightFromBracket,
  faStore,
  faTableColumns,
  faUser,
  faXmark,
} from '@fortawesome/free-solid-svg-icons'
import logoMark from '@/assets/brand/logo-mark.svg'
import { useAuthStore } from '@/stores/auth'
import { useCartStore } from '@/stores/cart'
import { useNotificationsStore } from '@/stores/notifications'
import type { AppNotification } from '@/stores/notifications'
import { initials } from '@/services/format'
import ThemeToggle from '@/components/ui/ThemeToggle.vue'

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

interface AreaLink {
  label: string
  description: string
  to: string
  icon: IconDefinition
  exact?: boolean
}

const accountLinks = [
  { label: 'Minha conta', to: '/conta', icon: faUser, description: 'Pedidos, endereços e dados' },
  { label: 'Minhas assinaturas', to: '/conta/assinatura', icon: faReceipt, description: 'Cestas semanais' },
  { label: 'Notificações', to: '/notificacoes', icon: faBell, description: 'Avisos sobre pedidos e entregas' },
]

const areaLinks = computed<AreaLink[]>(() => {
  switch (auth.user?.role) {
    case 'producer':
      return [
        {
          label: 'Loja',
          description: 'Seus produtos e cestas',
          to: '/produtor/produtos',
          icon: faStore,
        },
        {
          label: 'Vendas',
          description: 'Pedidos, faturamento e repasses',
          to: '/produtor',
          icon: faChartLine,
          exact: true,
        },
      ]
    case 'courier':
      return [
        {
          label: 'Entregas',
          description: 'Corridas, ganhos e perfil',
          to: '/entregador',
          icon: faMotorcycle,
        },
      ]
    case 'admin':
      return [
        {
          label: 'Dashboard',
          description: 'Visão geral da operação',
          to: '/admin',
          icon: faTableColumns,
        },
      ]
    default:
      return []
  }
})

const areaTitle = computed(() => {
  switch (auth.user?.role) {
    case 'producer':
      return 'Área do produtor'
    case 'courier':
      return 'Área do entregador'
    case 'admin':
      return 'Área administrativa'
    default:
      return ''
  }
})

const cartLabel = computed(() =>
  cart.count ? `Carrinho, ${cart.count} ${cart.count === 1 ? 'item' : 'itens'}` : 'Carrinho, vazio',
)

function submitSearch() {
  if (!query.value.trim()) return
  router.push({ name: 'mercado', query: { q: query.value.trim() } })
  mobileOpen.value = false
}

function logout() {
  auth.logout()
  userMenu.value = false
  mobileOpen.value = false
  router.push('/')
}

function openNotification(item: AppNotification) {
  notifications.markRead(item.id)
  bellMenu.value = false
  if (item.to) router.push(item.to)
}

function closeMenus() {
  userMenu.value = false
  bellMenu.value = false
}

function onDocumentClick(event: MouseEvent) {
  const target = event.target as HTMLElement
  if (!target.closest('[data-menu]')) closeMenus()
}

function onKeydown(event: KeyboardEvent) {
  if (event.key !== 'Escape') return
  if (userMenu.value || bellMenu.value || mobileOpen.value) {
    event.preventDefault()
    closeMenus()
    mobileOpen.value = false
  }
}

watch(
  () => route.fullPath,
  () => {
    mobileOpen.value = false
    closeMenus()
  },
)

onMounted(() => {
  document.addEventListener('click', onDocumentClick)
  document.addEventListener('keydown', onKeydown)
})
onBeforeUnmount(() => {
  document.removeEventListener('click', onDocumentClick)
  document.removeEventListener('keydown', onKeydown)
})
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
          :key="link.to"
          :to="link.to"
          class="rounded-full px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-brand-50 hover:text-brand-800"
        >
          {{ link.label }}
        </RouterLink>
      </nav>

      <div class="ml-auto flex items-center gap-1 sm:gap-2">
        <form
          class="hidden items-center gap-2 rounded-full border border-gray-200 bg-gray-50 px-3 py-2 transition focus-within:border-brand-400 focus-within:bg-white focus-within:ring-2 focus-within:ring-brand-600/25 md:flex"
          role="search"
          @submit.prevent="submitSearch"
        >
          <font-awesome-icon :icon="faMagnifyingGlass" class="text-sm text-gray-500" />
          <input
            v-model="query"
            type="search"
            name="q"
            autocomplete="off"
            placeholder="Buscar produtos"
            aria-label="Buscar produtos"
            class="w-32 bg-transparent text-sm placeholder:text-gray-500 focus-visible:outline-none lg:w-44"
          />
        </form>

        <ThemeToggle />

        <div class="relative" data-menu>
          <button
            type="button"
            class="relative grid h-10 w-10 place-items-center rounded-full text-gray-600 transition hover:bg-gray-100"
            aria-label="Notificações"
            aria-haspopup="true"
            :aria-expanded="bellMenu"
            @click="bellMenu = !bellMenu"
          >
            <font-awesome-icon :icon="faBell" />
            <span
              v-if="notifications.unread"
              class="absolute right-1.5 top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-tomato-500 px-1 text-[10px] font-bold text-white"
              aria-hidden="true"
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
                type="button"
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
                  <span
                    class="mt-1.5 h-2 w-2 shrink-0 rounded-full"
                    :class="item.read ? 'bg-gray-300' : 'bg-tomato-500'"
                    aria-hidden="true"
                  />
                  <span class="min-w-0">
                    <span class="block text-sm font-medium text-gray-900">{{ item.title }}</span>
                    <span class="mt-0.5 block text-xs leading-relaxed text-gray-600">{{ item.body }}</span>
                    <span class="mt-1 block text-[11px] text-gray-500">{{ item.time }}</span>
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
          :aria-label="cartLabel"
        >
          <font-awesome-icon :icon="faCartShopping" />
          <span
            v-if="cart.count"
            class="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-brand-600 px-1 text-[10px] font-bold text-white"
            aria-hidden="true"
          >
            {{ cart.count }}
          </span>
        </RouterLink>

        <div v-if="auth.isLoggedIn" class="relative hidden sm:block" data-menu>
          <button
            type="button"
            class="flex items-center gap-2 rounded-full border border-gray-200 py-1 pl-1 pr-2.5 transition hover:border-brand-300"
            aria-haspopup="true"
            :aria-label="`Menu da conta de ${auth.user!.name}`"
            :aria-expanded="userMenu"
            @click="userMenu = !userMenu"
          >
            <span
              class="grid h-8 w-8 place-items-center rounded-full bg-brand-100 text-xs font-bold text-brand-800"
              aria-hidden="true"
            >
              {{ initials(auth.user!.name) }}
            </span>
            <span class="text-sm font-medium text-gray-700">{{ auth.firstName }}</span>
            <font-awesome-icon :icon="faChevronDown" class="text-[10px] text-gray-500" />
          </button>

          <div
            v-if="userMenu"
            class="absolute right-0 top-full z-50 mt-2 w-64 overflow-hidden rounded-card border border-gray-100 bg-white p-1 shadow-lift"
          >
            <p class="truncate px-3 py-2 text-xs text-gray-600">{{ auth.user!.email }}</p>

            <template v-if="areaLinks.length">
              <p class="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wide text-gray-500">
                {{ areaTitle }}
              </p>
              <RouterLink
                v-for="link in areaLinks"
                :key="link.to"
                :to="link.to"
                class="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-brand-800 hover:bg-brand-50"
                @click="userMenu = false"
              >
                <font-awesome-icon :icon="link.icon" class="text-xs" />
                {{ link.label }}
              </RouterLink>
              <div class="my-1 border-t border-gray-100" />
            </template>

            <RouterLink
              v-for="link in accountLinks"
              :key="link.to"
              :to="link.to"
              class="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
              @click="userMenu = false"
            >
              <font-awesome-icon :icon="link.icon" class="text-xs" />
              {{ link.label }}
              <span
                v-if="link.to === '/notificacoes' && notifications.unread"
                class="ml-auto grid h-5 min-w-5 place-items-center rounded-full bg-tomato-500 px-1 text-[10px] font-bold text-white"
              >
                {{ notifications.unread }}
              </span>
            </RouterLink>
            <div class="my-1 border-t border-gray-100" />
            <button
              type="button"
              class="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
              @click="logout"
            >
              <font-awesome-icon :icon="faRightFromBracket" class="text-xs" />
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
          aria-controls="menu-mobile"
          :aria-expanded="mobileOpen"
          @click="mobileOpen = !mobileOpen"
        >
          <font-awesome-icon :icon="mobileOpen ? faXmark : faBars" />
        </button>
      </div>
    </div>

    <div v-if="mobileOpen" id="menu-mobile" class="border-t border-gray-100 bg-white lg:hidden">
      <div class="container-page flex flex-col gap-1 py-4">
        <form
          class="mb-2 flex items-center gap-2 rounded-full border border-gray-200 bg-gray-50 px-4 py-2.5 focus-within:border-brand-400 focus-within:ring-2 focus-within:ring-brand-600/25"
          role="search"
          @submit.prevent="submitSearch"
        >
          <font-awesome-icon :icon="faMagnifyingGlass" class="text-sm text-gray-500" />
          <input
            v-model="query"
            type="search"
            name="q"
            autocomplete="off"
            placeholder="Buscar produtos"
            aria-label="Buscar produtos"
            class="w-full bg-transparent text-sm placeholder:text-gray-500 focus-visible:outline-none"
          />
        </form>

        <nav class="flex flex-col gap-1" aria-label="Menu principal">
          <div
            v-if="areaLinks.length"
            class="mb-2 rounded-card border border-brand-100 bg-brand-50/70 p-2"
          >
            <p class="px-2 pb-1 pt-1 text-[11px] font-semibold uppercase tracking-wide text-brand-800">
              {{ areaTitle }}
            </p>
            <RouterLink
              v-for="link in areaLinks"
              :key="link.to"
              :to="link.to"
              class="flex items-start gap-3 rounded-lg px-2 py-2 transition hover:bg-white"
              active-class="bg-white"
              @click="mobileOpen = false"
            >
              <span class="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white keep-white text-brand-700">
                <font-awesome-icon :icon="link.icon" class="text-sm" />
              </span>
              <span class="min-w-0">
                <span class="block text-sm font-semibold text-brand-900">{{ link.label }}</span>
                <span class="block text-xs leading-relaxed text-brand-800">{{ link.description }}</span>
              </span>
            </RouterLink>
          </div>

          <RouterLink
            v-for="link in links"
            :key="link.to"
            :to="link.to"
            class="rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 hover:bg-brand-50"
            @click="mobileOpen = false"
          >
            {{ link.label }}
          </RouterLink>

          <div class="my-2 flex items-center justify-between gap-3 rounded-lg border border-gray-100 px-3 py-2">
            <span class="text-sm font-medium text-gray-700">Aparência</span>
            <ThemeToggle />
          </div>

          <template v-if="auth.isLoggedIn">
            <div class="my-2 border-t border-gray-100" />
            <p class="truncate px-3 pb-1 text-[11px] font-semibold uppercase tracking-wide text-gray-500">
              {{ auth.user!.name }}
            </p>
            <RouterLink
              v-for="link in accountLinks"
              :key="link.to"
              :to="link.to"
              class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-gray-700 hover:bg-gray-50"
              active-class="bg-gray-50 text-brand-800"
              @click="mobileOpen = false"
            >
              <font-awesome-icon :icon="link.icon" class="text-xs text-gray-500" />
              {{ link.label }}
              <span
                v-if="link.to === '/notificacoes' && notifications.unread"
                class="ml-auto grid h-5 min-w-5 place-items-center rounded-full bg-tomato-500 px-1 text-[10px] font-bold text-white"
              >
                {{ notifications.unread }}
              </span>
            </RouterLink>
          </template>

          <RouterLink
            v-if="!auth.isLoggedIn"
            to="/entrar"
            class="mt-1 rounded-full bg-brand-600 px-4 py-2.5 text-center text-sm font-semibold text-white"
            @click="mobileOpen = false"
          >
            Entrar
          </RouterLink>
          <button
            v-else
            type="button"
            class="mt-2 flex items-center justify-center gap-2 rounded-full border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700"
            @click="logout"
          >
            <font-awesome-icon :icon="faRightFromBracket" class="text-xs" />
            Sair da conta
          </button>
        </nav>
      </div>
    </div>
  </header>
</template>
