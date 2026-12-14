import { producers } from './data'

export interface GeoPoint {
  lat: number
  lng: number
  label: string
}

const cityPoints: Record<string, { lat: number; lng: number }> = {
  'São Paulo': { lat: -23.5505, lng: -46.6333 },
  Atibaia: { lat: -23.1171, lng: -46.5504 },
  Ibiúna: { lat: -23.6564, lng: -47.2225 },
  Cotia: { lat: -23.6039, lng: -46.9191 },
  'Mogi das Cruzes': { lat: -23.5227, lng: -46.1854 },
  Suzano: { lat: -23.5425, lng: -46.3106 },
  Juquitiba: { lat: -23.9317, lng: -47.0683 },
  'Embu-Guaçu': { lat: -23.8322, lng: -46.8114 },
  Salesópolis: { lat: -23.5299, lng: -45.8465 },
}

/** Endereço de demonstração: Avenida Paulista, 1000 — São Paulo. */
export const buyerPoint: GeoPoint = {
  lat: -23.5614,
  lng: -46.6559,
  label: 'Avenida Paulista, 1000 — São Paulo',
}

export function producerPoint(producerId: string | null): GeoPoint {
  const producer = producers.find((item) => item.id === producerId) ?? producers[0]
  const coords = cityPoints[producer.city] ?? cityPoints['São Paulo']
  return {
    ...coords,
    label: `${producer.name} — ${producer.city}, ${producer.state}`,
  }
}

export function interpolate(from: GeoPoint, to: GeoPoint, progress: number): GeoPoint {
  const t = Math.min(1, Math.max(0, progress))
  return {
    lat: from.lat + (to.lat - from.lat) * t,
    lng: from.lng + (to.lng - from.lng) * t,
    label: 'Entregador a caminho',
  }
}
