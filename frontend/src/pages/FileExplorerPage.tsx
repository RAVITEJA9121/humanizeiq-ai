import { useState, useMemo, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Plus, Upload, Search } from 'lucide-react';
import { useFolderContents } from '@/hooks/useFiles';
import { searchFilesAndFolders } from '@/utils';
import { useFolderHistory } from '@/stores/folderHistoryStore';
import { ViewMode, File, Folder } from '@/types';
import Breadcrumb from '@/components/Breadcrumb';
import SearchBar from '@/components/SearchBar';
import ViewToggle from '@/components/ViewToggle';
import FileItem from '@/components/FileItem';
import CreateFolderModal from '@/components/CreateFolderModal';
import FileUpload from '@/components/FileUpload';
import FilePreviewModal from '@/components/FilePreviewModal';
import LoadingSpinner from '@/components/LoadingSpinner';

const FileExplorerPage = () => {
  const { folderId } = useParams<{ folderId?: string }>();
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [showCreateFolder, setShowCreateFolder] = useState(false);
  const [showFileUpload, setShowFileUpload] = useState(false);
  const [previewFile, setPreviewFile] = useState<File | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  const { data: folderContents, isLoading, error } = useFolderContents(folderId || null);
  const { addToHistory, updateCurrentPath } = useFolderHistory();

  // Update folder history when contents change
  useEffect(() => {
    if (folderContents?.current_folder) {
      addToHistory(folderContents.current_folder);
      updateCurrentPath(folderContents.folders);
    }
  }, [folderContents?.current_folder, addToHistory, updateCurrentPath]);

  const filteredContents = useMemo(() => {
    if (!folderContents) return { files: [], folders: [] };
    
    if (!searchQuery.trim()) {
      return {
        files: folderContents.files,
        folders: folderContents.folders,
      };
    }
    
    return searchFilesAndFolders(
      folderContents.files,
      folderContents.folders,
      searchQuery
    );
  }, [folderContents, searchQuery]);

  const handleFilePreview = (file: File) => {
    setPreviewFile(file);
    setShowPreview(true);
  };

  const handleFileDownload = (file: File) => {
    // This will be handled by the FileItem component using the download hook
  };

  const handleUploadComplete = () => {
    setShowFileUpload(false);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <p className="text-red-600 mb-2">Error loading folder contents</p>
          <p className="text-sm text-gray-500">{error.message}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Header */}
      <div className="mb-6">
        <Breadcrumb
          currentFolder={folderContents?.current_folder || null}
          allFolders={folderContents?.folders || []}
        />
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div className="flex items-center space-x-4">
          <h1 className="text-2xl font-bold text-gray-900">
            {folderContents?.current_folder?.name || 'Files'}
          </h1>
          <span className="text-sm text-gray-500">
            {folderContents?.total_items || 0} items
          </span>
        </div>
        
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setShowCreateFolder(true)}
            className="btn-outline flex items-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>New Folder</span>
          </button>
          <button
            onClick={() => setShowFileUpload(true)}
            className="btn-primary flex items-center space-x-2"
          >
            <Upload className="w-4 h-4" />
            <span>Upload</span>
          </button>
        </div>
      </div>

      {/* Search and View Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div className="flex-1 max-w-md">
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search files and folders..."
          />
        </div>
        <ViewToggle viewMode={viewMode} onViewModeChange={setViewMode} />
      </div>

      {/* File Upload Area */}
      {showFileUpload && (
        <div className="mb-6">
          <FileUpload
            folderId={folderId}
            onUploadComplete={handleUploadComplete}
          />
        </div>
      )}

      {/* Content */}
      {filteredContents.files.length === 0 && filteredContents.folders.length === 0 ? (
        <div className="text-center py-12">
          <div className="mx-auto h-12 w-12 text-gray-400 mb-4">
            {searchQuery ? (
              <Search className="w-full h-full" />
            ) : (
              <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1}
                  d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1}
                  d="M8 5a2 2 0 012-2h4a2 2 0 012 2v2H8V5z"
                />
              </svg>
            )}
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {searchQuery ? 'No results found' : 'No files or folders'}
          </h3>
          <p className="text-gray-500">
            {searchQuery
              ? `No files or folders match "${searchQuery}"`
              : 'Get started by uploading files or creating a folder'}
          </p>
        </div>
      ) : (
        <div
          className={
            viewMode === 'grid'
              ? 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4'
              : 'space-y-1'
          }
        >
          {/* Folders */}
          {filteredContents.folders.map((folder) => (
            <FileItem
              key={folder.id}
              item={folder}
              viewMode={viewMode}
              onDownload={handleFileDownload}
              onPreview={handleFilePreview}
            />
          ))}
          
          {/* Files */}
          {filteredContents.files.map((file) => (
            <FileItem
              key={file.id}
              item={file}
              viewMode={viewMode}
              onDownload={handleFileDownload}
              onPreview={handleFilePreview}
            />
          ))}
        </div>
      )}

      {/* Modals */}
      <CreateFolderModal
        isOpen={showCreateFolder}
        onClose={() => setShowCreateFolder(false)}
        parentId={folderId}
      />
      
      <FilePreviewModal
        file={previewFile}
        isOpen={showPreview}
        onClose={() => {
          setShowPreview(false);
          setPreviewFile(null);
        }}
      />
    </div>
  );
};

export default FileExplorerPage;
