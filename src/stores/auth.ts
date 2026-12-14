import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

export type Role = 'buyer' | 'producer' | 'courier' | 'admin'

export interface SessionUser {
  id: string
  name: string
  email: string
  role: Role
}

const STORAGE_KEY = 'hdf.session.v1'
const DEMO_PASSWORD = 'demo123'

const demoAccounts: Array<SessionUser & { password: string }> = [
  { id: 'u01', name: 'Ana Souza', email: 'comprador@horadafeira.test', role: 'buyer', password: DEMO_PASSWORD },
  { id: 'u02', name: 'Marina Alves', email: 'produtor@horadafeira.test', role: 'producer', password: DEMO_PASSWORD },
  { id: 'u03', name: 'Diego Matos', email: 'entregador@horadafeira.test', role: 'courier', password: DEMO_PASSWORD },
  { id: 'u04', name: 'Equipe Hora da Feira', email: 'admin@horadafeira.test', role: 'admin', password: DEMO_PASSWORD },
]

function load(): SessionUser | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as SessionUser) : null
  } catch {
    return null
  }
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref<SessionUser | null>(load())
  const loading = ref(false)
  const error = ref('')

  const isLoggedIn = computed(() => user.value !== null)
  const firstName = computed(() => user.value?.name.split(' ')[0] ?? '')

  async function login(email: string, password: string) {
    loading.value = true
    error.value = ''
    await new Promise((resolve) => setTimeout(resolve, 450))
    const account = demoAccounts.find(
      (item) => item.email.toLowerCase() === email.trim().toLowerCase() && item.password === password,
    )
    loading.value = false
    if (!account) {
      error.value = 'E-mail ou senha inválidos. Use uma das contas de demonstração.'
      return false
    }
    const { password: _password, ...session } = account
    user.value = session
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session))
    return true
  }

  function persist(session: SessionUser) {
    user.value = session
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session))
  }

  /** Cadastro simulado: cria uma sessão local de comprador. */
  function register(name: string, email: string) {
    persist({
      id: `u-${Date.now()}`,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      role: 'buyer',
    })
  }

  function logout() {
    user.value = null
    localStorage.removeItem(STORAGE_KEY)
  }

  return {
    user,
    loading,
    error,
    isLoggedIn,
    firstName,
    login,
    register,
    logout,
    demoAccounts,
  }
})
