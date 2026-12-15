<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { faLeaf, faSeedling, faTruckFast } from '@fortawesome/free-solid-svg-icons'
import logoMark from '@/assets/brand/logo-mark.svg'

const year = new Date().getFullYear()

const columns = [
  {
    title: 'Comprar',
    links: [
      { label: 'Mercado', to: '/mercado' },
      { label: 'Cestas semanais', to: '/cestas' },
      { label: 'Carrinho', to: '/carrinho' },
    ],
  },
  {
    title: 'Produtores',
    links: [
      { label: 'Seja produtor', to: '/seja-produtor' },
      { label: 'Seja entregador', to: '/seja-entregador' },
      { label: 'Como funciona', to: '/#como-funciona' },
      { label: 'Nossos valores', to: '/#valores' },
    ],
  },
  {
    title: 'Ajuda',
    links: [
      { label: 'Central de ajuda', to: '/#duvidas' },
      { label: 'Entregas e prazos', to: '/#como-funciona' },
      { label: 'Fale com a gente', to: '/#duvidas' },
    ],
  },
]
</script>

<template>
  <footer class="mt-16 border-t border-gray-100 bg-gray-50">
    <div class="container-page grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-5">
      <div class="lg:col-span-2">
        <RouterLink to="/" class="inline-flex items-center gap-2">
          <img :src="logoMark" alt="" class="h-9 w-9" />
          <span class="text-lg font-extrabold tracking-tight text-brand-900">
            hora da <span class="text-brand-600">feira</span>
          </span>
        </RouterLink>
        <p class="mt-3 max-w-sm text-sm leading-relaxed text-gray-600">
          O mercado digital dos produtores locais. Comida fresca, colhida perto de você,
          entregue no mesmo dia — do jeito que a feira sempre foi.
        </p>
        <ul class="mt-5 space-y-2 text-sm text-gray-600">
          <li class="flex items-center gap-2">
            <font-awesome-icon :icon="faLeaf" class="text-brand-600" />
            Orgânicos certificados
          </li>
          <li class="flex items-center gap-2">
            <font-awesome-icon :icon="faTruckFast" class="text-brand-600" />
            Entrega no mesmo dia
          </li>
          <li class="flex items-center gap-2">
            <font-awesome-icon :icon="faSeedling" class="text-brand-600" />
            100% produtores locais
          </li>
        </ul>
      </div>

      <nav
        v-for="column in columns"
        :key="column.title"
        :aria-label="`Links: ${column.title}`"
      >
        <p class="text-sm font-semibold text-gray-900">{{ column.title }}</p>
        <ul class="mt-3 space-y-2">
          <li v-for="link in column.links" :key="link.label">
            <RouterLink :to="link.to" class="link-quiet text-sm">{{ link.label }}</RouterLink>
          </li>
        </ul>
      </nav>
    </div>

    <div class="border-t border-gray-200">
      <div class="container-page flex flex-col items-center justify-between gap-2 py-5 text-xs text-gray-500 sm:flex-row">
        <p>© {{ year }} Hora da Feira · Feito com Vue e Tailwind CSS · Fotos: Unsplash e Wikimedia Commons</p>
        <p>Preços e disponibilidade são demonstrativos.</p>
      </div>
    </div>
  </footer>
</template>
