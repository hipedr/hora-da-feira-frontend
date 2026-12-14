<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core'
import {
  faAppleWhole,
  faBottleWater,
  faBreadSlice,
  faCarrot,
  faCircleCheck,
  faEgg,
  faJar,
  faPen,
  faPlus,
  faSeedling,
  faTag,
  faTrashCan,
  faWheatAwn,
  faXmark,
} from '@fortawesome/free-solid-svg-icons'
import { useAdminStore, type AdminCategory } from '@/stores/admin'
import { useCatalogStore } from '@/stores/catalog'
import BaseBadge from '@/components/ui/BaseBadge.vue'

const store = useAdminStore()
const catalog = useCatalogStore()

const iconMap: Record<string, IconDefinition> = {
  carrot: faCarrot,
  apple: faAppleWhole,
  egg: faEgg,
  bread: faBreadSlice,
  wheat: faWheatAwn,
  jar: faJar,
  seedling: faSeedling,
  bottle: faBottleWater,
}

const notice = ref('')
const editing = ref<string | null>(null)
const adding = ref(false)

const draft = reactive({ name: '', blurb: '', banner: '', icon: 'seedling' })
const editDraft = reactive({ name: '', blurb: '', banner: '' })

const productCount = (slug: string) =>
  catalog.allProducts.filter((product) => product.category === slug).length

const activeCount = computed(() => store.categories.filter((entry) => entry.active).length)
const featuredCount = computed(() => store.categories.filter((entry) => entry.featured).length)

function flash(message: string) {
  notice.value = message
  window.setTimeout(() => (notice.value = ''), 4000)
}

function startEdit(entry: AdminCategory) {
  editing.value = entry.slug
  adding.value = false
  editDraft.name = entry.name
  editDraft.blurb = entry.blurb
  editDraft.banner = entry.banner
}

function saveEdit(entry: AdminCategory) {
  if (!editDraft.name.trim()) return
  store.saveCategory({
    ...entry,
    name: editDraft.name.trim(),
    blurb: editDraft.blurb.trim(),
    banner: editDraft.banner.trim(),
  })
  editing.value = null
  flash(`Categoria ${editDraft.name.trim()} atualizada na vitrine.`)
}

function slugify(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

function addCategory() {
  const name = draft.name.trim()
  if (name.length < 3) return
  const slug = slugify(name)
  if (store.categories.some((entry) => entry.slug === slug)) {
    flash('Já existe uma categoria com esse nome.')
    return
  }
  store.saveCategory({
    slug,
    name,
    blurb: draft.blurb.trim() || 'Nova categoria da vitrine.',
    icon: draft.icon,
    active: true,
    featured: false,
    banner: draft.banner.trim(),
  })
  draft.name = ''
  draft.blurb = ''
  draft.banner = ''
  adding.value = false
  flash(`${name} criada. Já aparece na curadoria da vitrine.`)
}

function remove(entry: AdminCategory) {
  store.removeCategory(entry.slug)
  if (editing.value === entry.slug) editing.value = null
  flash(`${entry.name} removida da vitrine.`)
}
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 class="text-xl font-bold text-gray-900">Categorias</h2>
        <p class="text-sm text-gray-600">Organize a vitrine, destaque coleções e edite banners.</p>
      </div>
      <button
        type="button"
        class="inline-flex h-10 items-center gap-2 rounded-full bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700"
        @click="adding = !adding; editing = null"
      >
        <font-awesome-icon :icon="adding ? faXmark : faPlus" />
        {{ adding ? 'Fechar' : 'Nova categoria' }}
      </button>
    </div>

    <div
      v-if="notice"
      class="rounded-card border border-brand-200 bg-brand-50 px-4 py-3 text-sm font-medium text-brand-800"
      aria-live="polite"
    >
      {{ notice }}
    </div>

    <div class="grid gap-3 sm:grid-cols-3">
      <div class="card-surface p-4">
        <p class="text-xs font-semibold uppercase tracking-wide text-gray-500">Categorias</p>
        <p class="mt-2 text-xl font-extrabold text-gray-900">{{ store.categories.length }}</p>
        <p class="text-xs text-gray-500">{{ activeCount }} visíveis na vitrine</p>
      </div>
      <div class="card-surface p-4">
        <p class="text-xs font-semibold uppercase tracking-wide text-gray-500">Em destaque</p>
        <p class="mt-2 text-xl font-extrabold text-gray-900">{{ featuredCount }}</p>
        <p class="text-xs text-gray-500">no carrossel da home</p>
      </div>
      <div class="card-surface p-4">
        <p class="text-xs font-semibold uppercase tracking-wide text-gray-500">Produtos</p>
        <p class="mt-2 text-xl font-extrabold text-gray-900">{{ catalog.allProducts.length }}</p>
        <p class="text-xs text-gray-500">distribuídos nas categorias</p>
      </div>
    </div>

    <form
      v-if="adding"
      class="card-surface space-y-3 p-5"
      @submit.prevent="addCategory"
    >
      <h3 class="text-sm font-bold text-gray-900">Nova categoria</h3>
      <div class="grid gap-3 sm:grid-cols-2">
        <label class="block text-sm">
          <span class="mb-1 block font-medium text-gray-700">Nome</span>
          <input
            v-model="draft.name"
            type="text"
            required
            minlength="3"
            placeholder="Ex.: Cogumelos"
            class="h-10 w-full rounded-lg border border-gray-200 px-3 text-sm outline-none focus:border-brand-400"
          />
        </label>
        <label class="block text-sm">
          <span class="mb-1 block font-medium text-gray-700">Ícone</span>
          <select
            v-model="draft.icon"
            class="h-10 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm outline-none focus:border-brand-400"
          >
            <option value="seedling">Folha</option>
            <option value="carrot">Cenoura</option>
            <option value="apple">Maçã</option>
            <option value="egg">Ovo</option>
            <option value="bread">Pão</option>
            <option value="wheat">Trigo</option>
            <option value="jar">Pote</option>
            <option value="bottle">Bebida</option>
          </select>
        </label>
        <label class="block text-sm sm:col-span-2">
          <span class="mb-1 block font-medium text-gray-700">Descrição curta</span>
          <input
            v-model="draft.blurb"
            type="text"
            placeholder="O que o comprador encontra aqui?"
            class="h-10 w-full rounded-lg border border-gray-200 px-3 text-sm outline-none focus:border-brand-400"
          />
        </label>
        <label class="block text-sm sm:col-span-2">
          <span class="mb-1 block font-medium text-gray-700">Banner (opcional)</span>
          <input
            v-model="draft.banner"
            type="text"
            placeholder="Ex.: Colheita da semana com frete reduzido"
            class="h-10 w-full rounded-lg border border-gray-200 px-3 text-sm outline-none focus:border-brand-400"
          />
        </label>
      </div>
      <div class="flex justify-end gap-2">
        <button
          type="button"
          class="inline-flex h-9 items-center rounded-full border border-gray-200 px-4 text-sm font-semibold text-gray-700 hover:border-brand-300"
          @click="adding = false"
        >
          Cancelar
        </button>
        <button
          type="submit"
          class="inline-flex h-9 items-center gap-1.5 rounded-full bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700"
        >
          <font-awesome-icon :icon="faPlus" class="text-[10px]" />
          Criar categoria
        </button>
      </div>
    </form>

    <ul class="grid gap-3 lg:grid-cols-2">
      <li v-for="entry in store.categories" :key="entry.slug" class="card-surface p-4">
        <div class="flex items-start gap-3">
          <span class="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700">
            <font-awesome-icon :icon="iconMap[entry.icon] ?? faTag" />
          </span>
          <div class="min-w-0 flex-1">
            <div class="flex flex-wrap items-center gap-2">
              <p class="text-sm font-bold text-gray-900">{{ entry.name }}</p>
              <BaseBadge :tone="entry.active ? 'success' : 'neutral'">
                {{ entry.active ? 'Ativa' : 'Oculta' }}
              </BaseBadge>
              <BaseBadge v-if="entry.featured" tone="brand">Destaque</BaseBadge>
            </div>
            <p class="mt-0.5 text-xs text-gray-600">{{ entry.blurb }}</p>
            <p class="mt-1 text-[11px] text-gray-400">
              /{{ entry.slug }} · {{ productCount(entry.slug) }} produtos
            </p>
          </div>
          <button
            type="button"
            class="grid h-8 w-8 place-items-center rounded-full text-gray-500 transition hover:bg-gray-100 hover:text-brand-700"
            :aria-label="`Editar ${entry.name}`"
            @click="startEdit(entry)"
          >
            <font-awesome-icon :icon="faPen" class="text-xs" />
          </button>
        </div>

        <div v-if="entry.banner" class="mt-3 rounded-lg bg-brand-50/70 px-3 py-2 text-xs font-medium text-brand-800">
          {{ entry.banner }}
        </div>

        <div class="mt-3 flex flex-wrap items-center gap-3 border-t border-gray-100 pt-3">
          <button
            type="button"
            role="switch"
            :aria-checked="entry.active"
            class="inline-flex items-center gap-2 text-xs font-medium text-gray-600"
            @click="store.toggleCategory(entry.slug, 'active')"
          >
            <span
              class="relative h-5 w-9 rounded-full transition-colors"
              :class="entry.active ? 'bg-brand-600' : 'bg-gray-300'"
            >
              <span
                class="absolute top-0.5 h-4 w-4 rounded-full bg-white transition-transform"
                :class="entry.active ? 'translate-x-[18px]' : 'translate-x-0.5'"
              />
            </span>
            {{ entry.active ? 'Visível' : 'Oculta' }}
          </button>

          <button
            type="button"
            role="switch"
            :aria-checked="entry.featured"
            class="inline-flex items-center gap-2 text-xs font-medium text-gray-600"
            @click="store.toggleCategory(entry.slug, 'featured')"
          >
            <span
              class="relative h-5 w-9 rounded-full transition-colors"
              :class="entry.featured ? 'bg-brand-600' : 'bg-gray-300'"
            >
              <span
                class="absolute top-0.5 h-4 w-4 rounded-full bg-white transition-transform"
                :class="entry.featured ? 'translate-x-[18px]' : 'translate-x-0.5'"
              />
            </span>
            Destaque
          </button>

          <button
            v-if="entry.custom"
            type="button"
            class="ml-auto inline-flex items-center gap-1.5 text-xs font-semibold text-tomato-600 hover:underline"
            @click="remove(entry)"
          >
            <font-awesome-icon :icon="faTrashCan" class="text-[10px]" />
            Remover
          </button>
        </div>

        <div v-if="editing === entry.slug" class="mt-3 space-y-2 rounded-lg border border-brand-100 bg-brand-50/40 p-3">
          <label class="block text-xs font-medium text-gray-700">
            Nome
            <input
              v-model="editDraft.name"
              type="text"
              class="mt-1 h-9 w-full rounded-lg border border-gray-200 px-2.5 text-sm outline-none focus:border-brand-400"
            />
          </label>
          <label class="block text-xs font-medium text-gray-700">
            Descrição
            <input
              v-model="editDraft.blurb"
              type="text"
              class="mt-1 h-9 w-full rounded-lg border border-gray-200 px-2.5 text-sm outline-none focus:border-brand-400"
            />
          </label>
          <label class="block text-xs font-medium text-gray-700">
            Banner
            <input
              v-model="editDraft.banner"
              type="text"
              class="mt-1 h-9 w-full rounded-lg border border-gray-200 px-2.5 text-sm outline-none focus:border-brand-400"
            />
          </label>
          <div class="flex justify-end gap-2 pt-1">
            <button
              type="button"
              class="inline-flex h-8 items-center rounded-full border border-gray-200 bg-white px-3 text-xs font-semibold text-gray-700 hover:border-brand-300"
              @click="editing = null"
            >
              Cancelar
            </button>
            <button
              type="button"
              class="inline-flex h-8 items-center gap-1.5 rounded-full bg-brand-600 px-3 text-xs font-semibold text-white hover:bg-brand-700"
              @click="saveEdit(entry)"
            >
              <font-awesome-icon :icon="faCircleCheck" class="text-[9px]" />
              Salvar
            </button>
          </div>
        </div>
      </li>
    </ul>
  </div>
</template>
