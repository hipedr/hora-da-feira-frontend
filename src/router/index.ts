import { createRouter, createWebHistory } from 'vue-router'
import PublicLayout from '@/layouts/PublicLayout.vue'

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
          path: 'entrar',
          name: 'entrar',
          component: () => import('@/pages/LoginPage.vue'),
          meta: { title: 'Entrar — Hora da Feira' },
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

router.afterEach((to) => {
  const title = to.meta.title
  if (typeof title === 'string') document.title = title
})

export default router
