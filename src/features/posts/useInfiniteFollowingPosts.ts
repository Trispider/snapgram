import { POSTS_PER_QUERY } from "@/constants";
import { getFollowingPosts } from "@/services/apiPost";
import { FollowRecord } from "@/types/collection";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useAccountInfo } from "../accounts/useAccountInfo";
import { useFollowingsRecord } from "../follow/useFollowingsRecord";

export function useInfiniteFollowingPosts() {
  const { data: account } = useAccountInfo();
  const accountId = account?.id as string | undefined;

  const { data: followingsData } = useFollowingsRecord();

  // Extract followToId strings — include current user so they see own posts
  const followings: string[] =
    (followingsData as FollowRecord[] | undefined)
      ?.map((record) => record.followToId)
      .filter((id): id is string => !!id) ?? [];

  const { data, fetchNextPage, hasNextPage, isFetching } = useInfiniteQuery({
    queryKey: ["following-posts", accountId],
    queryFn: ({ pageParam }) =>
      getFollowingPosts(pageParam, [
        ...followings,
        ...(accountId ? [accountId] : []),
      ]),
    initialPageParam: 0,
    getNextPageParam: (lastPage, _, lastPageParam) => {
      if (lastPage && lastPage.length < POSTS_PER_QUERY) return null;
      return lastPageParam + 1;
    },
    // Always enabled once we have accountId — user sees own posts even with 0 follows
    enabled: !!accountId,
    refetchOnMount: "always",
  });

  return { data, fetchNextPage, hasNextPage, isFetching };
}