<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, RouterView, useRoute } from 'vue-router'
import {
  faArrowUpRightFromSquare,
  faBoxOpen,
  faCalendarCheck,
  faChartLine,
  faClipboardList,
  faSeedling,
  faSackDollar,
  faTractor,
  faUserPen,
} from '@fortawesome/free-solid-svg-icons'
import { useAuthStore } from '@/stores/auth'
import { useProducerStore } from '@/stores/producer'
import BaseBadge from '@/components/ui/BaseBadge.vue'
import ThemeToggle from '@/components/ui/ThemeToggle.vue'

const route = useRoute()
const auth = useAuthStore()
const producerStore = useProducerStore()

const producer = computed(() => producerStore.producer)

const links = [
  { label: 'Painel', to: '/produtor', icon: faChartLine, exact: true },
  { label: 'Pedidos', to: '/produtor/pedidos', icon: faClipboardList },
  { label: 'Produtos', to: '/produtor/produtos', icon: faBoxOpen },
  { label: 'Cestas', to: '/produtor/cestas', icon: faSeedling },
  { label: 'Agenda', to: '/produtor/disponibilidade', icon: faCalendarCheck },
  { label: 'Ganhos', to: '/produtor/ganhos', icon: faSackDollar },
  { label: 'Perfil da fazenda', to: '/produtor/perfil', icon: faUserPen },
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
            <font-awesome-icon :icon="faTractor" />
            Painel do produtor · demonstração
          </BaseBadge>
          <h1 class="mt-3 text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
            {{ producer?.name ?? 'Minha propriedade' }}
          </h1>
          <p class="mt-1 text-sm text-gray-600">
            {{ auth.user?.name }} · {{ producer?.city }}, {{ producer?.state }}
          </p>
        </div>
        <div class="flex items-center gap-2">
          <RouterLink
            v-if="producer"
            :to="{ name: 'produtor', params: { slug: producer.slug } }"
            class="inline-flex h-10 items-center gap-2 rounded-full border border-brand-200 bg-white px-4 text-sm font-semibold text-brand-800 hover:border-brand-400"
          >
            <font-awesome-icon :icon="faArrowUpRightFromSquare" />
            Ver loja pública
          </RouterLink>
          <ThemeToggle />
        </div>
      </div>

      <div class="mt-6 grid gap-6 lg:grid-cols-[230px_1fr]">
        <aside class="h-max min-w-0 lg:sticky lg:top-24">
          <nav
            class="flex gap-1 overflow-x-auto rounded-card border border-gray-100 bg-white p-2 shadow-soft lg:flex-col"
            aria-label="Navegação do produtor"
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
                v-if="link.to === '/produtor/pedidos' && producerStore.queue.length"
                class="ml-auto rounded-full bg-tomato-500 px-2 py-0.5 text-[10px] font-bold text-white"
              >
                {{ producerStore.queue.length }}
              </span>
            </RouterLink>
          </nav>

          <p class="mt-3 hidden px-2 text-[11px] leading-relaxed text-gray-500 lg:block">
            Dados de demonstração salvos neste navegador. As alterações refletem no site.
          </p>
        </aside>

        <section class="min-w-0" aria-label="Conteúdo do painel do produtor">
          <RouterView />
        </section>
      </div>
    </div>
  </div>
</template>
