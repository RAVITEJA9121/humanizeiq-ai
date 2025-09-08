import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Home, Clock, ChevronDown } from 'lucide-react';
import { Folder } from '@/types';
import { useFolderHistory } from '@/stores/folderHistoryStore';

interface BreadcrumbProps {
  currentFolder: Folder | null;
  allFolders: Folder[];
}

const Breadcrumb = ({ currentFolder, allFolders }: BreadcrumbProps) => {
  const [showHistory, setShowHistory] = useState(false);
  const { history, currentPath, updateCurrentPath } = useFolderHistory();
  const buildBreadcrumbs = () => {
    // Start with home
    const breadcrumbs = [{ id: null, name: 'Home', path: '/files' }];
    
    if (!currentFolder) {
      return breadcrumbs;
    }

    const getFolderPath = (folder: Folder): Folder[] => {
      const path: Folder[] = [];
      let current: Folder | undefined = folder;
      let safety = 0; // Prevent infinite loops
      
      while (current && safety < 100) {
        path.unshift(current);
        if (!current.parent_id) break;
        current = allFolders.find(f => f.id === current?.parent_id);
        safety++;
      }
      
      return path;
    };

    // Get the folder path
    const folderPath = getFolderPath(currentFolder);
    
    // Build breadcrumbs
    folderPath.forEach(folder => {
      breadcrumbs.push({
        id: folder.id,
        name: folder.name,
        path: `/files/${folder.id}`,
      });
    });

    return breadcrumbs;
  };

  const breadcrumbs = buildBreadcrumbs();

  const getParentFolders = (folderId: string): Folder[] => {
    const folder = allFolders.find(f => f.id === folderId);
    if (!folder || !folder.parent_id) return [];
    const parent = allFolders.find(f => f.id === folder.parent_id);
    if (!parent) return [];
    return [...getParentFolders(parent.id), parent];
  };

  // Filter out current path folders from history
  const recentFolders = history.filter(
    folder => !currentPath.some(current => current.id === folder.id)
  ).slice(0, 5); // Show only last 5 visited folders

  return (
    <div className="flex flex-col space-y-2">
      <nav className="flex items-center space-x-1 text-sm text-gray-500 bg-white px-4 py-2 rounded-lg shadow-sm">
        {/* Current Path */}
        {breadcrumbs.map((breadcrumb, index) => (
          <div key={breadcrumb.id || 'home'} className="flex items-center">
            {index > 0 && (
              <ChevronRight className="w-4 h-4 mx-1 text-gray-400" />
            )}
            
            {breadcrumb.id === null ? (
              <Link
                to={breadcrumb.path}
                className="flex items-center space-x-1 text-gray-600 hover:text-gray-900 transition-colors"
                title="Home"
              >
                <Home className="w-4 h-4" />
                <span>Home</span>
              </Link>
            ) : (
              <Link
                to={breadcrumb.path}
                className={`flex items-center space-x-1 transition-colors truncate max-w-[150px] ${
                  index === breadcrumbs.length - 1
                    ? 'text-gray-900 font-medium hover:text-gray-700'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
                title={breadcrumb.name}
              >
                <span className="truncate">{breadcrumb.name}</span>
              </Link>
            )}
          </div>
        ))}

        {/* Recent Folders Dropdown */}
        {recentFolders.length > 0 && (
          <div className="relative ml-4">
            <button
              onClick={() => setShowHistory(!showHistory)}
              className="flex items-center space-x-1 text-gray-600 hover:text-gray-900 transition-colors"
              title="Recent Folders"
            >
              <Clock className="w-4 h-4" />
              <ChevronDown className={`w-4 h-4 transition-transform ${showHistory ? 'rotate-180' : ''}`} />
            </button>

            {showHistory && (
              <div className="absolute top-full right-0 mt-1 w-64 bg-white rounded-lg shadow-lg py-1 z-50">
                <div className="px-3 py-2 text-xs font-medium text-gray-500 border-b">
                  Recent Folders
                </div>
                {recentFolders.map(folder => (
                  <Link
                    key={folder.id}
                    to={`/files/${folder.id}`}
                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 truncate"
                    title={folder.name}
                    onClick={() => setShowHistory(false)}
                  >
                    {folder.name}
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}
      </nav>
    </div>
  );
};

export default Breadcrumb;
