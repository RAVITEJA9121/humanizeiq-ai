import { useMe } from '@/hooks/useAuth';
import { useLogout } from '@/hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { User, Mail, Calendar, LogOut } from 'lucide-react';
import LoadingSpinner from '@/components/LoadingSpinner';

const ProfilePage = () => {
  const { data: user, isLoading } = useMe();
  const { mutate: logout, isPending } = useLogout();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout(undefined, {
      onSuccess: () => {
        navigate('/login');
      },
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <p className="text-red-600 mb-2">Failed to load user profile</p>
          <button onClick={() => navigate('/files')} className="btn-primary">
            Go to Files
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-6">
          <div className="flex items-center space-x-6 mb-8">
            {user.profile_picture ? (
              <img
                src={user.profile_picture}
                alt={user.display_name}
                className="w-20 h-20 rounded-full object-cover"
              />
            ) : (
              <div className="w-20 h-20 bg-gray-300 rounded-full flex items-center justify-center">
                <User className="w-10 h-10 text-gray-600" />
              </div>
            )}
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{user.display_name}</h1>
              <p className="text-gray-600">{user.email}</p>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 mt-2">
                {user.provider.charAt(0).toUpperCase() + user.provider.slice(1)}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Personal Information</h3>
              <dl className="space-y-3">
                <div>
                  <dt className="text-sm font-medium text-gray-500 flex items-center">
                    <Mail className="w-4 h-4 mr-2" />
                    Email
                  </dt>
                  <dd className="text-sm text-gray-900 mt-1">{user.email}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500 flex items-center">
                    <User className="w-4 h-4 mr-2" />
                    Display Name
                  </dt>
                  <dd className="text-sm text-gray-900 mt-1">{user.display_name}</dd>
                </div>
                {user.first_name && (
                  <div>
                    <dt className="text-sm font-medium text-gray-500">First Name</dt>
                    <dd className="text-sm text-gray-900 mt-1">{user.first_name}</dd>
                  </div>
                )}
                {user.last_name && (
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Last Name</dt>
                    <dd className="text-sm text-gray-900 mt-1">{user.last_name}</dd>
                  </div>
                )}
              </dl>
            </div>

            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Account Information</h3>
              <dl className="space-y-3">
                <div>
                  <dt className="text-sm font-medium text-gray-500">User ID</dt>
                  <dd className="text-sm text-gray-900 font-mono">{user.id}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">Authentication Provider</dt>
                  <dd className="text-sm text-gray-900 capitalize">{user.provider}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500 flex items-center">
                    <Calendar className="w-4 h-4 mr-2" />
                    Member Since
                  </dt>
                  <dd className="text-sm text-gray-900 mt-1">
                    {new Date().toLocaleDateString()}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-gray-200">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Account Actions</h3>
            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={handleLogout}
                disabled={isPending}
                className="btn-outline flex items-center space-x-2 text-red-600 border-red-300 hover:bg-red-50 disabled:opacity-50"
              >
                <LogOut className="w-4 h-4" />
                <span>{isPending ? 'Logging out...' : 'Logout'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
