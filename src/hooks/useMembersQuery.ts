import { queryOptions, useQuery } from '@tanstack/react-query'
import { fetchMembers } from '../services/memberService.ts'

export const memberQueryKeys = {
  all: ['members'] as const,
}

const membersQueryOptions = () =>
  queryOptions({
    queryKey: memberQueryKeys.all,
    queryFn: ({ signal }) => fetchMembers(signal),
    // Keep staleTime at 0 so revisiting Dashboard reflects in-memory sign-ins immediately.
    staleTime: 0,
  })

export const useMembersQuery = () => useQuery(membersQueryOptions())
