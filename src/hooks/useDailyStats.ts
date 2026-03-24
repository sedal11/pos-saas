import { useQuery } from '@tanstack/react-query'
import { get } from '@/lib/api'

interface DashboardStats {
  readonly todayReceived: number
  readonly todayRevenue: number
}

export function useDailyStats() {
  return useQuery({
    queryKey: ['dashboard', 'stats'],
    queryFn: async () => {
      const res = await get<DashboardStats>('/dashboard/stats')
      return {
        todayReceived: res.todayReceived ?? 0,
        todayRevenue: res.todayRevenue ?? 0,
      }
    },
    staleTime: 1000 * 60 * 2,
    refetchInterval: 1000 * 60 * 5,
  })
}
