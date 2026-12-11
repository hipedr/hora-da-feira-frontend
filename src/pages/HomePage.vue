<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import {
  faArrowRight,
  faCalendarCheck,
  faLeaf,
  faMagnifyingGlass,
  faSeedling,
  faShieldHalved,
  faStar,
  faStore,
  faTractor,
  faTruckFast,
} from '@fortawesome/free-solid-svg-icons'
import { photo } from '@/mocks/images'
import { useCatalogStore } from '@/stores/catalog'
import { brl } from '@/services/format'
import { categoryIcon } from '@/services/icons'
import BaseBadge from '@/components/ui/BaseBadge.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import ProductCard from '@/components/marketplace/ProductCard.vue'
import ProducerCard from '@/components/marketplace/ProducerCard.vue'

const catalog = useCatalogStore()
const router = useRouter()
const query = ref('')

const basketPreview = computed(() => catalog.allBaskets.slice(0, 3))
const producerName = (id: string) => catalog.producerById(id)?.name ?? ''

function search() {
  if (!query.value.trim()) return
  router.push({ name: 'mercado', query: { q: query.value.trim() } })
}

const steps = [
  {
    icon: faMagnifyingGlass,
    title: 'Escolha o que está fresco',
    text: 'Navegue por produtos da estação e cestas montadas por produtores perto de você.',
  },
  {
    icon: faCalendarCheck,
    title: 'Escolha o dia e a janela',
    text: 'Entrega pelo produtor, por entregador parceiro ou retirada direto na fazenda.',
  },
  {
    icon: faTruckFast,
    title: 'Receba no mesmo dia',
    text: 'Colhido de manhã, na sua porta à tarde. Sem estoque parado, sem intermediário.',
  },
]

const values = [
  {
    icon: faSeedling,
    title: 'Produtor no centro',
    text: '90% do valor vai para quem planta. A plataforma cobra uma taxa fixa e transparente.',
  },
  {
    icon: faShieldHalved,
    title: 'Origem rastreada',
    text: 'Cada item mostra a fazenda, a colheita e as certificações. Você sabe de onde veio.',
  },
  {
    icon: faLeaf,
    title: 'Menos desperdício',
    text: 'Colheita sob demanda e embalagens retornáveis reduzem o lixo de ponta a ponta.',
  },
]

const faq = [
  {
    question: 'Como funciona a entrega?',
    answer:
      'Cada produtor define as janelas de entrega e o raio de atendimento. Você escolhe entre entrega pelo produtor, entregador parceiro ou retirada na fazenda — o prazo aparece no checkout.',
  },
  {
    question: 'Os produtos são realmente orgânicos?',
    answer:
      'Os itens marcados com o selo Orgânico têm certificação IBD ou estão em transição acompanhada. Produtos sem selo são convencionais e sempre indicam o produtor.',
  },
  {
    question: 'Posso assinar uma cesta semanal?',
    answer:
      'Sim. As cestas são montadas com o que está melhor na colheita da semana. Você pode pausar, trocar de plano ou cancelar a qualquer momento.',
  },
]
</script>

<template>
  <div>
    <!-- Hero -->
    <section class="relative overflow-hidden bg-brand-50/70">
      <div
        class="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-tomato-200/40 blur-3xl"
        aria-hidden="true"
      />
      <div
        class="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-brand-200/50 blur-3xl"
        aria-hidden="true"
      />

      <div class="container-page relative grid gap-10 py-12 lg:grid-cols-2 lg:items-center lg:py-20">
        <div>
          <BaseBadge tone="brand" class="bg-white/80">
            <font-awesome-icon :icon="faTruckFast" />
            Entrega no mesmo dia em São Paulo
          </BaseBadge>

          <h1 class="mt-5 text-4xl font-extrabold leading-[1.05] tracking-tight text-gray-900 sm:text-5xl lg:text-6xl">
            Da horta do seu bairro
            <span class="relative inline-block">
              direto para a sua mesa
              <svg
                class="absolute -bottom-2 left-0 h-3 w-full text-tomato-400"
                viewBox="0 0 300 12"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path d="M2 9c60-6 130-7 296-4" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" />
              </svg>
            </span>
          </h1>

          <p class="mt-5 max-w-xl text-base leading-relaxed text-gray-600 sm:text-lg">
            Comida de verdade, de produtores a até 60 km de você. Escolha na feira digital,
            receba colhido no dia e pague um preço justo para quem planta.
          </p>

          <form
            class="mt-7 flex max-w-xl flex-col gap-2 rounded-full border border-gray-200 bg-white p-1.5 shadow-soft sm:flex-row"
            role="search"
            @submit.prevent="search"
          >
            <label class="flex flex-1 items-center gap-2 px-3">
              <font-awesome-icon :icon="faMagnifyingGlass" class="text-gray-400" />
              <input
                v-model="query"
                type="search"
                placeholder="O que você procura? Tomate, morango, pão..."
                aria-label="Buscar no mercado"
                class="h-10 w-full bg-transparent text-sm outline-none placeholder:text-gray-400"
              />
            </label>
            <BaseButton type="submit" size="md" class="shrink-0">
              Buscar na feira
              <font-awesome-icon :icon="faArrowRight" />
            </BaseButton>
          </form>

          <dl class="mt-8 flex flex-wrap gap-x-8 gap-y-3 text-sm text-gray-600">
            <div class="flex items-center gap-2">
              <font-awesome-icon :icon="faStore" class="text-brand-600" />
              <dt class="sr-only">Produtores locais</dt>
              <dd>+120 produtores locais</dd>
            </div>
            <div class="flex items-center gap-2">
              <font-awesome-icon :icon="faStar" class="text-tomato-500" />
              <dt class="sr-only">Avaliação média</dt>
              <dd>4,9 de 5 nas avaliações</dd>
            </div>
            <div class="flex items-center gap-2">
              <font-awesome-icon :icon="faLeaf" class="text-brand-600" />
              <dt class="sr-only">Orgânicos</dt>
              <dd>Orgânicos certificados</dd>
            </div>
          </dl>
        </div>

        <div class="relative mx-auto w-full max-w-lg lg:max-w-none">
          <div class="overflow-hidden rounded-[2rem] border-4 border-white shadow-lift">
            <img
              :src="photo('market', 1200)"
              alt="Banca de feira com frutas e verduras frescas"
              class="aspect-4/3 w-full object-cover"
            />
          </div>

          <div class="absolute -left-3 bottom-6 flex items-center gap-3 rounded-2xl border border-gray-100 bg-white p-3 pr-5 shadow-lift sm:-left-6">
            <img
              :src="photo('strawberries', 200)"
              alt=""
              class="h-14 w-14 rounded-xl object-cover"
            />
            <div>
              <p class="text-xs text-gray-500">Colhido hoje</p>
              <p class="text-sm font-semibold text-gray-900">Morango do Vale Verde</p>
              <p class="text-sm font-bold text-brand-700">{{ brl(16.9) }} <span class="text-xs font-medium text-gray-500">/ bandeja</span></p>
            </div>
          </div>

          <div class="absolute -right-2 top-6 rounded-2xl bg-brand-700 px-4 py-3 text-white shadow-lift sm:-right-4">
            <p class="text-2xl font-extrabold leading-none">60 km</p>
            <p class="mt-1 text-[11px] text-brand-100">de raio, no máximo</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Categorias -->
    <section class="container-page py-12 lg:py-16">
      <div class="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 class="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">O que você precisa hoje?</h2>
          <p class="mt-1 text-sm text-gray-600">Oito categorias, tudo colhido por perto.</p>
        </div>
        <RouterLink to="/mercado" class="inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:text-brand-900">
          Ver mercado completo
          <font-awesome-icon :icon="faArrowRight" class="text-xs" />
        </RouterLink>
      </div>

      <div class="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
        <RouterLink
          v-for="category in catalog.allCategories"
          :key="category.slug"
          :to="{ name: 'mercado', query: { categoria: category.slug } }"
          class="group flex flex-col items-center gap-2 rounded-card border border-gray-100 bg-white p-4 text-center shadow-soft transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lift"
        >
          <span class="grid h-12 w-12 place-items-center rounded-full bg-brand-50 text-lg text-brand-700 transition group-hover:bg-brand-600 group-hover:text-white">
            <font-awesome-icon :icon="categoryIcon(category.slug)" />
          </span>
          <span class="text-xs font-semibold text-gray-800">{{ category.name }}</span>
        </RouterLink>
      </div>
    </section>

    <!-- Destaques -->
    <section class="bg-gray-50/70 py-12 lg:py-16">
      <div class="container-page">
        <div class="flex flex-wrap items-end justify-between gap-4">
          <div>
            <BaseBadge tone="tomato">Mais pedidos da semana</BaseBadge>
            <h2 class="mt-3 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
              Fresco, local e no ponto
            </h2>
          </div>
          <RouterLink to="/mercado" class="inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:text-brand-900">
            Ver tudo
            <font-awesome-icon :icon="faArrowRight" class="text-xs" />
          </RouterLink>
        </div>

        <div class="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <ProductCard v-for="product in catalog.featuredProducts" :key="product.id" :product="product" />
        </div>
      </div>
    </section>

    <!-- Cestas -->
    <section class="container-page py-12 lg:py-16">
      <div class="flex flex-wrap items-end justify-between gap-4">
        <div>
          <BaseBadge tone="brand">
            <font-awesome-icon :icon="faCalendarCheck" />
            Assinatura semanal
          </BaseBadge>
          <h2 class="mt-3 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
            Cesta pronta, semana resolvida
          </h2>
          <p class="mt-1 max-w-xl text-sm text-gray-600">
            O produtor escolhe o melhor da colheita e monta a cesta. Você recebe, cozinha e
            pode pausar quando quiser.
          </p>
        </div>
        <RouterLink to="/cestas" class="inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:text-brand-900">
          Ver todas as cestas
          <font-awesome-icon :icon="faArrowRight" class="text-xs" />
        </RouterLink>
      </div>

      <div class="mt-6 grid gap-5 md:grid-cols-3">
        <article
          v-for="basket in basketPreview"
          :key="basket.id"
          class="group overflow-hidden rounded-card border border-gray-100 bg-white shadow-soft transition hover:-translate-y-0.5 hover:shadow-lift"
        >
          <RouterLink to="/cestas" class="relative block h-44 overflow-hidden">
            <img
              :src="basket.image"
              :alt="basket.name"
              loading="lazy"
              class="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
            <BaseBadge tone="brand" class="absolute left-3 top-3 bg-white/95 ring-0">
              {{ basket.frequency }}
            </BaseBadge>
          </RouterLink>
          <div class="p-5">
            <p class="text-xs text-gray-500">{{ producerName(basket.producerId) }}</p>
            <h3 class="mt-1 font-semibold text-gray-900">{{ basket.name }}</h3>
            <p class="mt-1 text-xs text-gray-500">Serve {{ basket.serves }} · {{ basket.items.length }} itens</p>
            <p class="mt-3 text-lg font-bold text-gray-900">
              {{ brl(basket.price) }}
              <span class="text-xs font-medium text-gray-500">/ semana</span>
            </p>
            <RouterLink
              to="/cestas"
              class="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:text-brand-900"
            >
              Conhecer a cesta
              <font-awesome-icon :icon="faArrowRight" class="text-xs" />
            </RouterLink>
          </div>
        </article>
      </div>
    </section>

    <!-- Produtores -->
    <section id="produtores" class="scroll-mt-24 bg-brand-900 py-12 text-white lg:py-16">
      <div class="container-page">
        <div class="flex flex-wrap items-end justify-between gap-4">
          <div>
            <BaseBadge tone="brand" class="bg-brand-800 text-brand-100 ring-brand-700">Gente da terra</BaseBadge>
            <h2 class="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">Quem colhe o que você come</h2>
            <p class="mt-1 max-w-xl text-sm text-brand-100">
              Produtores verificados, com história, certificações e avaliações reais.
            </p>
          </div>
          <RouterLink to="/mercado" class="inline-flex items-center gap-1 text-sm font-semibold text-brand-100 hover:text-white">
            Explorar produtores
            <font-awesome-icon :icon="faArrowRight" class="text-xs" />
          </RouterLink>
        </div>

        <div class="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <ProducerCard v-for="producer in catalog.topProducers" :key="producer.id" :producer="producer" />
        </div>
      </div>
    </section>

    <!-- Como funciona -->
    <section id="como-funciona" class="container-page scroll-mt-24 py-12 lg:py-16">
      <div class="mx-auto max-w-2xl text-center">
        <BaseBadge tone="brand">Simples assim</BaseBadge>
        <h2 class="mt-3 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
          Da escolha à mesa em três passos
        </h2>
      </div>

      <ol class="mt-8 grid gap-5 md:grid-cols-3">
        <li
          v-for="(step, index) in steps"
          :key="step.title"
          class="relative rounded-card border border-gray-100 bg-white p-6 shadow-soft"
        >
          <span class="absolute right-5 top-5 text-3xl font-extrabold text-brand-50">0{{ index + 1 }}</span>
          <span class="grid h-12 w-12 place-items-center rounded-full bg-brand-50 text-lg text-brand-700">
            <font-awesome-icon :icon="step.icon" />
          </span>
          <h3 class="mt-4 font-semibold text-gray-900">{{ step.title }}</h3>
          <p class="mt-1 text-sm leading-relaxed text-gray-600">{{ step.text }}</p>
        </li>
      </ol>
    </section>

    <!-- Valores -->
    <section id="valores" class="scroll-mt-24 border-y border-gray-100 bg-gray-50/70 py-12 lg:py-16">
      <div class="container-page">
        <div class="grid gap-6 md:grid-cols-3">
          <div v-for="value in values" :key="value.title" class="flex gap-4">
            <span class="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-brand-700 shadow-soft">
              <font-awesome-icon :icon="value.icon" />
            </span>
            <div>
              <h3 class="font-semibold text-gray-900">{{ value.title }}</h3>
              <p class="mt-1 text-sm leading-relaxed text-gray-600">{{ value.text }}</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- CTA produtor -->
    <section class="container-page py-12 lg:py-16">
      <div class="relative overflow-hidden rounded-[2rem] bg-brand-700 px-6 py-10 text-white sm:px-10 lg:flex lg:items-center lg:justify-between lg:py-12">
        <div
          class="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full bg-brand-400/20 blur-2xl"
          aria-hidden="true"
        />
        <div class="relative max-w-2xl">
          <p class="inline-flex items-center gap-2 rounded-full bg-brand-800/70 px-3 py-1 text-xs font-semibold text-brand-100">
            <font-awesome-icon :icon="faTractor" />
            Para produtores
          </p>
          <h2 class="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
            Venda direto, sem atravessador
          </h2>
          <p class="mt-2 text-sm leading-relaxed text-brand-100">
            Cadastre sua produção, defina as janelas de entrega e receba semanalmente.
            Você cuida da terra; a gente cuida da vitrine e da logística.
          </p>
        </div>
        <div class="relative mt-6 flex flex-wrap gap-3 lg:mt-0">
          <RouterLink
            to="/entrar"
            class="inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-brand-800 transition hover:bg-brand-50"
          >
            Quero vender
            <font-awesome-icon :icon="faArrowRight" />
          </RouterLink>
          <RouterLink
            to="/#duvidas"
            class="inline-flex h-12 items-center gap-2 rounded-full border border-brand-400/60 px-6 text-sm font-semibold text-white transition hover:bg-brand-600"
          >
            Tirar dúvidas
          </RouterLink>
        </div>
      </div>
    </section>

    <!-- FAQ -->
    <section id="duvidas" class="container-page scroll-mt-24 pb-16">
      <div class="mx-auto max-w-3xl">
        <h2 class="text-2xl font-bold tracking-tight text-gray-900">Dúvidas frequentes</h2>
        <div class="mt-5 divide-y divide-gray-100 rounded-card border border-gray-100 bg-white">
          <details v-for="item in faq" :key="item.question" class="group px-5 py-4">
            <summary class="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-gray-900">
              {{ item.question }}
              <span class="text-brand-600 transition group-open:rotate-45">
                <font-awesome-icon :icon="faArrowRight" class="text-xs" />
              </span>
            </summary>
            <p class="mt-2 text-sm leading-relaxed text-gray-600">{{ item.answer }}</p>
          </details>
        </div>
      </div>
    </section>
  </div>
</template>
