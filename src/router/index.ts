import { createRouter, createWebHistory } from 'vue-router'
import PublicLayout from '@/layouts/PublicLayout.vue'
import { useAuthStore } from '@/stores/auth'

const router = createRouter({
  history: createWebHistory(),
  scrollBehavior(to, _from, saved) {
    if (to.hash) return { el: to.hash, top: 88, behavior: 'smooth' }
    return saved ?? { top: 0 }
  },
  routes: [
    {
      path: '/',
      component: PublicLayout,
      children: [
        {
          path: '',
          name: 'home',
          component: () => import('@/pages/HomePage.vue'),
          meta: { title: 'Hora da Feira — do produtor para a sua mesa' },
        },
        {
          path: 'mercado',
          name: 'mercado',
          component: () => import('@/pages/MarketPage.vue'),
          meta: { title: 'Mercado — Hora da Feira' },
        },
        {
          path: 'cestas',
          name: 'cestas',
          component: () => import('@/pages/BasketsPage.vue'),
          meta: { title: 'Cestas semanais — Hora da Feira' },
        },
        {
          path: 'produto/:slug',
          name: 'produto',
          component: () => import('@/pages/ProductPage.vue'),
          meta: { title: 'Produto — Hora da Feira' },
        },
        {
          path: 'produtores/:slug',
          name: 'produtor',
          component: () => import('@/pages/ProducerPage.vue'),
          meta: { title: 'Produtor — Hora da Feira' },
        },
        {
          path: 'carrinho',
          name: 'carrinho',
          component: () => import('@/pages/CartPage.vue'),
          meta: { title: 'Carrinho — Hora da Feira' },
        },
        {
          path: 'checkout',
          name: 'checkout',
          component: () => import('@/pages/CheckoutPage.vue'),
          meta: { title: 'Checkout — Hora da Feira' },
        },
        {
          path: 'pedido/:id/confirmacao',
          name: 'pedido-confirmacao',
          component: () => import('@/pages/OrderConfirmationPage.vue'),
          meta: { title: 'Pedido confirmado — Hora da Feira' },
        },
        {
          path: 'pedido/:id',
          name: 'pedido',
          component: () => import('@/pages/OrderTrackingPage.vue'),
          meta: { title: 'Acompanhar pedido — Hora da Feira' },
        },
        {
          path: 'conta',
          name: 'conta',
          component: () => import('@/pages/AccountPage.vue'),
          meta: { title: 'Minha conta — Hora da Feira', requiresAuth: true },
        },
        {
          path: 'conta/assinatura',
          name: 'conta-assinatura',
          component: () => import('@/pages/SubscriptionPage.vue'),
          meta: { title: 'Minhas assinaturas — Hora da Feira', requiresAuth: true },
        },
        {
          path: 'favoritos',
          redirect: { name: 'conta', query: { aba: 'favoritos' } },
        },
        {
          path: 'notificacoes',
          name: 'notificacoes',
          component: () => import('@/pages/NotificationsPage.vue'),
          meta: { title: 'Notificações — Hora da Feira' },
        },
        {
          path: 'entrar',
          name: 'entrar',
          component: () => import('@/pages/LoginPage.vue'),
          meta: { title: 'Entrar — Hora da Feira' },
        },
        {
          path: 'cadastrar',
          name: 'cadastrar',
          component: () => import('@/pages/RegisterPage.vue'),
          meta: { title: 'Criar conta — Hora da Feira' },
        },
        {
          path: 'recuperar-senha',
          name: 'recuperar-senha',
          component: () => import('@/pages/RecoverPasswordPage.vue'),
          meta: { title: 'Recuperar senha — Hora da Feira' },
        },
        {
          path: 'seja-produtor',
          name: 'seja-produtor',
          component: () => import('@/pages/BeAProducerPage.vue'),
          meta: { title: 'Seja produtor — Hora da Feira' },
        },
        {
          path: 'seja-entregador',
          name: 'seja-entregador',
          component: () => import('@/pages/BeACourierPage.vue'),
          meta: { title: 'Seja entregador — Hora da Feira' },
        },
        {
          path: 'produtor',
          component: () => import('@/layouts/ProducerLayout.vue'),
          meta: { requiresAuth: true, requiresProducer: true },
          children: [
            {
              path: '',
              name: 'produtor-painel',
              component: () => import('@/pages/producer/ProducerDashboardPage.vue'),
              meta: { title: 'Painel do produtor — Hora da Feira' },
            },
            {
              path: 'pedidos',
              name: 'produtor-pedidos',
              component: () => import('@/pages/producer/ProducerOrdersPage.vue'),
              meta: { title: 'Pedidos do produtor — Hora da Feira' },
            },
            {
              path: 'pedidos/:id',
              name: 'produtor-pedido',
              component: () => import('@/pages/producer/ProducerOrderDetailPage.vue'),
              meta: { title: 'Detalhe do pedido — Hora da Feira' },
            },
            {
              path: 'produtos',
              name: 'produtor-produtos',
              component: () => import('@/pages/producer/ProducerProductsPage.vue'),
              meta: { title: 'Meus produtos — Hora da Feira' },
            },
            {
              path: 'produtos/novo',
              name: 'produtor-produto-novo',
              component: () => import('@/pages/producer/ProducerProductFormPage.vue'),
              meta: { title: 'Novo produto — Hora da Feira' },
            },
            {
              path: 'produtos/:id/editar',
              name: 'produtor-produto-editar',
              component: () => import('@/pages/producer/ProducerProductFormPage.vue'),
              meta: { title: 'Editar produto — Hora da Feira' },
            },
            {
              path: 'cestas',
              name: 'produtor-cestas',
              component: () => import('@/pages/producer/ProducerBasketsPage.vue'),
              meta: { title: 'Cestas do produtor — Hora da Feira' },
            },
            {
              path: 'cestas/nova',
              name: 'produtor-cesta-nova',
              component: () => import('@/pages/producer/ProducerBasketFormPage.vue'),
              meta: { title: 'Nova cesta — Hora da Feira' },
            },
            {
              path: 'perfil',
              name: 'produtor-perfil',
              component: () => import('@/pages/producer/ProducerProfilePage.vue'),
              meta: { title: 'Perfil da fazenda — Hora da Feira' },
            },
            {
              path: 'disponibilidade',
              name: 'produtor-disponibilidade',
              component: () => import('@/pages/producer/ProducerAvailabilityPage.vue'),
              meta: { title: 'Agenda do produtor — Hora da Feira' },
            },
            {
              path: 'ganhos',
              name: 'produtor-ganhos',
              component: () => import('@/pages/producer/ProducerEarningsPage.vue'),
              meta: { title: 'Ganhos do produtor — Hora da Feira' },
            },
          ],
        },
        {
          path: 'entregador',
          component: () => import('@/layouts/CourierLayout.vue'),
          meta: { requiresAuth: true, requiresCourier: true },
          children: [
            {
              path: '',
              name: 'entregador-painel',
              component: () => import('@/pages/courier/CourierDashboardPage.vue'),
              meta: { title: 'Painel do entregador — Hora da Feira' },
            },
            {
              path: 'entrega/:id',
              name: 'entregador-entrega',
              component: () => import('@/pages/courier/CourierRunPage.vue'),
              meta: { title: 'Corrida — Hora da Feira' },
            },
            {
              path: 'ganhos',
              name: 'entregador-ganhos',
              component: () => import('@/pages/courier/CourierEarningsPage.vue'),
              meta: { title: 'Ganhos do entregador — Hora da Feira' },
            },
            {
              path: 'perfil',
              name: 'entregador-perfil',
              component: () => import('@/pages/courier/CourierProfilePage.vue'),
              meta: { title: 'Perfil do entregador — Hora da Feira' },
            },
          ],
        },
        {
          path: ':pathMatch(.*)*',
          name: 'nao-encontrado',
          component: () => import('@/pages/NotFoundPage.vue'),
          meta: { title: 'Página não encontrada — Hora da Feira' },
        },
      ],
    },
  ],
})

router.beforeEach((to) => {
  const auth = useAuthStore()
  if (to.meta.requiresAuth && !auth.isLoggedIn) {
    return { name: 'entrar', query: { redirect: to.fullPath } }
  }
  if (to.meta.requiresProducer && auth.user?.role !== 'producer') {
    return { name: 'home' }
  }
  if (to.meta.requiresCourier && auth.user?.role !== 'courier') {
    return { name: 'home' }
  }
  return true
})

router.afterEach((to) => {
  const title = to.meta.title
  if (typeof title === 'string') document.title = title
})

export default router
