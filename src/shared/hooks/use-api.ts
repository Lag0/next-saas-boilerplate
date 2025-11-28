import { useQuery } from '@tanstack/react-query'

import { api } from '@/shared/lib/api-client'

export const useHealthCheck = () => {
	return useQuery({
		queryKey: ['health'],
		queryFn: async () => {
			const res = await api.api.health.$get()
			return res.json()
		},
	})
}
