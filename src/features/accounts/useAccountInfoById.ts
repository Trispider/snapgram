import { getAccount } from "@/services/apiAccount";
import { AccountType } from "@/types/collection";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router-dom";

export function useAccountInfoById() {
  const { accountId } = useParams();

  const { data, isFetching } = useQuery({
    queryKey: ["account", accountId],
    // Firebase doc IDs are strings — do NOT convert to Number
    queryFn: () => getAccount(accountId),
    enabled: !!accountId,
  });

  return { data: data as AccountType | undefined, isFetching };
}