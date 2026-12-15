<script setup lang="ts">
import { RouterLink, RouterView, useRoute } from 'vue-router'
import {
  faArrowUpRightFromSquare,
  faChartPie,
  faClipboardList,
  faGear,
  faMotorcycle,
  faSeedling,
  faTags,
  faTractor,
  faUsers,
  faWallet,
} from '@fortawesome/free-solid-svg-icons'
import { useAdminStore } from '@/stores/admin'
import BaseBadge from '@/components/ui/BaseBadge.vue'
import ThemeToggle from '@/components/ui/ThemeToggle.vue'

const route = useRoute()
const store = useAdminStore()

const links = [
  { label: 'Visão geral', to: '/admin', icon: faChartPie, exact: true },
  { label: 'Produtores', to: '/admin/produtores', icon: faTractor, badge: store.pendingProducers },
  { label: 'Usuários', to: '/admin/usuarios', icon: faUsers },
  { label: 'Pedidos', to: '/admin/pedidos', icon: faClipboardList },
  { label: 'Entregadores', to: '/admin/entregadores', icon: faMotorcycle, badge: store.pendingCouriers },
  { label: 'Categorias', to: '/admin/categorias', icon: faTags },
  { label: 'Cestas', to: '/admin/cestas', icon: faSeedling },
  { label: 'Financeiro', to: '/admin/financeiro', icon: faWallet, badge: store.openDisputes },
  { label: 'Configurações', to: '/admin/configuracoes', icon: faGear },
]

function isActive(link: { to: string; exact?: boolean }) {
  return link.exact ? route.path === link.to : route.path.startsWith(link.to)
}
</script>

<template>
  <div class="bg-gray-50">
    <div class="container-page py-6 lg:py-8">
      <div class="flex flex-wrap items-end justify-between gap-3">
        <div>
          <BaseBadge tone="inverse">
            <font-awesome-icon :icon="faGear" />
            Admin · demonstração
          </BaseBadge>
          <h1 class="mt-3 text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
            Central de operações
          </h1>
          <p class="mt-1 text-sm text-gray-600">
            Equipe Hora da Feira · visão consolidada da plataforma
          </p>
        </div>
        <div class="flex items-center gap-2">
          <RouterLink
            to="/"
            class="inline-flex h-10 items-center gap-2 rounded-full border border-brand-200 bg-white px-4 text-sm font-semibold text-brand-800 hover:border-brand-400"
          >
            <font-awesome-icon :icon="faArrowUpRightFromSquare" />
            Ver o site
          </RouterLink>
          <ThemeToggle />
        </div>
      </div>

      <div class="mt-6 grid gap-6 lg:grid-cols-[230px_1fr]">
        <aside class="h-max min-w-0 lg:sticky lg:top-24">
          <nav
            class="flex gap-1 overflow-x-auto rounded-card border border-gray-100 bg-white p-2 shadow-soft lg:flex-col"
            aria-label="Navegação administrativa"
          >
            <RouterLink
              v-for="link in links"
              :key="link.to"
              :to="link.to"
              class="flex shrink-0 items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition lg:w-full"
              :class="
                isActive(link)
                  ? 'bg-brand-50 text-brand-800'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              "
            >
              <font-awesome-icon :icon="link.icon" class="text-xs" />
              {{ link.label }}
              <span
                v-if="link.badge"
                class="ml-auto rounded-full bg-tomato-500 px-2 py-0.5 text-[10px] font-bold text-white"
              >
                {{ link.badge }}
              </span>
            </RouterLink>
          </nav>

          <p class="mt-3 hidden px-2 text-[11px] leading-relaxed text-gray-500 lg:block">
            Dados de demonstração salvos neste navegador. Aprovações e ajustes refletem nas telas.
          </p>
        </aside>

        <section class="min-w-0" aria-label="Conteúdo administrativo">
          <RouterView />
        </section>
      </div>
    </div>
  </div>
</template>
