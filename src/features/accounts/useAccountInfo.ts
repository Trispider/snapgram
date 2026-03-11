import { getAccount } from "@/services/apiAccount";
import { AccountType } from "@/types/collection";
import { useQuery } from "@tanstack/react-query";

export function useAccountInfo() {
  const { data, isFetching } = useQuery({
    queryKey: ["account"],
    queryFn: () => getAccount(),
  });

  return { data: data as AccountType | undefined, isFetching };
}