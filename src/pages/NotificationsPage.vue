<script setup lang="ts">
import { RouterLink, useRouter } from 'vue-router'
import {
  faBell,
  faBellSlash,
  faCheckDouble,
  faChevronRight,
} from '@fortawesome/free-solid-svg-icons'
import { useNotificationsStore } from '@/stores/notifications'
import BaseBadge from '@/components/ui/BaseBadge.vue'

const router = useRouter()
const notifications = useNotificationsStore()

function open(id: string, to?: string) {
  notifications.markRead(id)
  if (to) router.push(to)
}
</script>

<template>
  <div class="container-page py-8 lg:py-10">
    <nav class="text-xs text-gray-500" aria-label="Trilha de navegação">
      <RouterLink to="/" class="hover:text-brand-700">Início</RouterLink>
      <span class="mx-1.5">/</span>
      <RouterLink :to="{ name: 'conta' }" class="hover:text-brand-700">Minha conta</RouterLink>
      <span class="mx-1.5">/</span>
      <span class="text-gray-700">Notificações</span>
    </nav>

    <div class="mt-3 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 class="flex items-center gap-3 text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
          Notificações
          <BaseBadge v-if="notifications.unread" tone="tomato">
            {{ notifications.unread }} {{ notifications.unread === 1 ? 'nova' : 'novas' }}
          </BaseBadge>
        </h1>
        <p class="mt-1 text-sm text-gray-600">Avisos de pedidos, cestas e produtores da sua região.</p>
      </div>
      <button
        v-if="notifications.unread"
        type="button"
        class="inline-flex h-10 items-center gap-2 rounded-full border border-gray-200 px-4 text-sm font-semibold text-gray-700 transition hover:border-brand-300"
        @click="notifications.markAllRead()"
      >
        <font-awesome-icon :icon="faCheckDouble" />
        Marcar todas como lidas
      </button>
    </div>

    <div
      v-if="!notifications.sorted.length"
      class="mt-6 rounded-card border border-dashed border-gray-200 bg-white px-6 py-16 text-center"
    >
      <span class="mx-auto grid h-16 w-16 place-items-center rounded-full bg-gray-100 text-2xl text-gray-400">
        <font-awesome-icon :icon="faBellSlash" />
      </span>
      <h2 class="mt-4 text-lg font-semibold text-gray-900">Tudo em dia por aqui</h2>
      <p class="mx-auto mt-1 max-w-sm text-sm text-gray-600">
        Quando houver novidades sobre seus pedidos, elas aparecem nesta central.
      </p>
      <RouterLink
        to="/mercado"
        class="mt-5 inline-flex h-11 items-center rounded-full bg-brand-600 px-5 text-sm font-semibold text-white hover:bg-brand-700"
      >
        Explorar o mercado
      </RouterLink>
    </div>

    <ul v-else class="mt-6 space-y-3">
      <li v-for="item in notifications.sorted" :key="item.id">
        <button
          type="button"
          class="flex w-full items-start gap-4 rounded-card border px-5 py-4 text-left transition"
          :class="
            item.read
              ? 'border-gray-100 bg-white hover:border-gray-200'
              : 'border-brand-100 bg-brand-50/50 hover:border-brand-200'
          "
          @click="open(item.id, item.to)"
        >
          <span
            class="mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-full"
            :class="item.read ? 'bg-gray-100 text-gray-400' : 'bg-brand-600 text-white'"
          >
            <font-awesome-icon :icon="faBell" class="text-sm" />
          </span>
          <span class="min-w-0 flex-1">
            <span class="flex flex-wrap items-center gap-2">
              <span class="text-sm font-semibold text-gray-900">{{ item.title }}</span>
              <span v-if="!item.read" class="h-2 w-2 rounded-full bg-tomato-500" aria-label="Não lida" />
            </span>
            <span class="mt-1 block text-sm leading-relaxed text-gray-600">{{ item.body }}</span>
            <span class="mt-1 block text-[11px] text-gray-400">{{ item.time }}</span>
          </span>
          <font-awesome-icon
            v-if="item.to"
            :icon="faChevronRight"
            class="mt-2 shrink-0 text-xs text-gray-300"
          />
        </button>
      </li>
    </ul>

    <p class="mt-6 text-xs leading-relaxed text-gray-500">
      As notificações são simuladas e ficam salvas apenas neste navegador.
    </p>
  </div>
</template>
