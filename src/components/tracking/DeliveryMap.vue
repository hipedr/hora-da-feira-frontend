<script setup lang="ts">
import { onBeforeUnmount, onMounted, useTemplateRef, watch } from 'vue'
import L from 'leaflet'
import type { GeoPoint } from '@/mocks/geo'

const props = withDefaults(
  defineProps<{
    origin: GeoPoint
    destination?: GeoPoint
    courier?: GeoPoint
    height?: string
  }>(),
  { height: '320px' },
)

const mapEl = useTemplateRef<HTMLDivElement>('mapEl')

let map: L.Map | null = null
let layerGroup: L.LayerGroup | null = null

function popup(label: string) {
  const node = document.createElement('span')
  node.textContent = label
  return node
}

function draw(fit = true) {
  if (!map || !layerGroup) return
  layerGroup.clearLayers()

  const origin = L.latLng(props.origin.lat, props.origin.lng)
  const points: L.LatLng[] = [origin]

  L.circleMarker(origin, {
    radius: 9,
    color: '#ffffff',
    weight: 3,
    fillColor: '#047857',
    fillOpacity: 1,
  })
    .bindPopup(popup(props.origin.label))
    .addTo(layerGroup)

  if (props.destination) {
    const destination = L.latLng(props.destination.lat, props.destination.lng)
    points.push(destination)

    L.polyline([origin, destination], {
      color: '#059669',
      weight: 3,
      opacity: 0.65,
      dashArray: '7 9',
    }).addTo(layerGroup)

    L.circleMarker(destination, {
      radius: 9,
      color: '#ffffff',
      weight: 3,
      fillColor: '#ff6347',
      fillOpacity: 1,
    })
      .bindPopup(popup(props.destination.label))
      .addTo(layerGroup)
  }

  if (props.courier) {
    const courier = L.latLng(props.courier.lat, props.courier.lng)
    points.push(courier)

    L.polyline([origin, courier], {
      color: '#059669',
      weight: 4,
      opacity: 0.9,
    }).addTo(layerGroup)

    L.circleMarker(courier, {
      radius: 8,
      color: '#ffffff',
      weight: 3,
      fillColor: '#10b981',
      fillOpacity: 1,
      className: 'hdf-courier',
    })
      .bindPopup(popup(props.courier.label))
      .addTo(layerGroup)
  }

  const bounds = L.latLngBounds(points)
  if (fit) map.fitBounds(bounds.pad(0.25), { maxZoom: 13 })
}

onMounted(() => {
  if (!mapEl.value) return
  map = L.map(mapEl.value, {
    scrollWheelZoom: false,
    zoomControl: true,
    attributionControl: true,
  })
  map.setView([props.origin.lat, props.origin.lng], 11)

  L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
    maxZoom: 19,
    attribution:
      'Tiles &copy; <a href="https://www.esri.com/">Esri</a> — Esri, DeLorme, NAVTEQ · dados &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  }).addTo(map)

  L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}', {
    maxZoom: 19,
    attribution: '',
  }).addTo(map)

  layerGroup = L.layerGroup().addTo(map)
  draw()
  requestAnimationFrame(() => map?.invalidateSize())
})

watch(() => [props.origin, props.destination], () => draw(true), { deep: true })
watch(() => props.courier, () => draw(false), { deep: true })

onBeforeUnmount(() => {
  map?.remove()
  map = null
  layerGroup = null
})
</script>

<template>
  <div
    ref="mapEl"
    class="hdf-map w-full overflow-hidden rounded-card border border-gray-100"
    :style="{ height }"
    role="region"
    :aria-label="`Mapa do trajeto de ${origin.label}${destination ? ` até ${destination.label}` : ''}`"
  />
</template>
