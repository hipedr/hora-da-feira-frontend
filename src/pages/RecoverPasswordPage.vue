<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink } from 'vue-router'
import { faArrowLeft, faEnvelope, faPaperPlane, faSeedling } from '@fortawesome/free-solid-svg-icons'
import { photo } from '@/mocks/images'
import logoMark from '@/assets/brand/logo-mark.svg'
import BaseButton from '@/components/ui/BaseButton.vue'

const email = ref('')
const error = ref('')
const sent = ref(false)

function submit() {
  if (!/^\S+@\S+\.\S+$/.test(email.value)) {
    error.value = 'Informe um e-mail válido.'
    return
  }
  error.value = ''
  sent.value = true
}
</script>

<template>
  <div class="container-page py-10 lg:py-16">
    <div class="mx-auto max-w-md overflow-hidden rounded-[1.75rem] border border-gray-100 bg-white shadow-soft">
      <div class="relative h-28">
        <img :src="photo('market2', 900)" alt="" class="h-full w-full object-cover" />
        <div class="absolute inset-0 bg-brand-950/60" />
        <div class="absolute inset-0 flex items-center px-6">
          <RouterLink to="/" class="inline-flex items-center gap-2 text-white">
            <img :src="logoMark" alt="" class="h-9 w-9" />
            <span class="text-lg font-extrabold tracking-tight">hora da feira</span>
          </RouterLink>
        </div>
      </div>

      <div class="p-6 sm:p-8">
        <template v-if="!sent">
          <h1 class="text-2xl font-extrabold tracking-tight text-gray-900">Recuperar senha</h1>
          <p class="mt-1 text-sm text-gray-600">
            Informe o e-mail da sua conta. Enviaremos um link para criar uma nova senha.
          </p>

          <form class="mt-6 space-y-4" @submit.prevent="submit">
            <div>
              <label for="rec-email" class="text-sm font-medium text-gray-800">E-mail</label>
              <div class="mt-1 flex items-center gap-2 rounded-xl border border-gray-200 px-3 focus-within:border-brand-400">
                <font-awesome-icon :icon="faEnvelope" class="text-gray-400" />
                <input
                  id="rec-email"
                  v-model="email"
                  type="email"
                  autocomplete="email"
                  class="h-11 w-full bg-transparent text-sm outline-none"
                  placeholder="voce@exemplo.com"
                />
              </div>
              <p v-if="error" class="mt-1 text-xs text-tomato-600">{{ error }}</p>
            </div>

            <BaseButton type="submit" size="lg" block>
              <font-awesome-icon :icon="faPaperPlane" />
              Enviar link
            </BaseButton>
          </form>
        </template>

        <template v-else>
          <span class="grid h-14 w-14 place-items-center rounded-full bg-brand-600 text-xl text-white">
            <font-awesome-icon :icon="faSeedling" />
          </span>
          <h1 class="mt-4 text-2xl font-extrabold tracking-tight text-gray-900">Link enviado</h1>
          <p class="mt-1 text-sm leading-relaxed text-gray-600">
            Se existir uma conta para <strong class="text-gray-900">{{ email }}</strong>, o link de
            recuperação chegaria em instantes. Neste protótipo, nenhum e-mail é enviado.
          </p>
        </template>

        <RouterLink
          to="/entrar"
          class="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-brand-700 hover:underline"
        >
          <font-awesome-icon :icon="faArrowLeft" />
          Voltar para entrar
        </RouterLink>
      </div>
    </div>
  </div>
</template>
