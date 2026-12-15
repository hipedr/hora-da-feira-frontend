/**
 * Dados fictícios para demonstração. Nada é enviado a servidores:
 * os valores só preenchem os formulários deste navegador.
 */

const firstNames = [
  'Ana',
  'Bruno',
  'Carla',
  'Diego',
  'Elisa',
  'Felipe',
  'Gabriela',
  'Henrique',
  'Isabela',
  'João',
  'Larissa',
  'Marcos',
  'Natália',
  'Otávio',
  'Paula',
  'Rafael',
  'Sofia',
  'Thiago',
  'Vitória',
  'Yuri',
]

const lastNames = [
  'Almeida',
  'Barbosa',
  'Cardoso',
  'Duarte',
  'Esteves',
  'Ferreira',
  'Gomes',
  'Hernandes',
  'Ibrahim',
  'Justino',
  'Lima',
  'Moraes',
  'Nogueira',
  'Oliveira',
  'Pereira',
  'Queiroz',
  'Ribeiro',
  'Santos',
  'Teixeira',
  'Vieira',
]

const streets = [
  'Rua das Acácias',
  'Rua dos Ipês',
  'Avenida Paulista',
  'Rua Harmonia',
  'Rua dos Pinheiros',
  'Rua Augusta',
  'Alameda Santos',
  'Rua Girassol',
  'Rua Harmonia',
  'Rua Fradique Coutinho',
  'Rua Teodoro Sampaio',
  'Rua dos Três Irmãos',
]

const complements = ['Apto 42', 'Casa 2', 'Bloco B, apto 71', 'Fundos', 'Sobrado', '']

const ceps = ['01310-100', '05422-030', '05435-000', '04001-001', '01227-200', '05407-002']

function pick<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)]!
}

function digits(count: number): string {
  let value = ''
  for (let index = 0; index < count; index += 1) value += Math.floor(Math.random() * 10)
  return value
}

function normalize(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '.')
    .replace(/(^\.|\.$)/g, '')
}

export interface FakePerson {
  name: string
  email: string
  phone: string
}

export interface FakeAddress {
  cep: string
  street: string
  number: string
  complement: string
  city: string
  state: string
}

export interface FakeCard {
  number: string
  name: string
  expiry: string
  cvv: string
}

export interface FakeAccount extends FakePerson {
  password: string
}

export function fakePerson(): FakePerson {
  const firstName = pick(firstNames)
  const lastName = pick(lastNames)
  const email = `${normalize(firstName)}.${normalize(lastName)}${digits(2)}@exemplo.com`
  const phone = `(11) 9${digits(4)}-${digits(4)}`
  return { name: `${firstName} ${lastName}`, email, phone }
}

export function fakeAddress(): FakeAddress {
  return {
    cep: pick(ceps),
    street: pick(streets),
    number: String(50 + Math.floor(Math.random() * 1800)),
    complement: pick(complements),
    city: 'São Paulo',
    state: 'SP',
  }
}

export function fakeCard(name: string): FakeCard {
  return {
    number: '4111 1111 1111 1111',
    name: name.toUpperCase(),
    expiry: '12/30',
    cvv: String(100 + Math.floor(Math.random() * 900)),
  }
}

export function fakeAccount(): FakeAccount {
  return { ...fakePerson(), password: 'demo1234' }
}
