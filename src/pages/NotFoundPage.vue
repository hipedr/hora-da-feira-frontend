<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { faArrowRight, faMagnifyingGlass, faSeedling } from '@fortawesome/free-solid-svg-icons'
import logoMark from '@/assets/brand/logo-mark.svg'
</script>

<template>
  <div class="container-page flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
    <img :src="logoMark" alt="" class="h-16 w-16" />
    <p class="mt-6 text-6xl font-extrabold tracking-tight text-brand-900">404</p>
    <h1 class="mt-2 text-2xl font-bold text-gray-900">Essa página saiu da safra</h1>
    <p class="mt-2 max-w-md text-sm leading-relaxed text-gray-600">
      O endereço pode ter mudado ou o produto saiu do catálogo. Vamos voltar para a feira?
    </p>

    <div class="mt-6 flex flex-wrap justify-center gap-3">
      <RouterLink
        to="/"
        class="inline-flex h-11 items-center gap-2 rounded-full bg-brand-600 px-5 text-sm font-semibold text-white hover:bg-brand-700"
      >
        Voltar ao início
        <font-awesome-icon :icon="faArrowRight" />
      </RouterLink>
      <RouterLink
        to="/mercado"
        class="inline-flex h-11 items-center gap-2 rounded-full border border-gray-200 bg-white px-5 text-sm font-semibold text-gray-700 hover:border-brand-300"
      >
        <font-awesome-icon :icon="faMagnifyingGlass" />
        Ir ao mercado
      </RouterLink>
    </div>

    <p class="mt-8 inline-flex items-center gap-2 text-xs text-gray-500">
      <font-awesome-icon :icon="faSeedling" class="text-brand-600" />
      Hora da Feira — comida de verdade, de gente perto.
    </p>
  </div>
</template>
