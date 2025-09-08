import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiService } from '@/services/api';
import { useAuthStore } from '@/stores/authStore';
import { AuthProvidersResponse, AuthResponse, MeResponse } from '@/types';

// Query keys
export const authKeys = {
  all: ['auth'] as const,
  providers: () => [...authKeys.all, 'providers'] as const,
  me: () => [...authKeys.all, 'me'] as const,
};

// Get auth providers
export const useAuthProviders = () => {
  return useQuery<AuthProvidersResponse>({
    queryKey: authKeys.providers(),
    queryFn: () => apiService.getAuthProviders(),
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
};

// Get current user
export const useMe = () => {
  const { isAuthenticated } = useAuthStore();
  
  return useQuery<MeResponse>({
    queryKey: authKeys.me(),
    queryFn: () => apiService.getMe(),
    enabled: isAuthenticated,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

// Logout mutation
export const useLogout = () => {
  const queryClient = useQueryClient();
  const { clearAuth } = useAuthStore();
  
  return useMutation({
    mutationFn: () => apiService.logout(),
    onSuccess: () => {
      clearAuth();
      queryClient.clear();
    },
  });
};

// Handle OAuth callback
export const useHandleOAuthCallback = () => {
  const { setAuth } = useAuthStore();
  const queryClient = useQueryClient();
  
  return (authResponse: AuthResponse) => {
    setAuth(authResponse.user, authResponse.access_token);
    queryClient.invalidateQueries({ queryKey: authKeys.me() });
  };
};
