import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { baskets, categories, producers, products, producerOf } from '@/mocks/data'
import type { Product, ProductWithProducer, Producer } from '@/types'

export const useCatalogStore = defineStore('catalog', () => {
  const allProducts = ref<Product[]>(products)
  const allProducers = ref<Producer[]>(producers)
  const allBaskets = ref(baskets)
  const allCategories = ref(categories)

  const withProducer = (product: Product): ProductWithProducer => ({
    ...product,
    producer: producerOf(product),
  })

  const activeProducts = computed(() =>
    allProducts.value.filter((product) => product.active !== false),
  )

  const featuredProducts = computed(() =>
    [...activeProducts.value]
      .sort((a, b) => b.rating - a.rating)
      .slice(0, 8)
      .map(withProducer),
  )

  const allWithProducer = computed(() => activeProducts.value.map(withProducer))

  const topProducers = computed(() =>
    [...allProducers.value].sort((a, b) => b.rating - a.rating).slice(0, 4),
  )

  const productBySlug = (slug: string) => allProducts.value.find((p) => p.slug === slug)
  const productById = (id: string) => allProducts.value.find((p) => p.id === id)
  const producerBySlug = (slug: string) => allProducers.value.find((p) => p.slug === slug)
  const producerById = (id: string) => allProducers.value.find((p) => p.id === id)

  const productsByProducer = (producerId: string) =>
    activeProducts.value.filter((p) => p.producerId === producerId)

  const relatedProducts = (product: Product) =>
    allProducts.value
      .filter((p) => p.category === product.category && p.id !== product.id)
      .slice(0, 4)

  const basketBySlug = (slug: string) => allBaskets.value.find((b) => b.slug === slug)

  const categoryName = (slug: string) =>
    allCategories.value.find((c) => c.slug === slug)?.name ?? slug

  return {
    allProducts,
    allProducers,
    allBaskets,
    allCategories,
    featuredProducts,
    allWithProducer,
    withProducer,
    topProducers,
    productBySlug,
    productById,
    producerBySlug,
    producerById,
    productsByProducer,
    relatedProducts,
    basketBySlug,
    categoryName,
  }
})
