<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import {
  faArrowRight,
  faCartShopping,
  faMinus,
  faPlus,
  faStore,
  faTrashCan,
  faTruckFast,
} from '@fortawesome/free-solid-svg-icons'
import { useCartStore } from '@/stores/cart'
import { useCatalogStore } from '@/stores/catalog'
import { brl } from '@/services/format'
import BaseBadge from '@/components/ui/BaseBadge.vue'

const cart = useCartStore()
const catalog = useCatalogStore()
const mode = ref<'delivery' | 'pickup'>('delivery')

const producerName = (id: string) => catalog.producerById(id)?.name ?? ''

const delivery = computed(() => (mode.value === 'pickup' ? 0 : cart.deliveryFee))
const total = computed(() => cart.subtotal + delivery.value)
</script>

<template>
  <div class="container-page py-8 lg:py-10">
    <nav class="text-xs text-gray-500" aria-label="Trilha de navegação">
      <RouterLink to="/" class="hover:text-brand-700">Início</RouterLink>
      <span class="mx-1.5">/</span>
      <span class="text-gray-700">Carrinho</span>
    </nav>

    <h1 class="mt-3 text-3xl font-extrabold tracking-tight text-gray-900">
      Seu carrinho
      <span v-if="cart.count" class="text-base font-medium text-gray-500">({{ cart.count }} {{ cart.count === 1 ? 'item' : 'itens' }})</span>
    </h1>

    <div v-if="!cart.items.length" class="mt-8 rounded-card border border-dashed border-gray-200 bg-white px-6 py-16 text-center">
      <span class="mx-auto grid h-16 w-16 place-items-center rounded-full bg-brand-50 text-2xl text-brand-700">
        <font-awesome-icon :icon="faCartShopping" />
      </span>
      <h2 class="mt-4 text-lg font-semibold text-gray-900">Seu carrinho está vazio</h2>
      <p class="mx-auto mt-1 max-w-sm text-sm text-gray-600">
        Que tal começar pelas cestas da semana ou pelos produtos mais frescos do mercado?
      </p>
      <div class="mt-5 flex flex-wrap justify-center gap-3">
        <RouterLink
          to="/mercado"
          class="inline-flex h-11 items-center rounded-full bg-brand-600 px-5 text-sm font-semibold text-white hover:bg-brand-700"
        >
          Explorar o mercado
        </RouterLink>
        <RouterLink
          to="/cestas"
          class="inline-flex h-11 items-center rounded-full border border-gray-200 px-5 text-sm font-semibold text-gray-700 hover:border-brand-300"
        >
          Ver cestas semanais
        </RouterLink>
      </div>
    </div>

    <div v-else class="mt-6 grid gap-8 lg:grid-cols-[1fr_360px]">
      <div>
        <div class="flex items-center gap-2 rounded-card border border-brand-100 bg-brand-50/60 px-4 py-3 text-sm text-brand-900">
          <font-awesome-icon :icon="faTruckFast" class="text-brand-700" />
          <span>
            Seu pedido tem <strong>{{ cart.producerCount }} {{ cart.producerCount === 1 ? 'produtor' : 'produtores' }}</strong>.
            A taxa de entrega é a maior entre eles — você não paga duas vezes.
          </span>
        </div>

        <ul class="mt-4 divide-y divide-gray-100 rounded-card border border-gray-100 bg-white shadow-soft">
          <li v-for="item in cart.items" :key="item.product.id" class="flex gap-4 p-4 sm:p-5">
            <RouterLink :to="`/produto/${item.product.slug}`" class="shrink-0">
              <img
                :src="item.product.image"
                :alt="item.product.name"
                class="h-20 w-20 rounded-xl object-cover sm:h-24 sm:w-24"
              />
            </RouterLink>

            <div class="flex min-w-0 flex-1 flex-col">
              <div class="flex items-start justify-between gap-2">
                <div class="min-w-0">
                  <RouterLink
                    :to="`/produto/${item.product.slug}`"
                    class="line-clamp-1 font-semibold text-gray-900 hover:text-brand-700"
                  >
                    {{ item.product.name }}
                  </RouterLink>
                  <p class="mt-0.5 line-clamp-1 text-xs text-gray-500">
                    {{ producerName(item.product.producerId) }}
                  </p>
                  <div class="mt-1 flex flex-wrap items-center gap-2">
                    <BaseBadge v-if="item.product.organic" tone="brand">Orgânico</BaseBadge>
                    <span class="text-xs text-gray-500">{{ brl(item.product.price) }} / {{ item.product.unit }}</span>
                  </div>
                </div>
                <button
                  type="button"
                  class="grid h-9 w-9 place-items-center rounded-full text-gray-400 transition hover:bg-tomato-50 hover:text-tomato-600"
                  :aria-label="`Remover ${item.product.name}`"
                  @click="cart.remove(item.product.id)"
                >
                  <font-awesome-icon :icon="faTrashCan" />
                </button>
              </div>

              <div class="mt-auto flex flex-wrap items-end justify-between gap-3 pt-3">
                <div class="flex items-center rounded-full border border-gray-200">
                  <button
                    type="button"
                    class="grid h-9 w-9 place-items-center rounded-full text-gray-600 hover:bg-gray-50"
                    :aria-label="`Diminuir ${item.product.name}`"
                    @click="cart.setQty(item.product.id, item.qty - 1)"
                  >
                    <font-awesome-icon :icon="faMinus" class="text-[10px]" />
                  </button>
                  <span class="w-8 text-center text-sm font-semibold">{{ item.qty }}</span>
                  <button
                    type="button"
                    class="grid h-9 w-9 place-items-center rounded-full text-gray-600 hover:bg-gray-50"
                    :aria-label="`Aumentar ${item.product.name}`"
                    @click="cart.setQty(item.product.id, item.qty + 1)"
                  >
                    <font-awesome-icon :icon="faPlus" class="text-[10px]" />
                  </button>
                </div>
                <p class="text-base font-bold text-gray-900">{{ brl(item.total) }}</p>
              </div>
            </div>
          </li>
        </ul>

        <div class="mt-4 flex flex-wrap items-center justify-between gap-3">
          <RouterLink to="/mercado" class="text-sm font-semibold text-brand-700 hover:underline">
            ← Continuar comprando
          </RouterLink>
          <button
            type="button"
            class="text-sm font-medium text-gray-500 hover:text-tomato-600"
            @click="cart.clear()"
          >
            Esvaziar carrinho
          </button>
        </div>
      </div>

      <aside class="lg:sticky lg:top-24 lg:self-start">
        <div class="rounded-card border border-gray-100 bg-white p-5 shadow-soft">
          <h2 class="text-lg font-bold text-gray-900">Resumo</h2>

          <fieldset class="mt-4">
            <legend class="text-xs font-semibold uppercase tracking-wide text-gray-500">Como receber</legend>
            <div class="mt-2 grid gap-2">
              <label
                class="flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-sm transition"
                :class="mode === 'delivery' ? 'border-brand-400 bg-brand-50' : 'border-gray-200 hover:border-gray-300'"
              >
                <input v-model="mode" type="radio" value="delivery" class="mt-0.5 accent-brand-600" />
                <span>
                  <span class="flex items-center gap-2 font-semibold text-gray-900">
                    <font-awesome-icon :icon="faTruckFast" class="text-brand-600" />
                    Entrega
                  </span>
                  <span class="mt-0.5 block text-xs text-gray-600">Janela definida no checkout</span>
                </span>
                <span class="ml-auto text-sm font-semibold">{{ brl(cart.deliveryFee) }}</span>
              </label>

              <label
                class="flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-sm transition"
                :class="mode === 'pickup' ? 'border-brand-400 bg-brand-50' : 'border-gray-200 hover:border-gray-300'"
              >
                <input v-model="mode" type="radio" value="pickup" class="mt-0.5 accent-brand-600" />
                <span>
                  <span class="flex items-center gap-2 font-semibold text-gray-900">
                    <font-awesome-icon :icon="faStore" class="text-brand-600" />
                    Retirar na fazenda
                  </span>
                  <span class="mt-0.5 block text-xs text-gray-600">Sem taxa</span>
                </span>
                <span class="ml-auto text-sm font-semibold text-brand-700">Grátis</span>
              </label>
            </div>
          </fieldset>

          <dl class="mt-5 space-y-2 border-t border-gray-100 pt-4 text-sm">
            <div class="flex justify-between">
              <dt class="text-gray-600">Subtotal</dt>
              <dd class="font-medium text-gray-900">{{ brl(cart.subtotal) }}</dd>
            </div>
            <div class="flex justify-between">
              <dt class="text-gray-600">Entrega</dt>
              <dd class="font-medium" :class="delivery === 0 ? 'text-brand-700' : 'text-gray-900'">
                {{ delivery === 0 ? 'Grátis' : brl(delivery) }}
              </dd>
            </div>
            <div class="flex justify-between border-t border-gray-100 pt-3 text-base">
              <dt class="font-semibold text-gray-900">Total</dt>
              <dd class="font-extrabold text-gray-900">{{ brl(total) }}</dd>
            </div>
          </dl>

          <RouterLink
            to="/checkout"
            class="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-brand-600 px-5 text-sm font-semibold text-white transition hover:bg-brand-700"
          >
            Finalizar compra
            <font-awesome-icon :icon="faArrowRight" />
          </RouterLink>

          <p class="mt-3 text-center text-[11px] leading-relaxed text-gray-500">
            Pagamento simulado (Pix ou cartão). Nenhuma cobrança é feita neste protótipo.
          </p>
        </div>
      </aside>
    </div>
  </div>
</template>
