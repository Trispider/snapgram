import { signout as signoutApi } from "@/services/apiUser";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";

export function useSignout() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const {
    mutateAsync: signout,
    isPending,
    error,
  } = useMutation({
    mutationFn: signoutApi,
    onSuccess: () => {
      // Wipe auth data from cache so AuthLayout redirects to /sign-in
      queryClient.setQueryData(["account"], null);
      queryClient.setQueryData(["user"], null);
      queryClient.clear();
      navigate("/sign-in", { replace: true });
    },
  });

  return { signout, isPending, error };
}