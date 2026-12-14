<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import {
  faBell,
  faBoxOpen,
  faCheck,
  faChevronRight,
  faHeart,
  faLocationDot,
  faPlus,
  faRightFromBracket,
  faTrashCan,
  faUser,
} from '@fortawesome/free-solid-svg-icons'
import type { Address } from '@/types'
import { useAuthStore } from '@/stores/auth'
import { useCatalogStore } from '@/stores/catalog'
import { useNotificationsStore } from '@/stores/notifications'
import { useOrdersStore } from '@/stores/orders'
import { useProfileStore } from '@/stores/profile'
import { useSubscriptionsStore } from '@/stores/subscriptions'
import { brl, cep as formatCep, initials } from '@/services/format'
import { formatOrderDate, isFinalStatus, statusLabels, statusTones } from '@/services/orders'
import BaseBadge from '@/components/ui/BaseBadge.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import ProductCard from '@/components/marketplace/ProductCard.vue'

type Tab = 'pedidos' | 'enderecos' | 'favoritos' | 'dados'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const catalog = useCatalogStore()
const notifications = useNotificationsStore()
const orders = useOrdersStore()
const profile = useProfileStore()
const subscriptions = useSubscriptionsStore()

const tabs: Array<{ id: Tab; label: string; icon: typeof faBoxOpen }> = [
  { id: 'pedidos', label: 'Pedidos', icon: faBoxOpen },
  { id: 'enderecos', label: 'Endereços', icon: faLocationDot },
  { id: 'favoritos', label: 'Favoritos', icon: faHeart },
  { id: 'dados', label: 'Meus dados', icon: faUser },
]

const validTabs: Tab[] = tabs.map((tab) => tab.id)

const activeTab = computed<Tab>({
  get: () => validTabs.find((tab) => tab === String(route.query.aba)) ?? 'pedidos',
  set: (value) => {
    router.replace({ name: 'conta', query: { ...route.query, aba: value } })
  },
})

const roleLabels = {
  buyer: 'Comprador',
  producer: 'Produtor',
  courier: 'Entregador',
  admin: 'Administrador',
} as const

const firstName = computed(() => auth.user?.name.split(' ')[0] ?? 'você')
const roleLabel = computed(() => (auth.user ? roleLabels[auth.user.role] : ''))

const favoriteProducts = computed(() =>
  catalog.allWithProducer.filter((product) => profile.isFavorite(product.id)),
)

const counts = computed<Record<Tab, number>>(() => ({
  pedidos: orders.orders.length,
  enderecos: profile.addresses.length,
  favoritos: favoriteProducts.value.length,
  dados: 0,
}))

const activeOrders = computed(
  () => orders.sorted.filter((order) => !isFinalStatus(order.status)).length,
)

const showAddressForm = ref(false)
const addressError = ref('')
const addressDraft = reactive({
  label: 'Casa',
  cep: '',
  street: '',
  number: '',
  complement: '',
  city: 'São Paulo',
  state: 'SP',
})

function onCepInput(event: Event) {
  addressDraft.cep = formatCep((event.target as HTMLInputElement).value)
}

function resetAddressDraft() {
  addressDraft.label = 'Casa'
  addressDraft.cep = ''
  addressDraft.street = ''
  addressDraft.number = ''
  addressDraft.complement = ''
  addressDraft.city = 'São Paulo'
  addressDraft.state = 'SP'
  addressError.value = ''
}

function saveAddress() {
  if (addressDraft.cep.replace(/\D/g, '').length !== 8) {
    addressError.value = 'Informe um CEP com 8 dígitos.'
    return
  }
  if (!addressDraft.street.trim() || !addressDraft.number.trim()) {
    addressError.value = 'Informe a rua e o número.'
    return
  }
  profile.addAddress({
    ...addressDraft,
    label: addressDraft.label.trim() || 'Endereço',
    isDefault: profile.addresses.length === 0,
  })
  resetAddressDraft()
  showAddressForm.value = false
}

function removeAddress(address: Address) {
  profile.removeAddress(address.id)
}

function logout() {
  auth.logout()
  router.push('/')
}
</script>

<template>
  <div class="container-page py-8 lg:py-10">
    <nav class="text-xs text-gray-500" aria-label="Trilha de navegação">
      <RouterLink to="/" class="hover:text-brand-700">Início</RouterLink>
      <span class="mx-1.5">/</span>
      <span class="text-gray-700">Minha conta</span>
    </nav>

    <div class="mt-4 flex flex-wrap items-center justify-between gap-4">
      <div class="flex items-center gap-4">
        <span class="grid h-14 w-14 place-items-center rounded-full bg-brand-100 text-lg font-extrabold text-brand-800">
          {{ auth.user ? initials(auth.user.name) : 'HF' }}
        </span>
        <div>
          <h1 class="text-2xl font-extrabold tracking-tight text-gray-900">
            Olá, {{ firstName }}
          </h1>
          <p class="flex flex-wrap items-center gap-2 text-sm text-gray-600">
            {{ auth.user?.email }}
            <BaseBadge tone="neutral">{{ roleLabel }}</BaseBadge>
          </p>
        </div>
      </div>
      <RouterLink
        to="/notificacoes"
        class="inline-flex h-10 items-center gap-2 rounded-full border border-gray-200 px-4 text-sm font-semibold text-gray-700 hover:border-brand-300"
      >
        <font-awesome-icon :icon="faBell" />
        Notificações
        <span
          v-if="notifications.unread"
          class="grid h-5 min-w-5 place-items-center rounded-full bg-tomato-500 px-1 text-[10px] font-bold text-white"
        >
          {{ notifications.unread }}
        </span>
      </RouterLink>
    </div>

    <div class="mt-6 grid gap-8 sm:grid-cols-3">
      <div class="card-surface p-4">
        <p class="text-xs font-semibold uppercase tracking-wide text-gray-500">Pedidos em andamento</p>
        <p class="mt-1 text-2xl font-extrabold text-gray-900">{{ activeOrders }}</p>
        <p class="text-xs text-gray-500">de {{ orders.orders.length }} no histórico</p>
      </div>
      <div class="card-surface p-4">
        <p class="text-xs font-semibold uppercase tracking-wide text-gray-500">Cestas assinadas</p>
        <p class="mt-1 text-2xl font-extrabold text-gray-900">{{ subscriptions.count }}</p>
        <p class="text-xs text-gray-500">{{ subscriptions.runningCount }} ativas agora</p>
      </div>
      <div class="card-surface p-4">
        <p class="text-xs font-semibold uppercase tracking-wide text-gray-500">Favoritos</p>
        <p class="mt-1 text-2xl font-extrabold text-gray-900">{{ profile.favorites.length }}</p>
        <p class="text-xs text-gray-500">produtos salvos</p>
      </div>
    </div>

    <div class="mt-8 grid gap-6 lg:grid-cols-[240px_1fr]">
      <aside class="h-max lg:sticky lg:top-24">
        <div class="card-surface p-2">
          <div role="tablist" aria-label="Seções da conta" class="flex gap-1 overflow-x-auto lg:flex-col">
            <button
              v-for="tab in tabs"
              :key="tab.id"
              type="button"
              role="tab"
              :aria-selected="activeTab === tab.id"
              class="flex shrink-0 items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition lg:w-full"
              :class="
                activeTab === tab.id
                  ? 'bg-brand-50 text-brand-800'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              "
              @click="activeTab = tab.id"
            >
              <font-awesome-icon :icon="tab.icon" class="text-xs" />
              {{ tab.label }}
              <span
                v-if="counts[tab.id]"
                class="ml-auto rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-gray-600 ring-1 ring-gray-200"
              >
                {{ counts[tab.id] }}
              </span>
            </button>
          </div>

          <div class="mt-2 space-y-1 border-t border-gray-100 pt-2">
            <RouterLink
              to="/conta/assinatura"
              class="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
            >
              <font-awesome-icon :icon="faChevronRight" class="text-[10px] text-gray-400" />
              Minhas assinaturas
            </RouterLink>
            <RouterLink
              to="/notificacoes"
              class="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
            >
              <font-awesome-icon :icon="faBell" class="text-[11px] text-gray-400" />
              Central de notificações
            </RouterLink>
            <button
              type="button"
              class="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-50"
              @click="logout"
            >
              <font-awesome-icon :icon="faRightFromBracket" class="text-[11px] text-gray-400" />
              Sair da conta
            </button>
          </div>
        </div>
      </aside>

      <section role="tabpanel" class="min-w-0">
        <!-- Pedidos -->
        <div v-if="activeTab === 'pedidos'" class="space-y-4">
          <div class="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 class="text-xl font-bold text-gray-900">Meus pedidos</h2>
              <p class="text-sm text-gray-600">Acompanhe entregas e repita compras anteriores.</p>
            </div>
            <RouterLink
              to="/mercado"
              class="inline-flex h-10 items-center gap-2 rounded-full bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700"
            >
              <font-awesome-icon :icon="faPlus" />
              Nova compra
            </RouterLink>
          </div>

          <div
            v-if="!orders.sorted.length"
            class="rounded-card border border-dashed border-gray-200 bg-white px-6 py-14 text-center"
          >
            <span class="mx-auto grid h-14 w-14 place-items-center rounded-full bg-brand-50 text-xl text-brand-700">
              <font-awesome-icon :icon="faBoxOpen" />
            </span>
            <p class="mt-4 font-semibold text-gray-900">Nenhum pedido por aqui ainda</p>
            <p class="mx-auto mt-1 max-w-sm text-sm text-gray-600">
              Quando você finalizar uma compra, o acompanhamento aparece nesta aba.
            </p>
            <RouterLink
              to="/mercado"
              class="mt-5 inline-flex h-11 items-center rounded-full bg-brand-600 px-5 text-sm font-semibold text-white hover:bg-brand-700"
            >
              Explorar o mercado
            </RouterLink>
          </div>

          <article
            v-for="order in orders.sorted"
            :key="order.id"
            class="card-surface p-5"
          >
            <div class="flex flex-wrap items-start justify-between gap-4">
              <div class="min-w-0">
                <p class="text-xs text-gray-500">
                  <span class="font-semibold text-gray-700">#{{ order.id }}</span>
                  · {{ formatOrderDate(order.createdAt) }}
                </p>
                <p class="mt-1 truncate font-semibold text-gray-900">
                  {{ order.producerNames.join(' · ') }}
                </p>
                <p class="mt-0.5 text-xs text-gray-500">
                  {{ order.items.reduce((sum, item) => sum + item.qty, 0) }} itens ·
                  {{ order.fulfillment === 'pickup' ? 'retirada' : 'entrega' }} ·
                  {{ order.windowLabel }}
                </p>
                <div class="mt-3 flex -space-x-2">
                  <img
                    v-for="item in order.items.slice(0, 4)"
                    :key="item.productId"
                    :src="item.image"
                    :alt="item.name"
                    class="h-9 w-9 rounded-full border-2 border-white object-cover"
                  />
                  <span
                    v-if="order.items.length > 4"
                    class="grid h-9 w-9 place-items-center rounded-full border-2 border-white bg-gray-100 text-[10px] font-bold text-gray-600"
                  >
                    +{{ order.items.length - 4 }}
                  </span>
                </div>
              </div>
              <div class="text-right">
                <BaseBadge :tone="statusTones[order.status]">{{ statusLabels[order.status] }}</BaseBadge>
                <p class="mt-2 text-lg font-extrabold text-gray-900">{{ brl(order.total) }}</p>
                <RouterLink
                  :to="{ name: 'pedido', params: { id: order.id } }"
                  class="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:underline"
                >
                  {{ isFinalStatus(order.status) ? 'Ver detalhes' : 'Acompanhar' }}
                  <font-awesome-icon :icon="faChevronRight" class="text-[9px]" />
                </RouterLink>
              </div>
            </div>
          </article>
        </div>

        <!-- Endereços -->
        <div v-else-if="activeTab === 'enderecos'" class="space-y-4">
          <div class="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 class="text-xl font-bold text-gray-900">Endereços de entrega</h2>
              <p class="text-sm text-gray-600">Salve os locais onde você costuma receber.</p>
            </div>
            <BaseButton size="sm" @click="showAddressForm = !showAddressForm">
              <font-awesome-icon :icon="faPlus" />
              {{ showAddressForm ? 'Fechar formulário' : 'Adicionar endereço' }}
            </BaseButton>
          </div>

          <form
            v-if="showAddressForm"
            class="card-surface space-y-4 p-5"
            @submit.prevent="saveAddress"
          >
            <div class="grid gap-4 sm:grid-cols-6">
              <div class="sm:col-span-2">
                <label for="apelido" class="text-sm font-medium text-gray-800">Apelido</label>
                <input
                  id="apelido"
                  v-model="addressDraft.label"
                  type="text"
                  class="mt-1 h-11 w-full rounded-xl border border-gray-200 px-3 text-sm outline-none focus:border-brand-400"
                  placeholder="Casa, trabalho..."
                />
              </div>
              <div class="sm:col-span-2">
                <label for="end-cep" class="text-sm font-medium text-gray-800">CEP</label>
                <input
                  id="end-cep"
                  :value="addressDraft.cep"
                  inputmode="numeric"
                  autocomplete="postal-code"
                  class="mt-1 h-11 w-full rounded-xl border border-gray-200 px-3 text-sm outline-none focus:border-brand-400"
                  placeholder="00000-000"
                  @input="onCepInput"
                />
              </div>
              <div class="sm:col-span-4">
                <label for="end-rua" class="text-sm font-medium text-gray-800">Rua</label>
                <input
                  id="end-rua"
                  v-model="addressDraft.street"
                  type="text"
                  autocomplete="street-address"
                  class="mt-1 h-11 w-full rounded-xl border border-gray-200 px-3 text-sm outline-none focus:border-brand-400"
                  placeholder="Rua das Acácias"
                />
              </div>
              <div class="sm:col-span-2">
                <label for="end-numero" class="text-sm font-medium text-gray-800">Número</label>
                <input
                  id="end-numero"
                  v-model="addressDraft.number"
                  type="text"
                  class="mt-1 h-11 w-full rounded-xl border border-gray-200 px-3 text-sm outline-none focus:border-brand-400"
                  placeholder="123"
                />
              </div>
              <div class="sm:col-span-3">
                <label for="end-complemento" class="text-sm font-medium text-gray-800">Complemento</label>
                <input
                  id="end-complemento"
                  v-model="addressDraft.complement"
                  type="text"
                  class="mt-1 h-11 w-full rounded-xl border border-gray-200 px-3 text-sm outline-none focus:border-brand-400"
                  placeholder="Apto 42"
                />
              </div>
              <div class="sm:col-span-2">
                <label for="end-cidade" class="text-sm font-medium text-gray-800">Cidade</label>
                <input
                  id="end-cidade"
                  v-model="addressDraft.city"
                  type="text"
                  class="mt-1 h-11 w-full rounded-xl border border-gray-200 px-3 text-sm outline-none focus:border-brand-400"
                />
              </div>
              <div class="sm:col-span-1">
                <label for="end-uf" class="text-sm font-medium text-gray-800">UF</label>
                <input
                  id="end-uf"
                  v-model="addressDraft.state"
                  type="text"
                  maxlength="2"
                  class="mt-1 h-11 w-full rounded-xl border border-gray-200 px-3 text-sm uppercase outline-none focus:border-brand-400"
                />
              </div>
            </div>

            <p v-if="addressError" class="text-sm text-tomato-600">{{ addressError }}</p>

            <div class="flex gap-2">
              <BaseButton type="submit" size="sm">Salvar endereço</BaseButton>
              <BaseButton type="button" variant="ghost" size="sm" @click="showAddressForm = false">
                Cancelar
              </BaseButton>
            </div>
          </form>

          <div
            v-if="!profile.addresses.length"
            class="rounded-card border border-dashed border-gray-200 bg-white px-6 py-14 text-center"
          >
            <span class="mx-auto grid h-14 w-14 place-items-center rounded-full bg-brand-50 text-xl text-brand-700">
              <font-awesome-icon :icon="faLocationDot" />
            </span>
            <p class="mt-4 font-semibold text-gray-900">Nenhum endereço salvo</p>
            <p class="mx-auto mt-1 max-w-sm text-sm text-gray-600">
              Salve um endereço para agilizar o checkout das próximas compras.
            </p>
          </div>

          <div v-else class="grid gap-4 sm:grid-cols-2">
            <article
              v-for="address in profile.addresses"
              :key="address.id"
              class="card-surface flex flex-col p-5"
            >
              <div class="flex items-start justify-between gap-2">
                <p class="flex items-center gap-2 font-semibold text-gray-900">
                  {{ address.label }}
                  <BaseBadge v-if="address.isDefault" tone="brand">
                    <font-awesome-icon :icon="faCheck" />
                    Padrão
                  </BaseBadge>
                </p>
                <button
                  type="button"
                  class="grid h-8 w-8 place-items-center rounded-full text-gray-400 transition hover:bg-tomato-50 hover:text-tomato-600"
                  :aria-label="`Remover endereço ${address.label}`"
                  @click="removeAddress(address)"
                >
                  <font-awesome-icon :icon="faTrashCan" class="text-xs" />
                </button>
              </div>
              <p class="mt-2 text-sm text-gray-700">
                {{ address.street }}, {{ address.number }}
                <template v-if="address.complement"> · {{ address.complement }}</template>
              </p>
              <p class="text-sm text-gray-500">{{ address.city }} — {{ address.state }}</p>
              <p class="text-xs text-gray-500">CEP {{ address.cep }}</p>

              <button
                v-if="!address.isDefault"
                type="button"
                class="mt-4 self-start text-xs font-semibold text-brand-700 hover:underline"
                @click="profile.setDefaultAddress(address.id)"
              >
                Tornar padrão
              </button>
            </article>
          </div>
        </div>

        <!-- Favoritos -->
        <div v-else-if="activeTab === 'favoritos'" class="space-y-4">
          <div>
            <h2 class="text-xl font-bold text-gray-900">Favoritos</h2>
            <p class="text-sm text-gray-600">Produtos que você salvou para comprar depois.</p>
          </div>

          <div
            v-if="!favoriteProducts.length"
            class="rounded-card border border-dashed border-gray-200 bg-white px-6 py-14 text-center"
          >
            <span class="mx-auto grid h-14 w-14 place-items-center rounded-full bg-tomato-50 text-xl text-tomato-500">
              <font-awesome-icon :icon="faHeart" />
            </span>
            <p class="mt-4 font-semibold text-gray-900">Você ainda não salvou produtos</p>
            <p class="mx-auto mt-1 max-w-sm text-sm text-gray-600">
              Toque no coração de qualquer produto para encontrá-lo aqui.
            </p>
            <RouterLink
              to="/mercado"
              class="mt-5 inline-flex h-11 items-center rounded-full bg-brand-600 px-5 text-sm font-semibold text-white hover:bg-brand-700"
            >
              Explorar o mercado
            </RouterLink>
          </div>

          <div v-else class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <ProductCard v-for="product in favoriteProducts" :key="product.id" :product="product" />
          </div>
        </div>

        <!-- Dados -->
        <div v-else class="space-y-4">
          <div>
            <h2 class="text-xl font-bold text-gray-900">Meus dados</h2>
            <p class="text-sm text-gray-600">Informações da sessão neste navegador.</p>
          </div>

          <div class="card-surface p-5">
            <dl class="grid gap-4 sm:grid-cols-2">
              <div>
                <dt class="text-xs font-semibold uppercase tracking-wide text-gray-500">Nome</dt>
                <dd class="mt-1 text-sm text-gray-900">{{ auth.user?.name }}</dd>
              </div>
              <div>
                <dt class="text-xs font-semibold uppercase tracking-wide text-gray-500">E-mail</dt>
                <dd class="mt-1 text-sm text-gray-900">{{ auth.user?.email }}</dd>
              </div>
              <div>
                <dt class="text-xs font-semibold uppercase tracking-wide text-gray-500">Perfil</dt>
                <dd class="mt-1 text-sm text-gray-900">{{ roleLabel }}</dd>
              </div>
              <div>
                <dt class="text-xs font-semibold uppercase tracking-wide text-gray-500">Endereço padrão</dt>
                <dd class="mt-1 text-sm text-gray-900">
                  <template v-if="profile.defaultAddress">
                    {{ profile.defaultAddress.street }}, {{ profile.defaultAddress.number }} —
                    {{ profile.defaultAddress.city }}
                  </template>
                  <template v-else>Nenhum endereço salvo</template>
                </dd>
              </div>
            </dl>

            <p class="mt-5 rounded-lg bg-gray-50 px-3 py-2 text-xs leading-relaxed text-gray-600">
              Este é um protótipo de frontend. Os dados ficam apenas no seu navegador
              (localStorage) e nenhuma informação é enviada para servidores.
            </p>

            <div class="mt-5 flex flex-wrap gap-2">
              <RouterLink
                to="/seja-produtor"
                class="inline-flex h-10 items-center rounded-full border border-brand-200 px-4 text-sm font-semibold text-brand-800 hover:border-brand-400"
              >
                Quero vender na feira
              </RouterLink>
              <button
                type="button"
                class="inline-flex h-10 items-center gap-2 rounded-full border border-gray-200 px-4 text-sm font-semibold text-gray-700 hover:border-tomato-300 hover:text-tomato-700"
                @click="logout"
              >
                <font-awesome-icon :icon="faRightFromBracket" />
                Sair da conta
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>
