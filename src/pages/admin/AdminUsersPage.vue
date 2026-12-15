<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  faBan,
  faCircleCheck,
  faMagnifyingGlass,
  faMotorcycle,
  faShoppingBasket,
  faTractor,
  faUserShield,
  faUsers,
} from '@fortawesome/free-solid-svg-icons'
import { useAdminStore, type AdminUser } from '@/stores/admin'
import { initials } from '@/services/format'
import BaseBadge from '@/components/ui/BaseBadge.vue'

type RoleFilter = 'todos' | AdminUser['role']

const store = useAdminStore()
const query = ref('')
const role = ref<RoleFilter>('todos')
const notice = ref('')

const roles: Array<{ value: RoleFilter; label: string }> = [
  { value: 'todos', label: 'Todos' },
  { value: 'buyer', label: 'Compradores' },
  { value: 'producer', label: 'Produtores' },
  { value: 'courier', label: 'Entregadores' },
  { value: 'admin', label: 'Equipe' },
]

const roleLabels: Record<AdminUser['role'], string> = {
  buyer: 'Comprador',
  producer: 'Produtor',
  courier: 'Entregador',
  admin: 'Admin',
}

const roleIcons = {
  buyer: faShoppingBasket,
  producer: faTractor,
  courier: faMotorcycle,
  admin: faUserShield,
}

const filtered = computed(() => {
  const term = query.value.trim().toLowerCase()
  return store.users.filter((entry) => {
    if (role.value !== 'todos' && entry.role !== role.value) return false
    if (!term) return true
    return `${entry.name} ${entry.email}`.toLowerCase().includes(term)
  })
})

const stats = computed(() => ({
  total: store.users.length,
  buyers: store.users.filter((entry) => entry.role === 'buyer').length,
  producers: store.users.filter((entry) => entry.role === 'producer').length,
  couriers: store.users.filter((entry) => entry.role === 'courier').length,
  blocked: store.users.filter((entry) => entry.status === 'blocked').length,
}))

function toggle(entry: AdminUser) {
  store.toggleUser(entry.id)
  notice.value =
    entry.status === 'active'
      ? `${entry.name} foi bloqueado. O acesso fica suspenso nesta demonstração.`
      : `${entry.name} foi desbloqueado.`
  window.setTimeout(() => (notice.value = ''), 4000)
}

function formatDate(iso: string) {
  return new Intl.DateTimeFormat('pt-BR', { month: 'short', year: 'numeric' }).format(new Date(iso))
}
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 class="text-xl font-bold text-gray-900">Usuários</h2>
        <p class="text-sm text-gray-600">Busque, acompanhe o histórico e bloqueie acessos.</p>
      </div>
      <BaseBadge tone="brand">{{ stats.total }} cadastrados</BaseBadge>
    </div>

    <div
      v-if="notice"
      class="rounded-card border border-brand-200 bg-brand-50 px-4 py-3 text-sm font-medium text-brand-800"
      aria-live="polite"
    >
      {{ notice }}
    </div>

    <div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <div class="card-surface p-4">
        <div class="flex items-center justify-between">
          <p class="text-xs font-semibold uppercase tracking-wide text-gray-500">Compradores</p>
          <font-awesome-icon :icon="faShoppingBasket" class="text-brand-600" />
        </div>
        <p class="mt-2 text-xl font-extrabold text-gray-900">{{ stats.buyers }}</p>
      </div>
      <div class="card-surface p-4">
        <div class="flex items-center justify-between">
          <p class="text-xs font-semibold uppercase tracking-wide text-gray-500">Produtores</p>
          <font-awesome-icon :icon="faTractor" class="text-brand-600" />
        </div>
        <p class="mt-2 text-xl font-extrabold text-gray-900">{{ stats.producers }}</p>
      </div>
      <div class="card-surface p-4">
        <div class="flex items-center justify-between">
          <p class="text-xs font-semibold uppercase tracking-wide text-gray-500">Entregadores</p>
          <font-awesome-icon :icon="faMotorcycle" class="text-brand-600" />
        </div>
        <p class="mt-2 text-xl font-extrabold text-gray-900">{{ stats.couriers }}</p>
      </div>
      <div class="card-surface p-4">
        <div class="flex items-center justify-between">
          <p class="text-xs font-semibold uppercase tracking-wide text-gray-500">Bloqueados</p>
          <font-awesome-icon :icon="faBan" class="text-tomato-600" />
        </div>
        <p class="mt-2 text-xl font-extrabold text-gray-900">{{ stats.blocked }}</p>
      </div>
    </div>

    <div class="card-surface p-4">
      <div class="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div class="flex gap-1 overflow-x-auto rounded-full border border-gray-200 bg-gray-50 p-1">
          <button
            v-for="option in roles"
            :key="option.value"
            type="button"
            class="shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition"
            :class="
              role === option.value
                ? 'bg-white text-brand-800 shadow-sm'
                : 'text-gray-500 hover:text-gray-800'
            "
            @click="role = option.value"
          >
            {{ option.label }}
          </button>
        </div>

        <label class="flex items-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-2">
          <font-awesome-icon :icon="faMagnifyingGlass" class="text-xs text-gray-400" />
          <input
            v-model="query"
            type="search"
            placeholder="Buscar nome ou e-mail…"
            aria-label="Buscar usuários"
            class="w-full bg-transparent text-sm lg:w-56"
          />
        </label>
      </div>
    </div>

    <section class="card-surface overflow-hidden">
      <div v-if="!filtered.length" class="p-10 text-center">
        <span class="mx-auto grid h-12 w-12 place-items-center rounded-full bg-brand-50 text-brand-700">
          <font-awesome-icon :icon="faUsers" />
        </span>
        <p class="mt-3 text-sm font-semibold text-gray-900">Nenhum usuário encontrado</p>
        <p class="mt-1 text-xs text-gray-500">Tente outro nome, e-mail ou perfil.</p>
      </div>

      <div v-else class="overflow-x-auto">
        <table class="w-full min-w-[680px] text-left text-sm">
          <thead>
            <tr class="border-b border-gray-100 bg-gray-50/60 text-[11px] uppercase tracking-wide text-gray-500">
              <th scope="col" class="px-4 py-2.5 font-semibold">Usuário</th>
              <th scope="col" class="px-4 py-2.5 font-semibold">Perfil</th>
              <th scope="col" class="px-4 py-2.5 font-semibold">Desde</th>
              <th scope="col" class="px-4 py-2.5 text-right font-semibold">Pedidos</th>
              <th scope="col" class="px-4 py-2.5 text-right font-semibold">Status</th>
              <th scope="col" class="px-4 py-2.5 text-right font-semibold">Ação</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-50">
            <tr v-for="entry in filtered" :key="entry.id" :class="entry.status === 'blocked' ? 'bg-gray-50/60' : ''">
              <td class="px-4 py-3">
                <div class="flex items-center gap-2.5">
                  <span class="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-100 text-[11px] font-bold text-brand-800">
                    {{ initials(entry.name) }}
                  </span>
                  <div class="min-w-0">
                    <p class="truncate font-semibold text-gray-900">{{ entry.name }}</p>
                    <p class="truncate text-[11px] text-gray-500">{{ entry.email }}</p>
                  </div>
                </div>
              </td>
              <td class="px-4 py-3">
                <span class="inline-flex items-center gap-1.5 text-xs text-gray-700">
                  <font-awesome-icon :icon="roleIcons[entry.role as AdminUser['role']]" class="text-[10px] text-brand-600" />
                  {{ roleLabels[entry.role] }}
                </span>
              </td>
              <td class="px-4 py-3 text-xs capitalize text-gray-600">{{ formatDate(entry.joinedAt) }}</td>
              <td class="px-4 py-3 text-right text-gray-700">{{ entry.orders }}</td>
              <td class="px-4 py-3 text-right">
                <BaseBadge :tone="entry.status === 'active' ? 'success' : 'tomato'">
                  {{ entry.status === 'active' ? 'Ativo' : 'Bloqueado' }}
                </BaseBadge>
              </td>
              <td class="px-4 py-3 text-right">
                <button
                  type="button"
                  class="inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-[11px] font-semibold transition"
                  :class="
                    entry.status === 'active'
                      ? 'border-gray-200 text-gray-700 hover:border-tomato-300 hover:text-tomato-700'
                      : 'border-brand-200 text-brand-800 hover:border-brand-400'
                  "
                  @click="toggle(entry)"
                >
                  <font-awesome-icon :icon="entry.status === 'active' ? faBan : faCircleCheck" class="text-[9px]" />
                  {{ entry.status === 'active' ? 'Bloquear' : 'Desbloquear' }}
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <p class="rounded-card border border-dashed border-gray-200 bg-white px-4 py-3 text-[11px] leading-relaxed text-gray-500">
      Bloqueios são simulados e ficam salvos neste navegador. Nenhum e-mail é enviado.
    </p>
  </div>
</template>
