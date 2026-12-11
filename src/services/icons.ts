import type { IconDefinition } from '@fortawesome/fontawesome-svg-core'
import {
  faAppleWhole,
  faBottleWater,
  faBreadSlice,
  faCarrot,
  faEgg,
  faJar,
  faSeedling,
  faWheatAwn,
} from '@fortawesome/free-solid-svg-icons'
import type { CategorySlug } from '@/types'

const byCategory: Record<CategorySlug, IconDefinition> = {
  hortalicas: faCarrot,
  frutas: faAppleWhole,
  'ovos-laticinios': faEgg,
  padaria: faBreadSlice,
  graos: faWheatAwn,
  doces: faJar,
  'flores-mudas': faSeedling,
  bebidas: faBottleWater,
}

export const categoryIcon = (category: CategorySlug): IconDefinition => byCategory[category]
