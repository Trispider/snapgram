import { INewUser } from "@/types";
import { signup as signupApi } from "@/services/apiUser";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";

export function useSignup() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const {
    mutateAsync: signup,
    isPending,
    error,
  } = useMutation({
    mutationFn: (newUser: INewUser) => signupApi(newUser),
    onSuccess: (data) => {
      // Populate the query cache so AuthLayout sees isAuthenticated = true
      queryClient.setQueryData(["account"], data.account);
      queryClient.setQueryData(["user"], data.data.user);
      // Navigate immediately — don't wait for a refetch
      navigate("/", { replace: true });
    },
  });

  return { signup, isPending, error };
}