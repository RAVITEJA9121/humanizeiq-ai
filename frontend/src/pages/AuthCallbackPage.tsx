import { useEffect, useState } from 'react';
import { useSearchParams, NavigateFunction, useNavigate } from 'react-router-dom';
import { useHandleOAuthCallback } from '@/hooks/useAuth';
import { AuthResponse } from '@/types';
import LoadingSpinner from '@/components/LoadingSpinner';
import { apiService } from '@/services/api';

const AuthCallbackPage = () => {
  const [searchParams] = useSearchParams();
  const navigate: NavigateFunction = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(true);
  const handleOAuthCallback = useHandleOAuthCallback();

  useEffect(() => {
    const processCallback = async () => {
      try {
        const code = searchParams.get('code');
        const errorParam = searchParams.get('error');
        const access_token = searchParams.get('access_token');
        const token_type = searchParams.get('token_type');

        // Handle OAuth errors
        if (errorParam) {
          setError(`Authentication failed: ${errorParam}`);
          setIsProcessing(false);
          return;
        }

        // Check if we have authentication data from backend redirect
        if (access_token && token_type) {
          // Backend has already processed the OAuth and redirected with tokens
          // Check if we also have user data in URL parameters
          const userParam = searchParams.get('user');
          
          if (userParam) {
            try {
              // Parse user data from URL parameter
              const userData = JSON.parse(decodeURIComponent(userParam));
              
              const authData: AuthResponse = {
                access_token,
                token_type,
                user: userData,
              };
              
              // Handle the OAuth callback with the received tokens
              handleOAuthCallback(authData);
              
              // Redirect to main app
              navigate('/files');
              return;
            } catch (err) {
              console.error('Error parsing user data:', err);
              setError('Failed to parse user information');
              setIsProcessing(false);
              return;
            }
          } else {
            // Fallback: get user info from backend
            try {
              const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/auth/me`, {
                headers: {
                  'Authorization': `Bearer ${access_token}`,
                  'Content-Type': 'application/json',
                },
              });

              if (!response.ok) {
                throw new Error('Failed to get user info');
              }

              const userData = await response.json();
              
              const authData: AuthResponse = {
                access_token,
                token_type,
                user: userData,
              };
              
              // Handle the OAuth callback with the received tokens
              handleOAuthCallback(authData);
              
              // Redirect to main app
              navigate('/files');
              return;
            } catch (err) {
              console.error('Error getting user info:', err);
              setError('Failed to get user information');
              setIsProcessing(false);
              return;
            }
          }
        }

        // If no tokens in URL, check for authorization code
        if (code) {
          try {
            const currentPath = window.location.pathname;
            let authResponse: AuthResponse;

            if (currentPath.includes('/auth/microsoft/callback')) {
              authResponse = await apiService.handleMicrosoftCallback(code);
            } else if (currentPath.includes('/auth/google/callback')) {
              authResponse = await apiService.handleGoogleCallback(code);
            } else {
              throw new Error('Unknown OAuth provider');
            }

            handleOAuthCallback(authResponse);
            navigate('/files');
            return;
          } catch (error: unknown) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
            setError(`Authentication failed: ${errorMessage}`);
            setIsProcessing(false);
            return;
          }
          let provider = '';
          
          if (currentPath.includes('/microsoft/callback')) {
            provider = 'microsoft';
          } else if (currentPath.includes('/google/callback')) {
            provider = 'google';
          }
          
          if (provider) {
            try {
              console.log(`Processing ${provider} callback with code:`, code);
              console.log(`API Base URL:`, import.meta.env.VITE_API_BASE_URL);
              console.log(`Calling backend: ${import.meta.env.VITE_API_BASE_URL}/auth/${provider}/callback?code=${code}`);
              
              // Call the provider-specific callback endpoint
              const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/auth/${provider}/callback?code=${code}`, {
                method: 'GET',
                headers: {
                  'Content-Type': 'application/json',
                },
              });

              console.log(`Backend response status:`, response.status);
              console.log(`Backend response headers:`, response.headers);

              if (!response.ok) {
                const errorText = await response.text();
                console.error(`Backend error response:`, errorText);
                throw new Error(`Backend returned ${response.status}: ${errorText}`);
              }

              const authData = await response.json();
              console.log(`Received auth data:`, authData);
              
              // Validate the response structure
              if (!authData.access_token || !authData.token_type || !authData.user) {
                throw new Error('Invalid authentication response from backend');
              }
              
              // Handle the OAuth callback with the received tokens
              handleOAuthCallback(authData);
              
              // Redirect to main app
              navigate('/files');
              return;
            } catch (err) {
              console.error(`Error processing ${provider} callback:`, err);
              setError(`Failed to complete ${provider} authentication: ${err instanceof Error ? err.message : 'Unknown error'}`);
              setIsProcessing(false);
              return;
            }
          } else {
            setError('Unable to determine OAuth provider');
            setIsProcessing(false);
            return;
          }
        }

        // No authentication data found
        setError('No authentication data received');
        setIsProcessing(false);
        
      } catch (err) {
        console.error('OAuth callback error:', err);
        setError(err instanceof Error ? err.message : 'Authentication failed');
        setIsProcessing(false);
      }
    };

    processCallback();
  }, [searchParams, navigate, handleOAuthCallback]);

  if (isProcessing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <LoadingSpinner size="lg" />
          <p className="mt-4 text-gray-600">Completing authentication...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center max-w-md">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6">
            <h2 className="text-lg font-medium text-red-800 mb-2">Authentication Failed</h2>
            <p className="text-red-600 mb-4">{error}</p>
            <button
              onClick={() => navigate('/login')}
              className="btn-primary"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
};

export default AuthCallbackPage;
