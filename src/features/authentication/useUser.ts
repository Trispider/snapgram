import { getCurrentUser } from "@/services/apiUser";
import { useQuery } from "@tanstack/react-query";

export function useUser() {
  const { data: account, isFetching, isLoading } = useQuery({
    queryKey: ["account"],
    queryFn: getCurrentUser,
    staleTime: Infinity,   // don't auto-refetch — auth state is managed manually
    retry: false,
  });

  return {
    account,
    isFetching: isFetching || isLoading,
    isAuthenticated: !!account,
  };
}