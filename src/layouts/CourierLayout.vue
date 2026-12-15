<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, RouterView, useRoute } from 'vue-router'
import {
  faChartLine,
  faMotorcycle,
  faSackDollar,
  faUserPen,
} from '@fortawesome/free-solid-svg-icons'
import { useCourierStore } from '@/stores/courier'
import BaseBadge from '@/components/ui/BaseBadge.vue'
import ThemeToggle from '@/components/ui/ThemeToggle.vue'

const route = useRoute()
const store = useCourierStore()

const profile = computed(() => store.profile)

const links = [
  { label: 'Painel', to: '/entregador', icon: faChartLine, exact: true },
  { label: 'Ganhos', to: '/entregador/ganhos', icon: faSackDollar },
  { label: 'Perfil', to: '/entregador/perfil', icon: faUserPen },
]

function isActive(link: { to: string; exact?: boolean }) {
  return link.exact ? route.path === link.to : route.path.startsWith(link.to)
}
</script>

<template>
  <div class="bg-gray-50">
    <div class="container-page py-6 lg:py-8">
      <div class="flex flex-wrap items-end justify-between gap-4">
        <div>
          <BaseBadge tone="inverse">
            <font-awesome-icon :icon="faMotorcycle" />
            Entregador · demonstração
          </BaseBadge>
          <h1 class="mt-3 text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
            {{ profile.name }}
          </h1>
          <p class="mt-1 text-sm text-gray-600">
            {{ profile.vehicle }} · {{ profile.plate }} · {{ profile.city }}, {{ profile.state }}
          </p>
        </div>

        <div class="flex items-center gap-2">
          <button
            type="button"
            role="switch"
            :aria-checked="profile.available"
            class="inline-flex items-center gap-2 rounded-full border px-3 py-2 text-sm font-semibold transition"
            :class="
              profile.available
                ? 'border-brand-200 bg-brand-50 text-brand-800'
                : 'border-gray-200 bg-white text-gray-600'
            "
            @click="store.setAvailable(!profile.available)"
          >
            <span
              class="relative h-5 w-9 rounded-full transition-colors"
              :class="profile.available ? 'bg-brand-600' : 'bg-gray-300'"
              aria-hidden="true"
            >
              <span
                class="absolute top-0.5 h-4 w-4 rounded-full bg-white keep-white transition-transform"
                :class="profile.available ? 'translate-x-[18px]' : 'translate-x-0.5'"
              />
            </span>
            {{ profile.available ? 'Disponível' : 'Offline' }}
          </button>
          <ThemeToggle />
        </div>
      </div>

      <div class="mt-6 grid gap-6 lg:grid-cols-[210px_1fr]">
        <aside class="h-max min-w-0 lg:sticky lg:top-24">
          <nav
            class="flex gap-1 overflow-x-auto rounded-card border border-gray-100 bg-white p-2 shadow-soft lg:flex-col"
            aria-label="Navegação do entregador"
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
            </RouterLink>
          </nav>

          <p class="mt-3 hidden px-2 text-[11px] leading-relaxed text-gray-500 lg:block">
            Corridas e ganhos simulados neste navegador. Nenhuma localização real é usada.
          </p>
        </aside>

        <section class="min-w-0" aria-label="Conteúdo do painel do entregador">
          <RouterView />
        </section>
      </div>
    </div>
  </div>
</template>
