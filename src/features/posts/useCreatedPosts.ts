import { getCreatedPostsByAccountId } from "@/services/apiPost";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router-dom";

export function useCreatedPosts(accountIdParam?: string) {
  const { accountId } = useParams();

  const { data, isFetching } = useQuery({
    queryKey: ["created-posts", accountId],
    queryFn: () => getCreatedPostsByAccountId(accountIdParam ?? accountId ?? ""),
    enabled: !!accountId,
  });

  return { data, isFetching };
}
