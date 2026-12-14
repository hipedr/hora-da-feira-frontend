<script setup lang="ts">
import { computed } from 'vue'
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core'
import {
  faBagShopping,
  faCheck,
  faClipboardCheck,
  faHouseChimney,
  faSeedling,
  faStore,
  faTruckFast,
} from '@fortawesome/free-solid-svg-icons'
import type { Order, OrderStatus } from '@/types'
import {
  formatEventTime,
  statusDescription,
  statusFlow,
  statusLabels,
  statusStep,
} from '@/services/orders'

const props = defineProps<{ order: Order }>()

const icons: Record<OrderStatus, IconDefinition> = {
  confirmed: faClipboardCheck,
  preparing: faSeedling,
  dispatched: faTruckFast,
  ready: faStore,
  delivered: faHouseChimney,
  picked_up: faBagShopping,
  cancelled: faClipboardCheck,
}

const steps = computed(() =>
  statusFlow(props.order.fulfillment).map((status) => ({
    status,
    label: statusLabels[status],
    description: statusDescription(status),
    at: props.order.events.find((event) => event.status === status)?.at,
    state: statusStep(props.order, status),
    icon: icons[status],
  })),
)

const circleClasses: Record<'done' | 'current' | 'upcoming', string> = {
  done: 'border-brand-600 bg-brand-600 text-white',
  current: 'border-brand-500 bg-brand-50 text-brand-700 ring-4 ring-brand-100',
  upcoming: 'border-gray-200 bg-white text-gray-300',
}

const textClasses: Record<'done' | 'current' | 'upcoming', string> = {
  done: 'text-gray-900',
  current: 'text-brand-800',
  upcoming: 'text-gray-400',
}
</script>

<template>
  <ol class="space-y-0">
    <li
      v-for="(step, index) in steps"
      :key="step.status"
      class="relative flex gap-4"
      :class="index < steps.length - 1 ? 'pb-6' : ''"
    >
      <div class="flex flex-col items-center">
        <span
          class="grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 transition-colors"
          :class="circleClasses[step.state]"
        >
          <font-awesome-icon :icon="step.state === 'done' ? faCheck : step.icon" class="text-sm" />
        </span>
        <span
          v-if="index < steps.length - 1"
          class="mt-1 w-0.5 flex-1 rounded-full"
          :class="step.state === 'done' ? 'bg-brand-500' : 'bg-gray-200'"
        />
      </div>
      <div class="pt-1">
        <p class="text-sm font-semibold" :class="textClasses[step.state]">{{ step.label }}</p>
        <p
          class="mt-0.5 text-xs leading-relaxed"
          :class="step.state === 'upcoming' ? 'text-gray-400' : 'text-gray-600'"
        >
          {{ step.description }}
        </p>
        <p v-if="step.at && step.state !== 'upcoming'" class="mt-1 text-[11px] font-medium text-gray-400">
          {{ formatEventTime(step.at) }}
        </p>
      </div>
    </li>
  </ol>
</template>
