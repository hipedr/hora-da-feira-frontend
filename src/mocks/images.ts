const unsplashIds = {
  market: 'photo-1542838132-92c53300491e',
  veggies: 'photo-1488459716781-31db52582fe9',
  tomatoes: 'photo-1592924357228-91a4daadcfea',
  tomatoes2: 'photo-1567306226416-28f0efdc88ce',
  strawberries: 'photo-1519996529931-28324d5a630e',
  berries: 'photo-1464965911861-746a04b4bca6',
  honey: 'photo-1587049352846-4a222e784d38',
  greens: 'photo-1447175008436-054170c2e979',
  lettuce: 'photo-1557844352-761f2565b576',
  eggs: 'photo-1622206151226-18ca2c9ab4a1',
  greens2: 'photo-1566385101042-1a0aa0c1268c',
  market2: 'photo-1508747703725-719777637510',
  field: 'photo-1464226184884-fa280b87c399',
  stall: 'photo-1500076656116-558758c991c1',
  farmer: 'photo-1595855759920-86582396756a',
  farm: 'photo-1592982537447-7440770cbfc9',
  farmer2: 'photo-1523741543316-beb7fc7023d8',
  field2: 'photo-1560493676-04071c5f467b',
  potatoes: 'photo-1518977676601-b53f82aba655',
  bananas: 'photo-1571771894821-ce9b6c11b08e',
  bowl: 'photo-1512621776951-a57141f2eefd',
  salad: 'photo-1546069901-ba9599a7e63c',
  herbs: 'photo-1471193945509-9ad0617afabf',
  food: 'photo-1490645935967-10de6ba17061',
} as const

/** Fotos de bancos livres (Wikimedia Commons, StockSnap, Rawpixel, WordPress). */
const localOnly = [
  'bread',
  'cheese',
  'flowers',
  'basil',
  'yogurt',
  'granola',
  'wine',
  'beer',
  'cake',
  'cookies',
  'lentils',
  'rice',
  'butter',
  'juice',
  'coffee',
  'broccoli',
] as const

export type PhotoKey = keyof typeof unsplashIds | (typeof localOnly)[number]

/**
 * Fotos baixadas para `public/photos` para o site rodar offline.
 * Créditos e licenças em `public/photos/CREDITS.md`.
 */
export function photo(key: PhotoKey, _width = 900): string {
  return `/photos/${key}.jpg`
}

export const photoCredit = 'Fotos: Unsplash, Wikimedia Commons e StockSnap'
