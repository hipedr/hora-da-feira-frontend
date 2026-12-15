import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'

export interface LocationOption {
  id: string
  label: string
  region: string
  distanceKm: number
  lat: number
  lng: number
}

export const locationOptions: LocationOption[] = [
  { id: 'paulista', label: 'Avenida Paulista', region: 'São Paulo · centro', distanceKm: 0, lat: -23.5614, lng: -46.6559 },
  { id: 'pinheiros', label: 'Pinheiros', region: 'São Paulo · zona oeste', distanceKm: 4, lat: -23.567, lng: -46.691 },
  { id: 'vila-madalena', label: 'Vila Madalena', region: 'São Paulo · zona oeste', distanceKm: 5, lat: -23.552, lng: -46.69 },
  { id: 'moema', label: 'Moema', region: 'São Paulo · zona sul', distanceKm: 6, lat: -23.601, lng: -46.665 },
  { id: 'tatuape', label: 'Tatuapé', region: 'São Paulo · zona leste', distanceKm: 8, lat: -23.54, lng: -46.576 },
  { id: 'santana', label: 'Santana', region: 'São Paulo · zona norte', distanceKm: 9, lat: -23.5, lng: -46.625 },
  { id: 'santo-amaro', label: 'Santo Amaro', region: 'São Paulo · zona sul', distanceKm: 11, lat: -23.655, lng: -46.71 },
]

const STORAGE_KEY = 'hdf.location.v1'
const DEFAULT_ID = 'paulista'

interface StoredLocation {
  id: string
  source: 'manual' | 'device'
  lat: number | null
  lng: number | null
}

function load(): StoredLocation {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { id: DEFAULT_ID, source: 'manual', lat: null, lng: null }
    const parsed = JSON.parse(raw) as Partial<StoredLocation>
    const id = locationOptions.some((option) => option.id === parsed.id) ? parsed.id! : DEFAULT_ID
    return {
      id,
      source: parsed.source === 'device' ? 'device' : 'manual',
      lat: typeof parsed.lat === 'number' ? parsed.lat : null,
      lng: typeof parsed.lng === 'number' ? parsed.lng : null,
    }
  } catch {
    return { id: DEFAULT_ID, source: 'manual', lat: null, lng: null }
  }
}

function nearestOption(lat: number, lng: number): LocationOption {
  const distance = (option: LocationOption) => {
    const rad = Math.PI / 180
    const dLat = (option.lat - lat) * rad
    const dLng = (option.lng - lng) * rad
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(lat * rad) * Math.cos(option.lat * rad) * Math.sin(dLng / 2) ** 2
    return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(a)))
  }
  return [...locationOptions].sort((a, b) => distance(a) - distance(b))[0]!
}

export const useLocationStore = defineStore('location', () => {
  const stored = load()
  const selectedId = ref(stored.id)
  const source = ref<'manual' | 'device'>(stored.source)
  const coords = ref<{ lat: number; lng: number } | null>(
    stored.lat !== null && stored.lng !== null ? { lat: stored.lat, lng: stored.lng } : null,
  )
  const locating = ref(false)
  const error = ref('')

  const selected = computed(
    () => locationOptions.find((option) => option.id === selectedId.value) ?? locationOptions[0]!,
  )
  const isDevice = computed(() => source.value === 'device')
  const label = computed(() => (isDevice.value ? 'Sua localização atual' : selected.value.label))
  const detail = computed(() =>
    isDevice.value
      ? `Perto de ${selected.value.label} · ${selected.value.region}`
      : `${selected.value.region} · ${selected.value.distanceKm} km do centro`,
  )

  function select(id: string) {
    if (!locationOptions.some((option) => option.id === id)) return
    selectedId.value = id
    source.value = 'manual'
    error.value = ''
  }

  function detect(): Promise<boolean> {
    if (!('geolocation' in navigator)) {
      error.value = 'Seu navegador não oferece localização. Escolha um bairro na lista.'
      return Promise.resolve(false)
    }
    locating.value = true
    error.value = ''
    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords
          coords.value = { lat: latitude, lng: longitude }
          selectedId.value = nearestOption(latitude, longitude).id
          source.value = 'device'
          locating.value = false
          resolve(true)
        },
        () => {
          error.value =
            'Não foi possível acessar sua localização. Permita o acesso ou escolha um bairro na lista.'
          locating.value = false
          resolve(false)
        },
        { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 },
      )
    })
  }

  watch(
    [selectedId, source, coords],
    () => {
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            id: selectedId.value,
            source: source.value,
            lat: coords.value?.lat ?? null,
            lng: coords.value?.lng ?? null,
          } satisfies StoredLocation),
        )
      } catch {
        /* storage bloqueado */
      }
    },
    { deep: true },
  )

  return {
    options: locationOptions,
    selectedId,
    selected,
    source,
    isDevice,
    label,
    detail,
    coords,
    locating,
    error,
    select,
    detect,
  }
})
