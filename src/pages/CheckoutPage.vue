<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import QRCode from 'qrcode'
import {
  faArrowRight,
  faCheck,
  faCreditCard,
  faLock,
  faSeedling,
  faStore,
  faTruckFast,
  faWandMagicSparkles,
} from '@fortawesome/free-solid-svg-icons'
import type { OrderItem } from '@/types'
import { useAuthStore } from '@/stores/auth'
import { useCartStore } from '@/stores/cart'
import { useCatalogStore } from '@/stores/catalog'
import { useOrdersStore } from '@/stores/orders'
import { useProfileStore } from '@/stores/profile'
import { brl } from '@/services/format'
import { fakeAddress, fakeCard, fakePerson } from '@/services/fakeData'
import BaseBadge from '@/components/ui/BaseBadge.vue'
import BaseButton from '@/components/ui/BaseButton.vue'

const auth = useAuthStore()
const cart = useCartStore()
const catalog = useCatalogStore()
const orders = useOrdersStore()
const profile = useProfileStore()
const router = useRouter()

const mode = ref<'delivery' | 'pickup'>('delivery')
const payment = ref<'pix' | 'card'>('pix')

const form = ref({
  name: '',
  email: '',
  phone: '',
  cep: '',
  address: '',
  number: '',
  complement: '',
  window: 'manha',
})

if (auth.user) {
  form.value.name = auth.user.name
  form.value.email = auth.user.email
}

const card = ref({ number: '', name: '', expiry: '', cvv: '' })
const errors = ref<Record<string, string>>({})
const copied = ref(false)
const qr = ref('')
const exampleFilled = ref(false)
let exampleTimer: number | undefined

onBeforeUnmount(() => window.clearTimeout(exampleTimer))

function fillExample() {
  const person = fakePerson()
  const address = fakeAddress()
  form.value = {
    ...form.value,
    name: person.name,
    email: person.email,
    phone: person.phone,
    cep: address.cep,
    address: address.street,
    number: address.number,
    complement: address.complement,
  }
  card.value = fakeCard(person.name)
  errors.value = {}
  exampleFilled.value = true
  window.clearTimeout(exampleTimer)
  exampleTimer = window.setTimeout(() => (exampleFilled.value = false), 5000)
}

const pixCode =
  '00020126580014BR.GOV.BCB.PIX0136hora-da-feira-demo-pix-2026520400005303986540510.005802BR5920HORA DA FEIRA LTDA6009SAO PAULO62070503***6304ABCD'

watch(
  payment,
  async (value) => {
    if (value !== 'pix' || qr.value) return
    qr.value = await QRCode.toDataURL(pixCode, {
      margin: 1,
      width: 240,
      color: { dark: '#064e3b', light: '#ffffff' },
    })
  },
  { immediate: true },
)

const deliveryFee = computed(() => (mode.value === 'pickup' ? 0 : cart.deliveryFee))
const total = computed(() => cart.subtotal + deliveryFee.value)

const windows = [
  { value: 'manha', label: 'Quinta, 8h às 12h' },
  { value: 'tarde', label: 'Quinta, 14h às 18h' },
  { value: 'sabado', label: 'Sábado, 8h às 12h' },
]

function digits(value: string, max: number) {
  return value.replace(/\D/g, '').slice(0, max)
}

function maskCep(event: Event) {
  const value = digits((event.target as HTMLInputElement).value, 8)
  form.value.cep = value.replace(/^(\d{5})(\d)/, '$1-$2')
}

function maskPhone(event: Event) {
  const value = digits((event.target as HTMLInputElement).value, 11)
  form.value.phone = value
    .replace(/^(\d{2})(\d)/, '($1) $2')
    .replace(/(\d{5})(\d{1,4})$/, '$1-$2')
}

function maskCard(event: Event) {
  card.value.number = digits((event.target as HTMLInputElement).value, 16).replace(/(\d{4})(?=\d)/g, '$1 ')
}

function maskExpiry(event: Event) {
  const value = digits((event.target as HTMLInputElement).value, 4)
  card.value.expiry = value.replace(/^(\d{2})(\d)/, '$1/$2')
}

function validate() {
  const next: Record<string, string> = {}
  if (!form.value.name.trim()) next.name = 'Informe seu nome.'
  if (!/^\S+@\S+\.\S+$/.test(form.value.email)) next.email = 'Informe um e-mail válido.'
  if (digits(form.value.phone, 11).length < 10) next.phone = 'Informe um telefone com DDD.'
  if (mode.value === 'delivery') {
    if (digits(form.value.cep, 8).length !== 8) next.cep = 'Informe um CEP válido.'
    if (!form.value.address.trim()) next.address = 'Informe a rua.'
    if (!form.value.number.trim()) next.number = 'Informe o número.'
  }
  if (payment.value === 'card') {
    if (digits(card.value.number, 16).length < 13) next.cardNumber = 'Número do cartão incompleto.'
    if (!card.value.name.trim()) next.cardName = 'Informe o nome impresso no cartão.'
    if (digits(card.value.expiry, 4).length !== 4) next.expiry = 'Validade inválida.'
    if (digits(card.value.cvv, 4).length < 3) next.cvv = 'CVV inválido.'
  }
  errors.value = next
  return Object.keys(next).length === 0
}

async function copyPix() {
  try {
    await navigator.clipboard.writeText(pixCode)
    copied.value = true
    window.setTimeout(() => (copied.value = false), 2000)
  } catch {
    copied.value = false
  }
}

function submit() {
  if (!cart.items.length) return
  if (!validate()) return

  const items: OrderItem[] = cart.items.map(({ product, qty }) => ({
    productId: product.id,
    name: product.name,
    unit: product.unit,
    price: product.price,
    qty,
    image: product.image,
    producerId: product.producerId,
    producerName: catalog.producerById(product.producerId)?.name ?? '',
  }))

  const address =
    mode.value === 'delivery'
      ? {
          cep: form.value.cep,
          street: form.value.address,
          number: form.value.number,
          complement: form.value.complement,
          city: 'São Paulo',
          state: 'SP',
        }
      : null

  if (address) {
    const exists = profile.addresses.some(
      (saved) =>
        saved.cep === address.cep &&
        saved.street === address.street &&
        saved.number === address.number,
    )
    if (!exists) {
      profile.addAddress({
        ...address,
        label: profile.addresses.length === 0 ? 'Casa' : 'Endereço',
        isDefault: profile.addresses.length === 0,
      })
    }
  }

  const order = orders.create({
    items,
    customer: {
      name: form.value.name.trim(),
      email: form.value.email.trim(),
      phone: form.value.phone,
    },
    address,
    fulfillment: mode.value,
    payment: payment.value,
    windowLabel: windows.find((item) => item.value === form.value.window)?.label ?? '',
    pickupProducerId:
      mode.value === 'pickup' ? (items[0]?.producerId ?? null) : null,
    subtotal: cart.subtotal,
    deliveryFee: deliveryFee.value,
    total: total.value,
  })

  cart.clear()
  router.push({ name: 'pedido-confirmacao', params: { id: order.id } })
}
</script>

<template>
  <div class="container-page py-8 lg:py-10">
    <nav class="text-xs text-gray-500" aria-label="Trilha de navegação">
      <RouterLink to="/" class="hover:text-brand-700">Início</RouterLink>
      <span class="mx-1.5">/</span>
      <RouterLink to="/carrinho" class="hover:text-brand-700">Carrinho</RouterLink>
      <span class="mx-1.5">/</span>
      <span class="text-gray-700">Checkout</span>
    </nav>

    <!-- Checkout -->
    <div v-if="cart.items.length">
      <div class="mt-3 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 class="text-3xl font-extrabold tracking-tight text-gray-900">Finalizar compra</h1>
          <p class="mt-1 text-sm text-gray-600">{{ cart.count }} itens · {{ cart.producerCount }} produtores</p>
        </div>
        <ol class="hidden items-center gap-2 text-xs font-medium text-gray-500 sm:flex">
          <li class="rounded-full bg-brand-600 px-3 py-1.5 text-white">1. Entrega</li>
          <li class="rounded-full bg-gray-100 px-3 py-1.5">2. Pagamento</li>
          <li class="rounded-full bg-gray-100 px-3 py-1.5">3. Revisão</li>
        </ol>
      </div>

      <div class="mt-6 grid gap-8 lg:grid-cols-[1fr_360px]">
        <div class="space-y-5">
          <!-- Contato -->
          <section class="rounded-card border border-gray-100 bg-white p-5 shadow-soft">
            <div class="flex flex-wrap items-center justify-between gap-3">
              <h2 class="text-lg font-bold text-gray-900">Seus dados</h2>
              <button
                type="button"
                data-autofill
                class="inline-flex items-center gap-1.5 rounded-full border border-brand-200 px-3 py-1.5 text-xs font-semibold text-brand-800 transition hover:bg-brand-50"
                @click="fillExample"
              >
                <font-awesome-icon :icon="faWandMagicSparkles" />
                Preencher com dados fictícios
              </button>
            </div>
            <p v-if="exampleFilled" class="mt-2 text-xs text-brand-700" role="status" aria-live="polite">
              Dados de exemplo preenchidos. Ajuste o que quiser antes de confirmar.
            </p>
            <div class="mt-4 grid gap-4 sm:grid-cols-2">
              <div class="sm:col-span-2">
                <label for="nome" class="text-sm font-medium text-gray-800">Nome completo</label>
                <input
                  id="nome"
                  v-model="form.name"
                  type="text"
                  autocomplete="name"
                  class="mt-1 h-11 w-full rounded-xl border border-gray-200 px-3 text-sm focus:border-brand-400"
                  placeholder="Como podemos te chamar?"
                />
                <p v-if="errors.name" class="mt-1 text-xs text-tomato-600">{{ errors.name }}</p>
              </div>
              <div>
                <label for="email-checkout" class="text-sm font-medium text-gray-800">E-mail</label>
                <input
                  id="email-checkout"
                  v-model="form.email"
                  type="email"
                  autocomplete="email"
                  class="mt-1 h-11 w-full rounded-xl border border-gray-200 px-3 text-sm focus:border-brand-400"
                  placeholder="voce@exemplo.com"
                />
                <p v-if="errors.email" class="mt-1 text-xs text-tomato-600">{{ errors.email }}</p>
              </div>
              <div>
                <label for="telefone" class="text-sm font-medium text-gray-800">Telefone</label>
                <input
                  id="telefone"
                  :value="form.phone"
                  type="tel"
                  autocomplete="tel"
                  class="mt-1 h-11 w-full rounded-xl border border-gray-200 px-3 text-sm focus:border-brand-400"
                  placeholder="(11) 90000-0000"
                  @input="maskPhone"
                />
                <p v-if="errors.phone" class="mt-1 text-xs text-tomato-600">{{ errors.phone }}</p>
              </div>
            </div>
          </section>

          <!-- Entrega -->
          <section class="rounded-card border border-gray-100 bg-white p-5 shadow-soft">
            <h2 class="text-lg font-bold text-gray-900">Entrega</h2>

            <div class="mt-3 grid gap-2 sm:grid-cols-2">
              <label
                class="flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-sm"
                :class="mode === 'delivery' ? 'border-brand-400 bg-brand-50' : 'border-gray-200'"
              >
                <input v-model="mode" type="radio" value="delivery" class="mt-0.5 accent-brand-600" />
                <span>
                  <span class="flex items-center gap-2 font-semibold text-gray-900">
                    <font-awesome-icon :icon="faTruckFast" class="text-brand-600" />
                    Receber em casa
                  </span>
                  <span class="mt-0.5 block text-xs text-gray-600">Entrega pelo produtor ou parceiro</span>
                </span>
              </label>

              <label
                class="flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-sm"
                :class="mode === 'pickup' ? 'border-brand-400 bg-brand-50' : 'border-gray-200'"
              >
                <input v-model="mode" type="radio" value="pickup" class="mt-0.5 accent-brand-600" />
                <span>
                  <span class="flex items-center gap-2 font-semibold text-gray-900">
                    <font-awesome-icon :icon="faStore" class="text-brand-600" />
                    Retirar na fazenda
                  </span>
                  <span class="mt-0.5 block text-xs text-gray-600">Sem taxa de entrega</span>
                </span>
              </label>
            </div>

            <div v-if="mode === 'delivery'" class="mt-4 grid gap-4 sm:grid-cols-6">
              <div class="sm:col-span-2">
                <label for="cep" class="text-sm font-medium text-gray-800">CEP</label>
                <input
                  id="cep"
                  :value="form.cep"
                  inputmode="numeric"
                  autocomplete="postal-code"
                  class="mt-1 h-11 w-full rounded-xl border border-gray-200 px-3 text-sm focus:border-brand-400"
                  placeholder="00000-000"
                  @input="maskCep"
                />
                <p v-if="errors.cep" class="mt-1 text-xs text-tomato-600">{{ errors.cep }}</p>
              </div>
              <div class="sm:col-span-3">
                <label for="rua" class="text-sm font-medium text-gray-800">Rua</label>
                <input
                  id="rua"
                  v-model="form.address"
                  type="text"
                  autocomplete="street-address"
                  class="mt-1 h-11 w-full rounded-xl border border-gray-200 px-3 text-sm focus:border-brand-400"
                  placeholder="Rua das Acácias"
                />
                <p v-if="errors.address" class="mt-1 text-xs text-tomato-600">{{ errors.address }}</p>
              </div>
              <div class="sm:col-span-1">
                <label for="numero" class="text-sm font-medium text-gray-800">Nº</label>
                <input
                  id="numero"
                  v-model="form.number"
                  type="text"
                  class="mt-1 h-11 w-full rounded-xl border border-gray-200 px-3 text-sm focus:border-brand-400"
                  placeholder="123"
                />
                <p v-if="errors.number" class="mt-1 text-xs text-tomato-600">{{ errors.number }}</p>
              </div>
              <div class="sm:col-span-6">
                <label for="complemento" class="text-sm font-medium text-gray-800">Complemento (opcional)</label>
                <input
                  id="complemento"
                  v-model="form.complement"
                  type="text"
                  class="mt-1 h-11 w-full rounded-xl border border-gray-200 px-3 text-sm focus:border-brand-400"
                  placeholder="Apto 42, portão azul..."
                />
              </div>
            </div>

            <div class="mt-4">
              <label for="janela" class="text-sm font-medium text-gray-800">Janela de {{ mode === 'pickup' ? 'retirada' : 'entrega' }}</label>
              <select
                id="janela"
                v-model="form.window"
                class="mt-1 h-11 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm focus:border-brand-400"
              >
                <option v-for="window in windows" :key="window.value" :value="window.value">
                  {{ window.label }}
                </option>
              </select>
            </div>
          </section>

          <!-- Pagamento -->
          <section class="rounded-card border border-gray-100 bg-white p-5 shadow-soft">
            <div class="flex items-center justify-between">
              <h2 class="text-lg font-bold text-gray-900">Pagamento</h2>
              <BaseBadge tone="neutral">
                <font-awesome-icon :icon="faLock" />
                Simulado
              </BaseBadge>
            </div>

            <div class="mt-3 grid grid-cols-2 gap-2">
              <button
                type="button"
                class="flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition"
                :class="payment === 'pix' ? 'border-brand-400 bg-brand-50 text-brand-800' : 'border-gray-200 text-gray-700'"
                @click="payment = 'pix'"
              >
                <font-awesome-icon :icon="faSeedling" />
                Pix
              </button>
              <button
                type="button"
                class="flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition"
                :class="payment === 'card' ? 'border-brand-400 bg-brand-50 text-brand-800' : 'border-gray-200 text-gray-700'"
                @click="payment = 'card'"
              >
                <font-awesome-icon :icon="faCreditCard" />
                Cartão
              </button>
            </div>

            <div v-if="payment === 'pix'" class="mt-4 grid gap-4 sm:grid-cols-[auto_1fr] sm:items-center">
              <div class="rounded-xl border border-gray-200 p-3">
                <img v-if="qr" :src="qr" alt="QR code Pix de demonstração" class="h-40 w-40" />
              </div>
              <div>
                <p class="text-sm font-medium text-gray-900">Pague com Pix para confirmar</p>
                <p class="mt-1 text-xs leading-relaxed text-gray-600">
                  Este QR code é apenas uma demonstração. O pedido é confirmado ao clicar em finalizar.
                </p>
                <button
                  type="button"
                  class="mt-2 inline-flex h-9 items-center gap-2 rounded-full border border-gray-200 px-3 text-xs font-semibold text-gray-700 hover:border-brand-300"
                  @click="copyPix"
                >
                  <font-awesome-icon :icon="copied ? faCheck : faArrowRight" />
                  {{ copied ? 'Código copiado' : 'Copiar código copia e cola' }}
                </button>
              </div>
            </div>

            <div v-else class="mt-4 grid gap-4 sm:grid-cols-2">
              <div class="sm:col-span-2">
                <label for="cartao" class="text-sm font-medium text-gray-800">Número do cartão</label>
                <input
                  id="cartao"
                  :value="card.number"
                  inputmode="numeric"
                  autocomplete="cc-number"
                  class="mt-1 h-11 w-full rounded-xl border border-gray-200 px-3 text-sm focus:border-brand-400"
                  placeholder="0000 0000 0000 0000"
                  @input="maskCard"
                />
                <p v-if="errors.cardNumber" class="mt-1 text-xs text-tomato-600">{{ errors.cardNumber }}</p>
              </div>
              <div class="sm:col-span-2">
                <label for="titular" class="text-sm font-medium text-gray-800">Nome impresso no cartão</label>
                <input
                  id="titular"
                  v-model="card.name"
                  type="text"
                  autocomplete="cc-name"
                  class="mt-1 h-11 w-full rounded-xl border border-gray-200 px-3 text-sm focus:border-brand-400"
                  placeholder="ANA C SOUZA"
                />
                <p v-if="errors.cardName" class="mt-1 text-xs text-tomato-600">{{ errors.cardName }}</p>
              </div>
              <div>
                <label for="validade" class="text-sm font-medium text-gray-800">Validade</label>
                <input
                  id="validade"
                  :value="card.expiry"
                  inputmode="numeric"
                  autocomplete="cc-exp"
                  class="mt-1 h-11 w-full rounded-xl border border-gray-200 px-3 text-sm focus:border-brand-400"
                  placeholder="MM/AA"
                  @input="maskExpiry"
                />
                <p v-if="errors.expiry" class="mt-1 text-xs text-tomato-600">{{ errors.expiry }}</p>
              </div>
              <div>
                <label for="cvv" class="text-sm font-medium text-gray-800">CVV</label>
                <input
                  id="cvv"
                  v-model="card.cvv"
                  inputmode="numeric"
                  autocomplete="cc-csc"
                  class="mt-1 h-11 w-full rounded-xl border border-gray-200 px-3 text-sm focus:border-brand-400"
                  placeholder="123"
                  maxlength="4"
                  @input="card.cvv = digits(card.cvv, 4)"
                />
                <p v-if="errors.cvv" class="mt-1 text-xs text-tomato-600">{{ errors.cvv }}</p>
              </div>
            </div>
          </section>
        </div>

        <!-- Resumo -->
        <aside class="lg:sticky lg:top-24 lg:self-start">
          <div class="rounded-card border border-gray-100 bg-white p-5 shadow-soft">
            <h2 class="text-lg font-bold text-gray-900">Seu pedido</h2>

            <ul class="mt-4 max-h-64 space-y-3 overflow-y-auto pr-1">
              <li v-for="item in cart.items" :key="item.product.id" class="flex gap-3">
                <img :src="item.product.image" :alt="item.product.name" class="h-12 w-12 rounded-lg object-cover" />
                <div class="min-w-0 flex-1">
                  <p class="line-clamp-1 text-sm font-medium text-gray-900">{{ item.product.name }}</p>
                  <p class="text-xs text-gray-500">{{ item.qty }} × {{ brl(item.product.price) }}</p>
                </div>
                <p class="text-sm font-semibold text-gray-900">{{ brl(item.total) }}</p>
              </li>
            </ul>

            <dl class="mt-4 space-y-2 border-t border-gray-100 pt-4 text-sm">
              <div class="flex justify-between">
                <dt class="text-gray-600">Subtotal</dt>
                <dd class="font-medium">{{ brl(cart.subtotal) }}</dd>
              </div>
              <div class="flex justify-between">
                <dt class="text-gray-600">Entrega</dt>
                <dd class="font-medium" :class="deliveryFee === 0 ? 'text-brand-700' : ''">
                  {{ deliveryFee === 0 ? 'Grátis' : brl(deliveryFee) }}
                </dd>
              </div>
              <div class="flex justify-between border-t border-gray-100 pt-3 text-base">
                <dt class="font-semibold">Total</dt>
                <dd class="font-extrabold text-gray-900">{{ brl(total) }}</dd>
              </div>
            </dl>

            <BaseButton block size="lg" class="mt-5" @click="submit">
              Confirmar pedido
              <font-awesome-icon :icon="faArrowRight" />
            </BaseButton>

            <p class="mt-3 text-center text-[11px] leading-relaxed text-gray-500">
              Nenhuma cobrança real é feita. Seus dados ficam só neste navegador.
            </p>
          </div>
        </aside>
      </div>
    </div>

    <!-- Carrinho vazio -->
    <div v-else class="mx-auto mt-10 max-w-lg rounded-card border border-dashed border-gray-200 bg-white p-10 text-center">
      <h1 class="text-xl font-bold text-gray-900">Seu carrinho está vazio</h1>
      <p class="mt-1 text-sm text-gray-600">Adicione produtos antes de finalizar a compra.</p>
      <RouterLink
        to="/mercado"
        class="mt-5 inline-flex h-11 items-center rounded-full bg-brand-600 px-5 text-sm font-semibold text-white hover:bg-brand-700"
        @click="router.push('/mercado')"
      >
        Ir ao mercado
      </RouterLink>
    </div>
  </div>
</template>
