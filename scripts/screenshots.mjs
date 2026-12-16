/**
 * Gera as capturas de tela em docs/screenshots a partir do servidor de dev.
 *
 * Uso:
 *   npm run dev                    # em outro terminal, em http://localhost:5173
 *   node scripts/screenshots.mjs   # todas as telas
 *   node scripts/screenshots.mjs 01-home 23-mobile-menu-produtor
 *
 * Cada item de `shots` pode definir `width`, `height`, `mobile` (viewport),
 * `click` (seletor clicado antes da captura), `scrollTo` (seletor que a página
 * rola até antes da captura) e `init` (script executado depois do seed do
 * localStorage, útil para abrir a tela no modo escuro).
 *
 * Requer o Chrome instalado. Para apontar outro navegador Chromium, defina
 * CHROME_PATH. Nada disso entra no build: o script é só para documentação.
 */
import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const OUT = path.resolve(here, '..', 'docs', 'screenshots')
const BASE = process.env.SCREENSHOT_BASE ?? 'http://localhost:5173'
const PORT = Number(process.env.SCREENSHOT_PORT ?? 9340)
const WIDTH = 1280
const HEIGHT = 900

const chromeCandidates = [
  process.env.CHROME_PATH,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].filter(Boolean)

const CHROME = chromeCandidates.find((candidate) => existsSync(candidate))
if (!CHROME) {
  console.error('Chrome não encontrado. Defina CHROME_PATH com o caminho do executável.')
  process.exit(1)
}

const log = (...args) => process.stdout.write(`${args.join(' ')}\n`)
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

const only = process.argv.slice(2)

/* ---------------------------------------------------------------- dados demo */

const now = Date.now()
const iso = (hoursAgo) => new Date(now - hoursAgo * 3600_000).toISOString()

const buyer = { id: 'u01', name: 'Ana Souza', email: 'comprador@horadafeira.test', role: 'buyer' }
const producer = { id: 'u02', name: 'Marina Alves', email: 'produtor@horadafeira.test', role: 'producer' }
const courier = { id: 'u03', name: 'Diego Matos', email: 'entregador@horadafeira.test', role: 'courier' }
const admin = { id: 'u04', name: 'Equipe Hora da Feira', email: 'admin@horadafeira.test', role: 'admin' }

const item = (productId, name, unit, price, qty, image) => ({
  productId,
  name,
  unit,
  price,
  qty,
  image: `/photos/${image}.jpg`,
  producerId: 'f01',
  producerName: 'Sítio Boa Terra',
})

const dispatchedOrder = {
  id: 'HDF-2026-1088',
  createdAt: iso(5),
  status: 'dispatched',
  fulfillment: 'delivery',
  payment: 'pix',
  windowLabel: 'Quinta, 8h às 12h',
  customer: { name: 'Ana Souza', email: 'comprador@horadafeira.test', phone: '(11) 98888-1234' },
  address: {
    cep: '01310-100',
    street: 'Avenida Paulista',
    number: '1578',
    complement: 'Apto 82',
    city: 'São Paulo',
    state: 'SP',
  },
  pickupProducerId: null,
  producerIds: ['f01'],
  producerNames: ['Sítio Boa Terra'],
  items: [
    item('p01', 'Tomate italiano', 'kg', 12.9, 2, 'tomatoes'),
    item('p03', 'Alface crespa', 'unidade', 5.9, 2, 'lettuce'),
    item('p19', 'Morango', 'bandeja 400 g', 16.9, 1, 'strawberries'),
  ],
  subtotal: 54.5,
  deliveryFee: 5.9,
  total: 60.4,
  events: [
    { status: 'confirmed', at: iso(5) },
    { status: 'preparing', at: iso(4) },
    { status: 'dispatched', at: iso(1) },
  ],
}

const deliveredOrder = {
  ...dispatchedOrder,
  id: 'HDF-2026-1087',
  createdAt: iso(30),
  status: 'delivered',
  payment: 'card',
  items: [
    item('p02', 'Tomate cereja', 'bandeja 300 g', 18.5, 1, 'tomatoes2'),
    item('p05', 'Rúcula', 'maço', 7.2, 2, 'greens'),
  ],
  subtotal: 32.9,
  deliveryFee: 5.9,
  total: 38.8,
  events: [
    { status: 'confirmed', at: iso(30) },
    { status: 'preparing', at: iso(29) },
    { status: 'dispatched', at: iso(26) },
    { status: 'delivered', at: iso(24) },
  ],
}

const profile = {
  addresses: [
    {
      id: 'ad-demo-1',
      label: 'Casa',
      cep: '01310-100',
      street: 'Avenida Paulista',
      number: '1578',
      complement: 'Apto 82',
      city: 'São Paulo',
      state: 'SP',
      isDefault: true,
    },
  ],
  favorites: ['p19', 'p01', 'p31'],
}

const cart = [
  { productId: 'p01', qty: 2 },
  { productId: 'p03', qty: 1 },
  { productId: 'p19', qty: 1 },
]

// Produto criado no painel do produtor, com foto real enviada pelo vendedor.
const createdProduct = {
  id: 'pc-demo-mel',
  slug: 'mel-silvestre-da-mata',
  name: 'Mel silvestre da mata',
  category: 'doces',
  producerId: 'f01',
  price: 32.5,
  unit: 'pote 500 g',
  organic: true,
  stock: 12,
  rating: 5,
  reviewCount: 0,
  image: '/photos/honey.jpg',
  harvest: 'Colhido hoje',
  description: 'Mel cru de floresta, colhido sem aquecimento e com aroma de eucalipto.',
  tags: ['mel cru', 'floresta'],
  active: true,
}

const producerState = {
  patches: {},
  customProducts: [createdProduct],
  pausedBaskets: [],
  customBaskets: [],
  profile: null,
  seededOrders: [],
  availability: null,
}

const courierProfile = {
  activeOrderId: null,
  completed: [],
  profile: {
    name: 'Diego Matos',
    phone: '(11) 97777-3344',
    city: 'São Paulo',
    state: 'SP',
    vehicle: 'Moto',
    plate: 'FDR-2A18',
    radiusKm: 25,
    available: true,
  },
}

const shots = [
  { name: '01-home', path: '/', session: null },
  { name: '02-mercado', path: '/mercado', session: null },
  { name: '03-produto', path: '/produto/tomate-italiano', session: null },
  { name: '04-produtor-publico', path: '/produtores/sitio-boa-terra', session: null },
  { name: '05-cestas', path: '/cestas', session: null },
  { name: '06-carrinho', path: '/carrinho', session: buyer, cart },
  { name: '07-checkout', path: '/checkout', session: buyer, cart, profile },
  {
    name: '08-acompanhamento',
    path: '/pedido/HDF-2026-1088',
    session: buyer,
    orders: [dispatchedOrder, deliveredOrder],
    profile,
  },
  {
    name: '09-conta',
    path: '/conta',
    session: buyer,
    orders: [dispatchedOrder, deliveredOrder],
    profile,
  },
  { name: '10-produtor-painel', path: '/produtor', session: producer },
  { name: '11-produtor-pedidos', path: '/produtor/pedidos', session: producer },
  { name: '12-produtor-produtos', path: '/produtor/produtos', session: producer },
  { name: '13-produtor-agenda', path: '/produtor/disponibilidade', session: producer },
  { name: '14-produtor-ganhos', path: '/produtor/ganhos', session: producer },
  { name: '15-entregador-painel', path: '/entregador', session: courier, courier: courierProfile },
  {
    name: '16-entregador-corrida',
    path: '/entregador/entrega/HDF-2026-1046',
    session: courier,
    courier: { ...courierProfile, activeOrderId: 'HDF-2026-1046' },
  },
  { name: '17-entregador-ganhos', path: '/entregador/ganhos', session: courier, courier: courierProfile },
  { name: '18-admin-painel', path: '/admin', session: admin },
  { name: '19-admin-produtores', path: '/admin/produtores', session: admin },
  { name: '20-admin-pedidos', path: '/admin/pedidos', session: admin },
  { name: '21-admin-financeiro', path: '/admin/financeiro', session: admin },
  { name: '22-admin-configuracoes', path: '/admin/configuracoes', session: admin },
  // Menu mobile por perfil: viewport de celular e o drawer aberto.
  {
    name: '23-mobile-menu-produtor',
    path: '/mercado',
    session: producer,
    width: 390,
    height: 844,
    mobile: true,
    click: 'button[aria-controls="menu-mobile"]',
  },
  {
    name: '24-mobile-menu-entregador',
    path: '/mercado',
    session: courier,
    courier: courierProfile,
    width: 390,
    height: 844,
    mobile: true,
    click: 'button[aria-controls="menu-mobile"]',
  },
  {
    name: '25-mobile-menu-admin',
    path: '/mercado',
    session: admin,
    width: 390,
    height: 844,
    mobile: true,
    click: 'button[aria-controls="menu-mobile"]',
  },
  {
    name: '26-mobile-menu-comprador',
    path: '/mercado',
    session: buyer,
    width: 390,
    height: 844,
    mobile: true,
    click: 'button[aria-controls="menu-mobile"]',
  },
  // Recursos desta fase: foto real, autopreenchimento, busca vazia e tema escuro.
  { name: '27-produtor-novo-produto', path: '/produtor/produtos/novo', session: producer },
  {
    name: '28-checkout-dados-ficticios',
    path: '/checkout',
    session: buyer,
    cart,
    profile,
    click: '[data-autofill]',
  },
  { name: '29-cadastro-dados-ficticios', path: '/cadastrar', session: null, click: '[data-autofill]' },
  {
    name: '30-mercado-busca-vazia',
    path: '/mercado?q=abacaxi%20do%20deserto',
    session: null,
  },
  {
    name: '31-mercado-produto-criado',
    path: '/mercado?q=da%20mata',
    session: null,
    producer: producerState,
  },
  { name: '32-home-modo-escuro', path: '/', session: null, init: "localStorage.setItem('hdf.theme.v1', 'dark')" },
  {
    name: '33-mercado-modo-escuro',
    path: '/mercado',
    session: null,
    init: "localStorage.setItem('hdf.theme.v1', 'dark')",
  },
  {
    name: '34-produtor-produtos-modo-escuro',
    path: '/produtor/produtos',
    session: producer,
    init: "localStorage.setItem('hdf.theme.v1', 'dark')",
  },
  {
    name: '35-mercado-compras-recentes',
    path: '/mercado',
    session: buyer,
    orders: [dispatchedOrder, deliveredOrder],
    profile,
  },
  // Descobertas agrupadas por produtor, com vitrines arrastáveis.
  {
    name: '36-mercado-descobertas',
    path: '/mercado',
    session: buyer,
    orders: [dispatchedOrder, deliveredOrder],
    profile,
    scrollTo: '#descobertas-mercado',
  },
  {
    name: '37-mobile-mercado-descobertas',
    path: '/mercado',
    session: buyer,
    orders: [dispatchedOrder, deliveredOrder],
    profile,
    width: 390,
    height: 844,
    mobile: true,
    // 64 px do header fixo + respiro, para a vitrine não ficar escondida atrás dele.
    scrollTo: 'article[aria-labelledby^="produtor-"]',
    scrollOffset: 76,
  },
]

const storageKeys = {
  session: 'hdf.session.v1',
  cart: 'hdf.cart.v1',
  orders: 'hdf.orders.v1',
  profile: 'hdf.profile.v1',
  courier: 'hdf.courier.v1',
  producer: 'hdf.producer.v1',
}

/* --------------------------------------------------------------- navegador */

await mkdir(OUT, { recursive: true })
const profileDir = await mkdtemp(path.join(tmpdir(), 'hdf-shots-'))

const chrome = spawn(
  CHROME,
  [
    '--headless=new',
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${profileDir}`,
    `--window-size=${WIDTH},${HEIGHT}`,
    '--force-device-scale-factor=1',
    '--hide-scrollbars',
    '--disable-gpu',
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-extensions',
    'about:blank',
  ],
  { stdio: 'ignore' },
)

async function waitForPort() {
  for (let attempt = 0; attempt < 100; attempt += 1) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json/version`)
      if (res.ok) return
    } catch {
      /* ainda subindo */
    }
    await sleep(150)
  }
  throw new Error('O Chrome não iniciou a tempo.')
}

await waitForPort()
const targets = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()
const pageTarget = targets.find((target) => target.type === 'page')
if (!pageTarget) throw new Error('Nenhuma aba disponível no Chrome.')

const ws = new WebSocket(pageTarget.webSocketDebuggerUrl)
await new Promise((resolve, reject) => {
  ws.addEventListener('open', resolve, { once: true })
  ws.addEventListener('error', reject, { once: true })
})

let nextId = 0
const pending = new Map()

ws.addEventListener('message', (event) => {
  const message = JSON.parse(event.data)
  if (!message.id) return
  const entry = pending.get(message.id)
  if (!entry) return
  pending.delete(message.id)
  clearTimeout(entry.timer)
  if (message.error) entry.reject(new Error(message.error.message))
  else entry.resolve(message.result)
})

ws.addEventListener('close', () => {
  for (const [, entry] of pending) {
    clearTimeout(entry.timer)
    entry.reject(new Error('Conexão com o Chrome encerrada.'))
  }
  pending.clear()
})

function send(method, params = {}, timeoutMs = 15000) {
  return new Promise((resolve, reject) => {
    const id = (nextId += 1)
    const timer = setTimeout(() => {
      pending.delete(id)
      reject(new Error(`Tempo esgotado em ${method}`))
    }, timeoutMs)
    pending.set(id, { resolve, reject, timer })
    ws.send(JSON.stringify({ id, method, params }))
  })
}

async function evaluate(expression) {
  const result = await send('Runtime.evaluate', { expression, returnByValue: true })
  if (result.exceptionDetails) {
    throw new Error(result.exceptionDetails.exception?.description ?? 'Falha ao avaliar script.')
  }
  return result.result?.value
}

async function evaluateAsync(expression, timeoutMs = 10000) {
  const result = await send(
    'Runtime.evaluate',
    { expression, returnByValue: true, awaitPromise: true },
    timeoutMs,
  )
  if (result.exceptionDetails) {
    throw new Error(result.exceptionDetails.exception?.description ?? 'Falha ao avaliar script.')
  }
  return result.result?.value
}

async function waitReady(url) {
  const target = new URL(url)
  for (let attempt = 0; attempt < 100; attempt += 1) {
    await sleep(100)
    let state
    try {
      state = await evaluate('({ href: location.href, ready: document.readyState })')
    } catch {
      continue
    }
    if (
      state?.ready === 'complete' &&
      state.href.startsWith(target.origin) &&
      new URL(state.href).pathname === target.pathname
    ) {
      return
    }
  }
  throw new Error(`Navegação não concluída: ${url}`)
}

async function navigate(url) {
  await send('Page.navigate', { url })
  await waitReady(url)
}

async function waitImages() {
  const loaded = await evaluate('Array.from(document.images).every((img) => img.complete)')
  if (loaded) return
  await evaluateAsync(`new Promise((resolve) => {
    const images = Array.from(document.images).filter((img) => !img.complete);
    let left = images.length;
    if (!left) return resolve(true);
    const done = () => { left -= 1; if (left <= 0) resolve(true) };
    images.forEach((img) => {
      img.addEventListener('load', done, { once: true });
      img.addEventListener('error', done, { once: true });
    });
  })`).catch(() => undefined)
}

await send('Page.enable')
await send('Runtime.enable')

async function setViewport(width, height, mobile) {
  await send('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor: 1,
    mobile,
    screenWidth: width,
    screenHeight: height,
  })
}

await setViewport(WIDTH, HEIGHT, false)

await navigate(BASE)

/* ------------------------------------------------------------------ captura */

const selected = only.length ? shots.filter((shot) => only.includes(shot.name)) : shots

for (const shot of selected) {
  const seed = Object.entries(storageKeys)
    .filter(([key]) => shot[key] != null)
    .map(([key, storageKey]) => {
      const value = JSON.stringify(JSON.stringify(shot[key]))
      return `localStorage.setItem('${storageKey}', ${value});`
    })
    .join('\n    ')

  try {
    const init = shot.init ?? "localStorage.setItem('hdf.theme.v1', 'light')"
    await evaluate(`(() => { localStorage.clear(); ${seed} ${init}; return true; })()`)
    await setViewport(shot.width ?? WIDTH, shot.height ?? HEIGHT, shot.mobile ?? false)
    await navigate(`${BASE}${shot.path}`)
    await sleep(900)
    await waitImages()
    await sleep(/\/pedido\/|\/entregador\/entrega\//.test(shot.path) ? 2200 : 500)
    if (shot.click) {
      await evaluate(`(() => { document.querySelector(${JSON.stringify(shot.click)})?.click(); return true; })()`)
      await sleep(600)
    }
    if (shot.scrollTo) {
      const offset = shot.scrollOffset ?? 84
      // `instant` ignora o scroll-behavior: smooth do CSS para a captura cair no ponto exato.
      const scroll = `(() => {
        const element = document.querySelector(${JSON.stringify(shot.scrollTo)});
        if (element) {
          window.scrollTo({
            top: element.getBoundingClientRect().top + window.scrollY - ${offset},
            behavior: 'instant',
          });
        }
        return true;
      })()`
      await evaluate(scroll)
      await sleep(500)
    }

    const screenshot = await send('Page.captureScreenshot', {
      format: 'webp',
      quality: 82,
      fromSurface: true,
      captureBeyondViewport: false,
    })
    const file = path.join(OUT, `${shot.name}.webp`)
    await writeFile(file, Buffer.from(screenshot.data, 'base64'))
    log(`ok ${shot.name}.webp`)
  } catch (error) {
    log(`falhou ${shot.name}: ${error.message}`)
  }
}

ws.close()
chrome.kill()
await sleep(300)
await rm(profileDir, { recursive: true, force: true }).catch(() => {})
log(`${selected.length} captura(s) em docs/screenshots`)
