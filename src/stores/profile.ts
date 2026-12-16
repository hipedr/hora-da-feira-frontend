import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import type { Address } from '@/types'
import { useInsightsStore } from './insights'

const STORAGE_KEY = 'hdf.profile.v1'

interface StoredProfile {
  addresses: Address[]
  favorites: string[]
}

function load(): StoredProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { addresses: [], favorites: [] }
    const parsed = JSON.parse(raw) as Partial<StoredProfile>
    return {
      addresses: Array.isArray(parsed.addresses)
        ? parsed.addresses.filter(
            (address): address is Address =>
              typeof address?.id === 'string' && typeof address?.street === 'string',
          )
        : [],
      favorites: Array.isArray(parsed.favorites)
        ? parsed.favorites.filter((id): id is string => typeof id === 'string')
        : [],
    }
  } catch {
    return { addresses: [], favorites: [] }
  }
}

export type AddressDraft = Omit<Address, 'id' | 'isDefault'> & { isDefault?: boolean }

export const useProfileStore = defineStore('profile', () => {
  const insights = useInsightsStore()
  const stored = load()
  const addresses = ref<Address[]>(stored.addresses)
  const favorites = ref<string[]>(stored.favorites)

  watch(
    [addresses, favorites],
    () => {
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ addresses: addresses.value, favorites: favorites.value }),
        )
        insights.syncAddresses(addresses.value)
      } catch {
        /* storage cheio ou bloqueado */
      }
    },
    { deep: true },
  )

  const defaultAddress = computed(
    () => addresses.value.find((address) => address.isDefault) ?? addresses.value[0],
  )

  function addAddress(draft: AddressDraft): Address {
    const makeDefault = draft.isDefault === true || addresses.value.length === 0
    if (makeDefault) {
      addresses.value = addresses.value.map((address) => ({ ...address, isDefault: false }))
    }
    const address: Address = {
      ...draft,
      id: `ad-${Date.now()}`,
      isDefault: makeDefault,
    }
    addresses.value = [...addresses.value, address]
    return address
  }

  function updateAddress(id: string, patch: Partial<AddressDraft>) {
    addresses.value = addresses.value.map((address) =>
      address.id === id ? { ...address, ...patch } : address,
    )
  }

  function removeAddress(id: string) {
    const wasDefault = addresses.value.find((address) => address.id === id)?.isDefault
    addresses.value = addresses.value.filter((address) => address.id !== id)
    if (wasDefault && addresses.value.length > 0) {
      addresses.value = addresses.value.map((address, index) => ({
        ...address,
        isDefault: index === 0,
      }))
    }
  }

  function setDefaultAddress(id: string) {
    addresses.value = addresses.value.map((address) => ({
      ...address,
      isDefault: address.id === id,
    }))
  }

  function toggleFavorite(productId: string) {
    const removing = favorites.value.includes(productId)
    favorites.value = removing
      ? favorites.value.filter((id) => id !== productId)
      : [...favorites.value, productId]
    if (removing) insights.unsetFavorite(productId)
    else insights.setFavorite(productId)
  }

  const isFavorite = (productId: string) => favorites.value.includes(productId)

  return {
    addresses,
    favorites,
    defaultAddress,
    addAddress,
    updateAddress,
    removeAddress,
    setDefaultAddress,
    toggleFavorite,
    isFavorite,
  }
})
