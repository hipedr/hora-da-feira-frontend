import type { ProductWithProducer } from '@/types'

export interface CategoryAffinity {
  category: string
  score: number
}

export interface ProducerAffinity {
  producerId: string
  score: number
}

export interface RecommendationSignals {
  categoryAffinity: CategoryAffinity[]
  producerAffinity: ProducerAffinity[]
  popularProductIds: string[]
  favoriteIds: string[]
  cartIds: string[]
}

export const emptySignals: RecommendationSignals = {
  categoryAffinity: [],
  producerAffinity: [],
  popularProductIds: [],
  favoriteIds: [],
  cartIds: [],
}

/**
 * Combina os sinais vindos do SQLite (afinidade por categoria e por produtor,
 * popularidade geral) com a avaliação do produto. O resultado fica entre 0 e 1.
 */
export function scoreProduct(
  product: ProductWithProducer,
  signals: RecommendationSignals,
): number {
  const categoryMax = Math.max(...signals.categoryAffinity.map((row) => row.score), 0)
  const producerMax = Math.max(...signals.producerAffinity.map((row) => row.score), 0)
  const categoryScore =
    categoryMax > 0
      ? (signals.categoryAffinity.find((row) => row.category === product.category)?.score ?? 0) /
        categoryMax
      : 0
  const producerScore =
    producerMax > 0
      ? (signals.producerAffinity.find((row) => row.producerId === product.producerId)?.score ??
          0) / producerMax
      : 0
  const popularIndex = signals.popularProductIds.indexOf(product.id)
  const popularScore = popularIndex >= 0 ? 1 - popularIndex / signals.popularProductIds.length : 0
  const ratingScore = Math.min(1, Math.max(0, (product.rating - 4.4) / 0.6))
  const reviewsScore = Math.min(1, product.reviewCount / 260)
  const inCart = signals.cartIds.includes(product.id) ? 0.08 : 0

  return (
    categoryScore * 0.46 +
    producerScore * 0.24 +
    popularScore * 0.12 +
    ratingScore * 0.1 +
    reviewsScore * 0.08 +
    inCart
  )
}

export interface RankOptions {
  exclude?: Iterable<string>
  limit?: number
}

export function rankProducts(
  products: ProductWithProducer[],
  signals: RecommendationSignals,
  options: RankOptions = {},
): ProductWithProducer[] {
  const excluded = new Set(options.exclude ?? [])
  return products
    .filter((product) => product.stock > 0 && !excluded.has(product.id))
    .map((product) => ({ product, score: scoreProduct(product, signals) }))
    .sort(
      (a, b) =>
        b.score - a.score ||
        b.product.rating - a.product.rating ||
        b.product.reviewCount - a.product.reviewCount,
    )
    .slice(0, options.limit ?? 8)
    .map((entry) => entry.product)
}

/** Descobre qual categoria puxa as recomendações, para explicar o critério. */
export function topCategoryAffinity(
  signals: RecommendationSignals,
): CategoryAffinity | undefined {
  return [...signals.categoryAffinity].sort((a, b) => b.score - a.score)[0]
}
