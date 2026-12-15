<script setup lang="ts">
import { computed, reactive, ref, useTemplateRef } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import {
  faArrowLeft,
  faCamera,
  faCircleInfo,
  faImage,
  faLeaf,
  faTag,
  faTrashCan,
} from '@fortawesome/free-solid-svg-icons'
import type { CategorySlug } from '@/types'
import { useCatalogStore } from '@/stores/catalog'
import { useProducerStore, type ProductDraft } from '@/stores/producer'
import { brl } from '@/services/format'
import { MAX_PHOTO_BYTES, prepareProductPhoto } from '@/services/imageUpload'
import BaseButton from '@/components/ui/BaseButton.vue'

const route = useRoute()
const router = useRouter()
const catalog = useCatalogStore()
const store = useProducerStore()

const editingId = computed(() => (route.params.id ? String(route.params.id) : null))
const existing = computed(() =>
  editingId.value ? store.products.find((product) => product.id === editingId.value) : undefined,
)

const form = reactive({
  name: existing.value?.name ?? '',
  category: (existing.value?.category ?? 'hortalicas') as CategorySlug,
  price: existing.value?.price ?? 0,
  unit: existing.value?.unit ?? 'unidade',
  stock: existing.value?.stock ?? 0,
  organic: existing.value?.organic ?? true,
  harvest: existing.value?.harvest ?? 'Colhido hoje',
  description: existing.value?.description ?? '',
  tags: existing.value?.tags.join(', ') ?? '',
  image: existing.value?.image ?? '',
})

const errors = ref<Record<string, string>>({})
const saved = ref(false)
const imageBusy = ref(false)
const imageError = ref('')
const photoInput = useTemplateRef<HTMLInputElement>('photoInput')

const preview = computed(() => form.image)

function choosePhoto() {
  photoInput.value?.click()
}

async function onPhotoChange(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return

  imageError.value = ''
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    imageError.value = 'Escolha um arquivo JPG, PNG ou WebP.'
    return
  }
  if (file.size > MAX_PHOTO_BYTES) {
    imageError.value = 'A imagem tem mais de 12 MB. Escolha um arquivo menor.'
    return
  }

  imageBusy.value = true
  try {
    form.image = await prepareProductPhoto(file)
    delete errors.value.image
  } catch {
    imageError.value = 'Não foi possível processar esta imagem. Tente outro arquivo.'
  } finally {
    imageBusy.value = false
  }
}

function removePhoto() {
  form.image = ''
  imageError.value = ''
  errors.value.image = 'Adicione uma foto do produto.'
}

const priceReference = computed(() => {
  const peers = catalog.allProducts.filter(
    (product) => product.category === form.category && product.id !== editingId.value,
  )
  if (!peers.length) return null
  return peers.reduce((sum, product) => sum + product.price, 0) / peers.length
})

const priceHistory = computed(() => {
  if (!existing.value) return []
  const current = existing.value.price
  return [
    { label: 'Preço atual', value: current },
    { label: '30 dias atrás', value: current * 0.94 },
    { label: '90 dias atrás', value: current * 0.88 },
  ]
})

function validate() {
  const next: Record<string, string> = {}
  if (!form.name.trim()) next.name = 'Dê um nome ao produto.'
  if (!(form.price > 0)) next.price = 'Informe um preço maior que zero.'
  if (!form.unit.trim()) next.unit = 'Informe a unidade de venda.'
  if (!Number.isFinite(form.stock) || form.stock < 0) next.stock = 'Informe um estoque válido.'
  if (!form.description.trim()) next.description = 'Descreva o produto para o comprador.'
  if (!form.image) next.image = 'Adicione uma foto do produto.'
  errors.value = next
  return Object.keys(next).length === 0
}

function submit() {
  if (!validate()) return
  const draft: ProductDraft = {
    name: form.name.trim(),
    category: form.category,
    price: Number(form.price),
    unit: form.unit.trim(),
    stock: Math.round(Number(form.stock)),
    organic: form.organic,
    harvest: form.harvest,
    description: form.description.trim(),
    tags: form.tags
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean),
    image: form.image,
  }

  if (editingId.value) {
    store.updateProductDetails(editingId.value, draft)
  } else {
    store.createProduct(draft)
  }
  saved.value = true
  window.setTimeout(() => router.push('/produtor/produtos'), 500)
}
</script>

<template>
  <div class="space-y-5">
    <RouterLink
      to="/produtor/produtos"
      class="inline-flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-brand-700"
    >
      <font-awesome-icon :icon="faArrowLeft" class="text-xs" />
      Voltar para produtos
    </RouterLink>

    <div v-if="editingId && !existing" class="rounded-card border border-dashed border-gray-200 bg-white px-6 py-14 text-center">
      <p class="font-semibold text-gray-900">Produto não encontrado</p>
      <p class="mt-1 text-sm text-gray-600">Ele pode ter sido removido desta demonstração.</p>
      <RouterLink
        to="/produtor/produtos"
        class="mt-4 inline-flex h-10 items-center rounded-full bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700"
      >
        Ver meus produtos
      </RouterLink>
    </div>

    <template v-else>
      <div>
        <h2 class="text-xl font-bold text-gray-900">
          {{ editingId ? 'Editar produto' : 'Novo produto' }}
        </h2>
        <p class="text-sm text-gray-600">
          {{ editingId ? 'Atualize preço, estoque e informações da colheita.' : 'Cadastre o que você tem pronto para vender nesta semana.' }}
        </p>
      </div>

      <div
        v-if="saved"
        class="rounded-card border border-brand-200 bg-brand-50 px-4 py-3 text-sm font-medium text-brand-800"
      >
        {{ editingId ? 'Alterações salvas.' : 'Produto publicado.' }} Voltando para a lista…
      </div>

      <form class="grid gap-5 lg:grid-cols-[1fr_320px]" @submit.prevent="submit">
        <div class="space-y-5">
          <section class="card-surface p-5">
            <h3 class="flex items-center gap-2 font-bold text-gray-900">
              <font-awesome-icon :icon="faLeaf" class="text-brand-600" />
              Dados do produto
            </h3>

            <div class="mt-4 space-y-4">
              <div>
                <label for="np-nome" class="text-sm font-medium text-gray-700">Nome do produto</label>
                <input
                  id="np-nome"
                  v-model="form.name"
                  type="text"
                  placeholder="Ex.: Tomate italiano"
                  class="mt-1 h-11 w-full rounded-lg border border-gray-200 px-3 text-sm focus:border-brand-400"
                  :class="errors.name ? 'border-tomato-400' : ''"
                />
                <p v-if="errors.name" class="mt-1 text-xs text-tomato-700">{{ errors.name }}</p>
              </div>

              <div class="grid gap-4 sm:grid-cols-2">
                <div>
                  <label for="np-categoria" class="text-sm font-medium text-gray-700">Categoria</label>
                  <select
                    id="np-categoria"
                    v-model="form.category"
                    class="mt-1 h-11 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm focus:border-brand-400"
                  >
                    <option v-for="category in catalog.allCategories" :key="category.slug" :value="category.slug">
                      {{ category.name }}
                    </option>
                  </select>
                </div>
                <div>
                  <label for="np-unidade" class="text-sm font-medium text-gray-700">Unidade de venda</label>
                  <input
                    id="np-unidade"
                    v-model="form.unit"
                    type="text"
                    placeholder="kg, unidade, maço, bandeja…"
                    class="mt-1 h-11 w-full rounded-lg border border-gray-200 px-3 text-sm focus:border-brand-400"
                    :class="errors.unit ? 'border-tomato-400' : ''"
                  />
                  <p v-if="errors.unit" class="mt-1 text-xs text-tomato-700">{{ errors.unit }}</p>
                </div>
              </div>

              <div class="grid gap-4 sm:grid-cols-3">
                <div>
                  <label for="np-preco" class="text-sm font-medium text-gray-700">Preço (R$)</label>
                  <input
                    id="np-preco"
                    v-model.number="form.price"
                    type="number"
                    min="0"
                    step="0.1"
                    class="mt-1 h-11 w-full rounded-lg border border-gray-200 px-3 text-sm focus:border-brand-400"
                    :class="errors.price ? 'border-tomato-400' : ''"
                  />
                  <p v-if="errors.price" class="mt-1 text-xs text-tomato-700">{{ errors.price }}</p>
                </div>
                <div>
                  <label for="np-estoque" class="text-sm font-medium text-gray-700">Estoque</label>
                  <input
                    id="np-estoque"
                    v-model.number="form.stock"
                    type="number"
                    min="0"
                    step="1"
                    class="mt-1 h-11 w-full rounded-lg border border-gray-200 px-3 text-sm focus:border-brand-400"
                    :class="errors.stock ? 'border-tomato-400' : ''"
                  />
                  <p v-if="errors.stock" class="mt-1 text-xs text-tomato-700">{{ errors.stock }}</p>
                </div>
                <div>
                  <label for="np-safra" class="text-sm font-medium text-gray-700">Colheita</label>
                  <select
                    id="np-safra"
                    v-model="form.harvest"
                    class="mt-1 h-11 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm focus:border-brand-400"
                  >
                    <option>Colhido hoje</option>
                    <option>Colhido esta semana</option>
                    <option>Sob encomenda</option>
                  </select>
                </div>
              </div>

              <label class="flex items-center gap-2 text-sm text-gray-700">
                <input v-model="form.organic" type="checkbox" class="h-4 w-4 rounded border-gray-300 text-brand-600" />
                Produção orgânica certificada
              </label>

              <div>
                <label for="np-descricao" class="text-sm font-medium text-gray-700">Descrição</label>
                <textarea
                  id="np-descricao"
                  v-model="form.description"
                  rows="3"
                  placeholder="Conte como é cultivado, o sabor e a melhor forma de preparar."
                  class="mt-1 w-full rounded-lg border border-gray-200 p-3 text-sm focus:border-brand-400"
                  :class="errors.description ? 'border-tomato-400' : ''"
                />
                <p v-if="errors.description" class="mt-1 text-xs text-tomato-700">{{ errors.description }}</p>
              </div>

              <div>
                <label for="np-tags" class="text-sm font-medium text-gray-700">Selos e palavras-chave</label>
                <input
                  id="np-tags"
                  v-model="form.tags"
                  type="text"
                  placeholder="Sem agrotóxico, colhido hoje, variedade antiga"
                  class="mt-1 h-11 w-full rounded-lg border border-gray-200 px-3 text-sm focus:border-brand-400"
                />
                <p class="mt-1 text-xs text-gray-500">Separe por vírgulas. Aparecem na página do produto.</p>
              </div>
            </div>
          </section>

          <div class="flex flex-wrap gap-2">
            <BaseButton type="submit" :disabled="saved">
              {{ editingId ? 'Salvar alterações' : 'Publicar produto' }}
            </BaseButton>
            <RouterLink
              to="/produtor/produtos"
              class="inline-flex h-11 items-center rounded-full border border-gray-200 px-5 text-sm font-semibold text-gray-700 hover:border-brand-300"
            >
              Cancelar
            </RouterLink>
          </div>
        </div>

        <aside class="space-y-4">
          <section class="card-surface overflow-hidden">
            <div class="relative">
              <img
                v-if="preview"
                :src="preview"
                alt="Prévia da foto do produto"
                class="h-40 w-full object-cover"
              />
              <div v-else class="grid h-40 place-items-center bg-gray-50 px-4 text-center">
                <div>
                  <font-awesome-icon :icon="faCamera" class="text-2xl text-brand-600" />
                  <p class="mt-2 text-sm font-semibold text-gray-900">Adicione uma foto real do produto</p>
                  <p class="mt-1 text-xs text-gray-500">JPG, PNG ou WebP até 12 MB.</p>
                </div>
              </div>
              <span class="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-gray-500 shadow-sm">
                <font-awesome-icon :icon="faImage" />
                Foto do produto
              </span>
            </div>
            <div class="p-4">
              <div class="flex flex-wrap gap-2">
                <button
                  type="button"
                  class="inline-flex h-9 items-center gap-1.5 rounded-full bg-brand-600 px-3 text-xs font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60"
                  :disabled="imageBusy"
                  @click="choosePhoto"
                >
                  <font-awesome-icon :icon="faCamera" />
                  {{ preview ? 'Trocar foto' : 'Adicionar foto' }}
                </button>
                <button
                  v-if="preview"
                  type="button"
                  class="inline-flex h-9 items-center gap-1.5 rounded-full border border-tomato-200 px-3 text-xs font-semibold text-tomato-700 transition hover:bg-tomato-50"
                  @click="removePhoto"
                >
                  <font-awesome-icon :icon="faTrashCan" />
                  Remover
                </button>
                <input
                  ref="photoInput"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  class="sr-only"
                  aria-label="Selecionar foto do produto"
                  @change="onPhotoChange"
                />
              </div>
              <p v-if="imageBusy" class="mt-2 text-xs text-gray-500" role="status">Processando foto…</p>
              <p v-if="imageError || errors.image" class="mt-2 text-xs text-tomato-700" role="alert">
                {{ imageError || errors.image }}
              </p>
              <p class="mt-2 text-[11px] leading-relaxed text-gray-500">
                A foto aparece na prévia, no mercado e na busca. Ela é reduzida e fica salva só neste navegador.
              </p>

              <p class="mt-4 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-gray-400">
                <font-awesome-icon :icon="faImage" />
                Prévia do anúncio
              </p>
              <p class="mt-2 font-bold text-gray-900">{{ form.name || 'Nome do produto' }}</p>
              <p class="text-xs text-gray-500">
                {{ catalog.categoryName(form.category) }} · {{ form.unit || 'unidade' }}
              </p>
              <p class="mt-2 text-lg font-extrabold text-brand-800">
                {{ brl(Number(form.price) || 0) }}
                <span class="text-xs font-medium text-gray-500">/ {{ form.unit || 'unidade' }}</span>
              </p>
              <p class="mt-2 line-clamp-3 text-xs leading-relaxed text-gray-600">
                {{ form.description || 'Sua descrição aparece aqui para o comprador.' }}
              </p>
              <div class="mt-2 flex flex-wrap gap-1">
                <span
                  v-for="tag in form.tags.split(',').map((t) => t.trim()).filter(Boolean).slice(0, 4)"
                  :key="tag"
                  class="rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-medium text-brand-800"
                >
                  {{ tag }}
                </span>
                <span v-if="form.organic" class="rounded-full bg-brand-600 px-2 py-0.5 text-[10px] font-semibold text-white">
                  Orgânico
                </span>
              </div>
            </div>
          </section>

          <section v-if="priceReference" class="rounded-card border border-brand-100 bg-brand-50/60 p-4">
            <p class="flex items-center gap-1.5 text-xs font-semibold text-brand-900">
              <font-awesome-icon :icon="faCircleInfo" />
              Referência da categoria
            </p>
            <p class="mt-1 text-sm text-brand-800">
              Média de {{ brl(priceReference) }} por item em {{ catalog.categoryName(form.category) }}.
            </p>
            <p class="mt-1 text-[11px] leading-relaxed text-brand-700">
              Valores de demonstração. Você define o preço final.
            </p>
          </section>

          <section v-if="priceHistory.length" class="card-surface p-4">
            <p class="flex items-center gap-1.5 text-xs font-semibold text-gray-700">
              <font-awesome-icon :icon="faTag" />
              Histórico de preço
            </p>
            <ul class="mt-2 space-y-1.5 text-xs">
              <li v-for="entry in priceHistory" :key="entry.label" class="flex items-center justify-between text-gray-600">
                <span>{{ entry.label }}</span>
                <span class="font-semibold text-gray-900">{{ brl(entry.value) }}</span>
              </li>
            </ul>
          </section>
        </aside>
      </form>
    </template>
  </div>
</template>
