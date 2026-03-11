import { signin as signinApi } from "@/services/apiUser";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";

export function useSignin() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const {
    mutateAsync: signin,
    isPending,
    error,
  } = useMutation({
    mutationFn: (user: { email: string; password: string }) => signinApi(user),
    onSuccess: (data) => {
      // Populate the query cache so AuthLayout sees isAuthenticated = true
      queryClient.setQueryData(["account"], data.account);
      queryClient.setQueryData(["user"], data.data.user);
      // Navigate immediately — don't wait for a refetch
      navigate("/", { replace: true });
    },
  });

  return { signin, isPending, error };
}