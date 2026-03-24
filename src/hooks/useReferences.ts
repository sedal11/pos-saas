import { useQuery } from '@tanstack/react-query'
import { get } from '@/lib/api'

interface ItemPreset {
  readonly id: string
  readonly name: string
  readonly defaultPrice: number
  readonly groupName: string | null
  readonly isActive: boolean
  readonly sortOrder: number
}

interface Service {
  readonly id: string
  readonly name: string
  readonly category: string | null
  readonly basePrice: number
  readonly isActive: boolean
  readonly sortOrder: number
}

interface ApiListResponse<T> {
  readonly data: readonly T[]
}

export function useItemPresets() {
  return useQuery({
    queryKey: ['references', 'item-presets'],
    queryFn: async () => {
      const res = await get<ApiListResponse<ItemPreset>>('/references/item-presets')
      return res.data
    },
    staleTime: 1000 * 60 * 30,
  })
}

export function useServices() {
  return useQuery({
    queryKey: ['references', 'services'],
    queryFn: async () => {
      const res = await get<ApiListResponse<Service>>('/references/services')
      return res.data
    },
    staleTime: 1000 * 60 * 30,
  })
}
