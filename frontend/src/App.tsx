import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';
import { useEffect } from 'react';
import Navbar from '@/components/Navbar';
import LoginPage from '@/pages/LoginPage';
import AuthCallbackPage from '@/pages/AuthCallbackPage';
import FileExplorerPage from '@/pages/FileExplorerPage';
import FilePreviewPage from '@/pages/FilePreviewPage';
import ProfilePage from '@/pages/ProfilePage';
import NotFoundPage from '@/pages/NotFoundPage';
import LoadingSpinner from '@/components/LoadingSpinner';

function App() {
  const { isAuthenticated, user, setAuth } = useAuthStore();

  // Initialize auth state from localStorage on app start
  useEffect(() => {
    const storedToken = localStorage.getItem('access_token');
    const storedUser = localStorage.getItem('user');
    
    if (storedToken && storedUser) {
      try {
        const userData = JSON.parse(storedUser);
        setAuth(userData, storedToken);
      } catch (error) {
        console.error('Error parsing stored user data:', error);
        localStorage.removeItem('access_token');
        localStorage.removeItem('user');
      }
    }
  }, [setAuth]);

  // Show loading spinner while checking auth state
  if (isAuthenticated && !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {isAuthenticated && <Navbar />}
      
      <main className={isAuthenticated ? 'pt-16' : ''}>
        <Routes>
          <Route
            path="/login"
            element={
              isAuthenticated ? <Navigate to="/files" replace /> : <LoginPage />
            }
          />
          <Route
            path="/auth/callback"
            element={<AuthCallbackPage />}
          />
          <Route
            path="/auth/microsoft/callback"
            element={<AuthCallbackPage />}
          />
          <Route
            path="/auth/google/callback"
            element={<AuthCallbackPage />}
          />
          <Route
            path="/files"
            element={
              isAuthenticated ? (
                <FileExplorerPage />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
          <Route
            path="/files/:folderId"
            element={
              isAuthenticated ? (
                <FileExplorerPage />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
          <Route
            path="/files/:fileId/preview"
            element={
              isAuthenticated ? (
                <FilePreviewPage />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
          <Route
            path="/profile"
            element={
              isAuthenticated ? (
                <ProfilePage />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
          <Route
            path="/"
            element={
              <Navigate to={isAuthenticated ? '/files' : '/login'} replace />
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
